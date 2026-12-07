# System Design & Architecture Document (`design.md`)
# Sistem Pengajuan Bantuan Online & Rekapitulasi Mustahik — BAZNAS Provinsi Sumatera Utara

| Atribut Dokumen | Detail |
| :--- | :--- |
| **Versi Dokumen** | 1.0.0 |
| **Referensi PRD** | [prd.md](file:///d:/DOCUMENT/kp-refa&boi/prd.md) |
| **Status** | Draft — Menunggu Persetujuan Stakeholder |
| **Tech Stack** | Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, Supabase (PostgreSQL, Auth, RLS), ExcelJS, `@react-pdf/renderer`, Vercel |

---

## 1. System Architecture & Architectural Decisions

### 1.1 Arsitektur Sistem Tingkat Tinggi

```mermaid
flowchart TB
    subgraph Client["Client Layer (Browser)"]
        PUB["Pemohon / Mustahik (Mobile-First Browser)"]
        STF["Staf Verifikator & Pimpinan (Desktop Browser)"]
    end

    subgraph Vercel["Application Layer (Next.js App Router on Vercel)"]
        MW["Auth & RBAC Middleware (@supabase/ssr)"]
        RSC["Server Components (Portal Program, Dashboard, Detail)"]
        SA["Server Actions (Submit, Verify Checklist, Transition, Master CRUD)"]
        API["Route Handlers (/api/export/xlsx, /api/export/pdf, /api/tickets/[code]/pdf)"]
    end

    subgraph Supabase["Data & Auth Layer (Supabase)"]
        AUTH["Supabase Auth (Email/Password JWT)"]
        RPC["PostgreSQL SECURITY DEFINER RPCs (create_application, track_application)"]
        DB[("PostgreSQL + Row Level Security (RLS)")]
    end

    PUB -->|"HTTPS (Public Routes)"| RSC
    PUB -->|"Submit / Track"| SA
    PUB -->|"Download Bukti PDF"| API
    STF -->|"HTTPS (/staff/*)"| MW
    MW --> RSC
    MW --> SA
    MW --> API
    RSC -->|"Anon / Authenticated Query"| DB
    SA -->|"Server-Side Validation + RPC"| RPC
    SA -->|"Authenticated Mutation"| DB
    API -->|"Authenticated Query"| DB
    MW -->|"Verify Session"| AUTH
    RPC --> DB
```

### 1.2 Keputusan Arsitektur Utama (Architectural Decision Records)

1. **Zero-Select Exposure pada Tabel Sensitif (`applications`):**
   - Peran `anon` (publik) **tidak pernah** diberi izin `SELECT` langsung ke tabel `applications` melalui PostgREST.
   - Pengajuan baru (`FR-02`) dan pelacakan status (`FR-04`) dieksekusi melalui Next.js Server Actions yang memanggil PostgreSQL `SECURITY DEFINER` RPC (`create_application` dan `track_application`). Dengan cara ini, NIK lengkap, nomor WhatsApp, dan alamat pemohon lain terlindungi total dari kebocoran API publik.
2. **Transaksi Atomik & Generasi Kode Tiket Bebas Race Condition:**
   - Kode tiket (`BZN-YYYY-XXXX`) dibuat menggunakan tabel counter tahunan (`ticket_counters`) dengan `INSERT ... ON CONFLICT DO UPDATE SET last_seq = last_seq + 1 RETURNING last_seq` di dalam transaksi `create_application`. Ini menjamin nomor urut selalu unik dan atomik meski ada *concurrent requests*.
3. **Checklist Snapshot Pattern:**
   - Tabel `application_checklist_statuses` menyimpan salinan `item_title_snapshot` dan `is_mandatory_snapshot` pada saat pengajuan dibuat. Perubahan Master Checklist di masa depan oleh Admin (`FR-10`) tidak akan merusak atau mengubah daftar syarat pada tiket yang sudah terbit.
4. **Server-Side Binary Generation untuk Export & Bukti PDF:**
   - **Excel (`.xlsx`):** Menggunakan `exceljs` di Route Handler (`/api/export/xlsx`) dengan *streaming/buffer* di sisi server, kolom angka bertipe numerik agar bisa di-`SUM`, serta sanitasi anti-*formula injection*.
   - **PDF:** Menggunakan `@react-pdf/renderer` di Route Handler (`/api/tickets/[code]/pdf` dan `/api/export/pdf`) agar hasil cetakan A4 identik di semua browser (tidak bergantung pada variasi *print engine* browser HP pengguna).

---

## 2. Database Schema, RPCs & Security (Supabase PostgreSQL)

### 2.1 Enum Types & Skema Tabel (DDL Konseptual)

```sql
-- Enum Types
CREATE TYPE applicant_category AS ENUM ('PERORANGAN', 'LEMBAGA');
CREATE TYPE checklist_scope AS ENUM ('ALL', 'PERORANGAN', 'LEMBAGA');
CREATE TYPE application_status AS ENUM (
  'MENUNGGU_BERKAS_FISIK',
  'BERKAS_LENGKAP',
  'SURVEI_LAPANGAN',
  'DISETUJUI',
  'DITOLAK',
  'DICAIRKAN'
);
CREATE TYPE staff_role AS ENUM ('VERIFIKATOR', 'ADMIN');
```

#### Tabel Inti

| Nama Tabel | Kolom Kunci & Tipe Data | Relasi & Constraint |
| :--- | :--- | :--- |
| **`programs`** | `id` (uuid PK), `code` (text UK), `name` (text), `pillar_slug` (text UK), `description` (text), `sub_programs` (jsonb), `is_active` (bool), `sort_order` (int), `created_at`, `updated_at` | `code`: `CERDAS`, `SEHAT`, `MAKMUR`, `PEDULI`, `TAQWA` |
| **`checklist_items`** | `id` (uuid PK), `program_id` (uuid FK), `title` (text), `description` (text), `applicant_type` (checklist_scope), `is_mandatory` (bool), `is_active` (bool), `sort_order` (int) | FK `program_id` → `programs(id) ON DELETE CASCADE` |
| **`ticket_counters`** | `year` (int PK), `last_seq` (int NOT NULL DEFAULT 0) | Digunakan untuk sequence atomik `BZN-YYYY-XXXX` |
| **`applications`** | `id` (uuid PK), `ticket_code` (text UK), `program_id` (uuid FK), `sub_program` (text), `applicant_type` (applicant_category), `full_name` (text), `nik` (char(16)), `whatsapp_number` (text), `regency_city` (text), `district` (text), `village` (text), `address_detail` (text), `institution_name` (text nullable), `institution_type` (text nullable), `applicant_position` (text nullable), `institution_permit_no` (text nullable), `requested_amount` (bigint), `approved_amount` (bigint nullable), `need_description` (text), `status` (application_status), `created_at`, `updated_at` | `CHECK (nik ~ '^[0-9]{16}$')`, `CHECK (requested_amount > 0)`, `CHECK (applicant_type = 'PERORANGAN' OR institution_name IS NOT NULL)` |
| **`application_checklist_statuses`** | `id` (uuid PK), `application_id` (uuid FK), `checklist_item_id` (uuid FK nullable), `item_title_snapshot` (text), `is_mandatory_snapshot` (bool), `is_checked` (bool DEFAULT false), `checked_by` (uuid FK nullable), `checked_at` (timestamptz nullable) | FK `application_id` → `applications(id) ON DELETE CASCADE`; FK `checklist_item_id` → `checklist_items(id) ON DELETE SET NULL` |
| **`application_status_logs`** | `id` (uuid PK), `application_id` (uuid FK), `from_status` (application_status nullable), `to_status` (application_status), `internal_note` (text nullable), `public_note` (text nullable), `changed_by` (uuid FK nullable), `created_at` (timestamptz) | FK `application_id` → `applications(id) ON DELETE CASCADE`; FK `changed_by` → `staff_profiles(id)` |
| **`staff_profiles`** | `id` (uuid PK, FK → `auth.users(id)`), `full_name` (text), `email` (text UK), `role` (staff_role), `is_active` (bool DEFAULT true), `created_at` | Sinkron dengan Supabase Auth user UUID |

#### Indeks Performa
- `CREATE UNIQUE INDEX idx_applications_ticket_code ON applications(ticket_code);`
- `CREATE INDEX idx_applications_nik ON applications(nik);`
- `CREATE INDEX idx_applications_filter ON applications(status, program_id, created_at DESC);`
- `CREATE INDEX idx_applications_regency ON applications(regency_city);`
- `CREATE INDEX idx_app_checklist_app_id ON application_checklist_statuses(application_id);`
- `CREATE INDEX idx_app_logs_app_id ON application_status_logs(application_id, created_at ASC);`

### 2.2 PostgreSQL Functions (`SECURITY DEFINER` RPCs)

> **Aturan Eksekusi Ketat:** `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon;` diterapkan pada RPC publik (`create_application`, `track_application`). Keduanya **hanya boleh dipanggil dari Next.js Server Actions** menggunakan `service_role` agar validasi Zod dan *rate limiting* di server Next.js tidak dapat di-bypass langsung melalui PostgREST.

1. **`create_application(payload jsonb) -> jsonb`**
   - Berjalan dalam 1 transaksi atomik:
     1. Verifikasi `program_id` ada dan `is_active = true`, serta `sub_program` valid.
     2. Increment `ticket_counters` untuk tahun berjalan (`EXTRACT(YEAR FROM NOW() AT TIME ZONE 'Asia/Jakarta')`), bentuk kode `BZN-YYYY-XXXX`.
     3. Insert baris baru ke `applications` dengan status `'MENUNGGU_BERKAS_FISIK'`.
     4. Query `checklist_items` di mana `program_id = payload.program_id`, `is_active = true`, dan `applicant_type IN ('ALL', payload.applicant_type)`.
     5. Bulk insert ke `application_checklist_statuses` sebagai snapshot.
     6. Insert log awal ke `application_status_logs` (`from_status = NULL`, `to_status = 'MENUNGGU_BERKAS_FISIK'`, `public_note = 'Pengajuan online berhasil diterima. Silakan bawa berkas fisik ke kantor BAZNAS Sumut.'`).
     7. Kembalikan `{ id, ticket_code, created_at }` ke Server Action.

2. **`track_application(p_ticket_code text, p_nik_last4 text) -> jsonb`**
   - Melakukan lookup case-insensitive pada `UPPER(TRIM(p_ticket_code))` dan pencocokan `RIGHT(nik, 4) = TRIM(p_nik_last4)`.
   - Jika tidak ditemukan, kembalikan `NULL`.
   - Jika ditemukan, hanya mengembalikan proyeksi aman:
     - `ticket_code`, `applicant_type`, `display_name` (Nama Pemohon atau Nama Lembaga), `program_name`, `sub_program`, `status`, `created_at`, `updated_at`.
     - `checklist_summary`: `{ total_mandatory, checked_mandatory, total_items, checked_items }`.
     - `timeline`: array dari `application_status_logs` berisi `to_status`, `public_note`, `created_at` *(kolom `internal_note` dan `changed_by` tidak ikut dikembalikan)*.

3. **`transition_application_status(p_application_id uuid, p_to_status application_status, p_internal_note text, p_public_note text, p_approved_amount bigint) -> jsonb`**
   - Dipanggil oleh staf terautentikasi (`auth.uid()` wajib aktif di `staff_profiles`).
   - Memvalidasi State Machine, otorisasi role (`DISETUJUI`, `DITOLAK`, `DICAIRKAN` **wajib `ADMIN`**), serta *Mandatory Checklist Guard* (`BERKAS_LENGKAP` ditolak jika masih ada `is_mandatory_snapshot = true` yang `is_checked = false`) langsung di dalam database.
   - Mengubah `applications.status` (dan `approved_amount` jika ada) sekaligus mencatat ke `application_status_logs` secara atomik.

### 2.3 Matriks Row Level Security (RLS)

Seluruh policy staf memanggil helper SQL `is_active_staff()` dan `get_staff_role()` yang memeriksa `auth.uid() = staff_profiles.id AND is_active = true`, sehingga akun staf yang dinonaktifkan langsung terblokir di level database meski JWT belum kedaluwarsa.

| Tabel | `anon` (Publik) | `VERIFIKATOR` (Auth + `is_active`) | `ADMIN` (Auth + `is_active`) |
| :--- | :--- | :--- | :--- |
| **`programs`** | `SELECT` (`is_active = true`) | `SELECT` (All) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| **`checklist_items`** | `SELECT` (`is_active = true`) | `SELECT` (All) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| **`ticket_counters`** | **DITOLAK SEMUA** | **DITOLAK SEMUA** | **DITOLAK SEMUA** *(via RPC saja)* |
| **`applications`** | **DITOLAK SEMUA** *(via RPC saja)* | `SELECT` *(mutasi status wajib via RPC `transition_application_status`)* | `SELECT` *(mutasi status wajib via RPC `transition_application_status`)* |
| **`application_checklist_statuses`** | **DITOLAK SEMUA** | `SELECT`, `UPDATE` (`is_checked`, `checked_by`, `checked_at`) | `SELECT`, `UPDATE` |
| **`application_status_logs`** | **DITOLAK SEMUA** | `SELECT` *(append-only via RPC; NO UPDATE/DELETE)* | `SELECT` *(append-only via RPC; NO UPDATE/DELETE)* |
| **`staff_profiles`** | **DITOLAK SEMUA** | `SELECT` (`id = auth.uid()`) | `SELECT`, `INSERT`, `UPDATE` |

### 2.4 Data Referensi & Seed Awal
- **5 Pilar Program & Sub-Program:**
  1. `CERDAS` — **Sumut Cerdas**: Beasiswa Siswa/Mahasiswa, Perlengkapan Sekolah, Tunggakan SPP/UKT, Bantuan Lembaga Pendidikan.
  2. `SEHAT` — **Sumut Sehat**: Bantuan Biaya Berobat/Alat Kesehatan, Layanan Rumah Sehat BAZNAS (RSB).
  3. `MAKMUR` — **Sumut Makmur**: Modal Usaha Mikro, Z-Mart, Z-Auto, Z-Agro, Z-Chicken, Z-Coffee, Balai Ternak.
  4. `PEDULI` — **Sumut Peduli**: Tanggap Darurat Bencana, Santunan Fakir Miskin/Difabel, Bedah Rumah (RTLH).
  5. `TAQWA` — **Sumut Taqwa**: Bantuan Guru Ngaji, Imam/Muazin/Marbot, Pembinaan Mualaf, Kegiatan Dakwah.
- **Checklist Umum (Berlaku untuk 5 Program):** Surat Permohonan Bantuan, Fotokopi KTP & KK, SKTM dari Kelurahan/Desa, Surat Rekomendasi UPZ Kecamatan, RAB / Rincian Kebutuhan Biaya, Fotokopi Buku Rekening Bank Aktif.
- **Checklist Khusus (Per Program):** Surat Aktif Sekolah/Kuliah & Tagihan SPP (`CERDAS`), Surat Keterangan Medis/Rujukan RS (`SEHAT`), Foto Tempat Usaha (`MAKMUR`), Foto Kondisi Rumah & Bukti Kepemilikan (`PEDULI` - RTLH), Surat Keterangan Takmir/Lembaga Dakwah (`TAQWA`), serta Akta/Izin Operasional (`LEMBAGA`).
- **Daftar 33 Kabupaten/Kota Provinsi Sumatera Utara:** Disimpan sebagai konstanta TypeScript terstruktur (`src/lib/constants/sumut-regions.ts`) untuk validasi dropdown domisili.

---

## 3. Application Routing & Directory Structure

### 3.1 Struktur Direktori Proyek

```text
src/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx                  # Header publik + Footer resmi BAZNAS Sumut
│   │   ├── page.tsx                    # Beranda & Informasi 5 Pilar Program (FR-01)
│   │   ├── ajukan/
│   │   │   └── page.tsx                # Formulir Pengajuan Online (FR-02)
│   │   ├── bukti/
│   │   │   └── [ticketCode]/
│   │   │       └── page.tsx            # Halaman Kartu Bukti & Checklist PDF (FR-03)
│   │   └── cek-status/
│   │       └── page.tsx                # Halaman Tracking Status Publik (FR-04)
│   ├── staff/
│   │   ├── login/
│   │   │   └── page.tsx                # Login Staf (FR-05)
│   │   └── (protected)/
│   │       ├── layout.tsx              # Sidebar navigasi staf + User badge + Role guard
│   │       ├── dashboard/
│   │       │   └── page.tsx            # KPI Cards + Tabel Pengajuan + Filter + Export (FR-06, 07, 11, 12)
│   │       ├── applications/
│   │       │   └── [id]/
│   │       │       └── page.tsx        # Panel Verifikasi Fisik, Checklist & State Transition (FR-08, 09)
│   │       └── settings/
│   │           └── programs/
│   │               └── page.tsx        # Master Program & Checklist CRUD - Admin Only (FR-10)
│   ├── api/
│   │   ├── tickets/
│   │   │   └── [ticketCode]/
│   │   │       └── pdf/route.ts        # Generate & stream Kartu Bukti Pengajuan A4 PDF
│   │   └── export/
│   │       ├── xlsx/route.ts           # Generate & stream Laporan ExcelJS terfilter (FR-11)
│   │       └── pdf/route.ts            # Generate & stream Laporan Pimpinan PDF A4 (FR-12)
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                             # Komponen shadcn/ui (Button, Input, Card, Table, Badge, Dialog, dll.)
│   ├── public/                         # ProgramCard, ApplicationForm, ChecklistPreview, StatusTimeline
│   ├── staff/                          # KpiStatsGrid, ApplicationsTable, VerificationPanel, MasterChecklistEditor
│   └── pdf/                            # Komponen @react-pdf/renderer (TicketProofPdf, RekapReportPdf)
├── lib/
│   ├── supabase/
│   │   ├── client.ts                   # Browser Supabase client
│   │   ├── server.ts                   # Server Component/Action Supabase client (@supabase/ssr)
│   │   └── admin.ts                    # Service-role client (hanya untuk server-side RPC/Bukti PDF)
│   ├── validations/                    # Skema Zod (application, tracking, status, master)
│   ├── constants/                      # sumut-regions.ts, status-config.ts (label, warna badge, transisi)
│   ├── utils/                          # formatCurrency, maskNik, sanitizeExcelCell, rateLimiter
│   └── actions/                        # Next.js Server Actions (submitApplication, trackApplication, verifyChecklist, transitionStatus, masterActions)
└── types/
    └── database.ts                     # Generated Supabase TypeScript types + Domain DTOs
```

### 3.2 Matriks Rute & Strategi Rendering

| Rute | Akses | Rendering | Catatan Teknis |
| :--- | :--- | :--- | :--- |
| `/` | Publik | Dynamic / ISR (60s) | Membaca `programs` & `checklist_items` aktif langsung dari DB |
| `/ajukan` | Publik | SSR + Client Form | Menerima optional query `?program=CERDAS` untuk pre-select |
| `/bukti/[ticketCode]` | Publik (Token/Session) | SSR | Menampilkan Kartu Bukti segera setelah submit; disertai tombol download PDF |
| `/cek-status` | Publik | Client + Server Action | Dilengkapi rate limiting & privacy gate (Tiket + 4 digit NIK) |
| `/staff/login` | Publik (Guest) | SSR | Redirect ke `/staff/dashboard` jika sesi aktif |
| `/staff/dashboard` | `VERIFIKATOR`, `ADMIN` | SSR + URL SearchParams | Filter & paginasi disimpan di URL query params (`?status=...&page=1`) agar *shareable* & mendukung tombol export |
| `/staff/applications/[id]` | `VERIFIKATOR`, `ADMIN` | SSR | Memuat detail pengajuan, checklist items, dan `application_status_logs` |
| `/staff/settings/programs` | `ADMIN` Only | SSR | Guard role `ADMIN`; `VERIFIKATOR` mendapat `403` / redirect |

---

## 4. Data Flow, Server Actions & Sequence Diagrams

### 4.1 Validasi Input Utama (Zod Schemas)

```typescript
// Ringkasan kontrak validasi ApplicationSubmitSchema
export const ApplicationSubmitSchema = z.object({
  program_id: z.string().uuid("Program tidak valid"),
  sub_program: z.string().min(2, "Pilih sub-program"),
  applicant_type: z.enum(["PERORANGAN", "LEMBAGA"]),
  full_name: z.string().trim().min(3, "Nama minimal 3 karakter").max(120),
  nik: z.string().regex(/^[0-9]{16}$/, "NIK wajib tepat 16 digit angka"),
  whatsapp_number: z
    .string()
    .regex(/^(08|628)[0-9]{8,13}$/, "Format nomor WhatsApp tidak valid (contoh: 081234567890)"),
  regency_city: z.enum(SUMUT_REGENCIES, { message: "Pilih Kabupaten/Kota di Sumatera Utara" }),
  district: z.string().trim().min(2, "Kecamatan wajib diisi"),
  village: z.string().trim().min(2, "Kelurahan/Desa wajib diisi"),
  address_detail: z.string().trim().min(5, "Alamat lengkap wajib diisi").max(500),
  institution_name: z.string().trim().optional(),
  institution_type: z.string().trim().optional(),
  applicant_position: z.string().trim().optional(),
  institution_permit_no: z.string().trim().optional(),
  requested_amount: z.coerce.number().int().positive("Nominal harus lebih dari 0").max(1_000_000_000),
  need_description: z.string().trim().min(20, "Jelaskan kebutuhan minimal 20 karakter").max(1000),
}).superRefine((data, ctx) => {
  if (data.applicant_type === "LEMBAGA") {
    if (!data.institution_name || data.institution_name.length < 3) {
      ctx.addIssue({ code: "custom", path: ["institution_name"], message: "Nama lembaga wajib diisi" });
    }
    if (!data.applicant_position || data.applicant_position.length < 2) {
      ctx.addIssue({ code: "custom", path: ["applicant_position"], message: "Jabatan penanggung jawab wajib diisi" });
    }
  }
});
```

### 4.2 Sequence Diagram: Pengajuan Online & Cetak Bukti PDF

```mermaid
sequenceDiagram
    actor Pemohon
    participant Form as Next.js Client Form
    participant SA as Server Action (submitApplication)
    participant DB as Supabase PostgreSQL (RPC create_application)
    participant PDF as Route Handler (/api/tickets/[code]/pdf)

    Pemohon->>Form: Isi data & klik "Kirim Pengajuan"
    Form->>Form: Validasi klien (React Hook Form + Zod)
    Form->>SA: Kirim payload (button disabled / loading)
    SA->>SA: Validasi server (Zod) + Rate Limit Check
    SA->>DB: Call RPC create_application(payload)
    activate DB
    DB->>DB: Increment ticket_counters (BZN-2026-XXXX)
    DB->>DB: INSERT applications (status: MENUNGGU_BERKAS_FISIK)
    DB->>DB: Snapshot checklist_items -> application_checklist_statuses
    DB->>DB: INSERT initial application_status_logs
    DB-->>SA: Return { ticket_code, access_token/id }
    deactivate DB
    SA-->>Form: Redirect ke /bukti/BZN-2026-XXXX
    Pemohon->>PDF: Klik "Unduh Bukti Pengajuan (PDF)"
    PDF->>DB: Ambil ringkasan tiket + snapshot checklist (via service_role)
    PDF-->>Pemohon: Stream file BZN-2026-XXXX.pdf (A4)
```

### 4.3 Sequence Diagram: Verifikasi Berkas Fisik & Transisi Status Staf

```mermaid
sequenceDiagram
    actor Staf
    participant Panel as Panel Verifikasi (/staff/applications/[id])
    participant SA as Server Action (verify & transitionStatus)
    participant DB as Supabase PostgreSQL

    Staf->>Panel: Cari Kode Tiket & buka detail pengajuan
    Staf->>Panel: Centang berkas fisik yang diserahkan pemohon
    Staf->>Panel: Klik "Simpan Progres Checklist" atau "Tandai Berkas Lengkap"
    Panel->>SA: Kirim array checklist_status_ids + target_status
    SA->>SA: Verifikasi session & role (VERIFIKATOR / ADMIN)
    SA->>DB: Update application_checklist_statuses (is_checked, checked_by, checked_at)
    alt target_status == BERKAS_LENGKAP
        SA->>DB: Cek apakah semua item is_mandatory_snapshot == true sudah is_checked
        alt Ada berkas wajib belum dicentang
            DB-->>SA: Guard Fail
            SA-->>Panel: Return Error: "Masih ada berkas wajib yang belum dicentang"
        else Semua berkas wajib lengkap
            SA->>DB: Validasi transisi State Machine & Role
            SA->>DB: UPDATE applications.status + INSERT application_status_logs
            DB-->>SA: Success
            SA-->>Panel: Revalidate & tampilkan status baru
        end
    end
```

---

## 5. UI/UX Design System & Layout Blueprints

### 5.1 Identitas Visual & Design Tokens (Referensi Gaya Dashboard Modern)
Mengadopsi skema warna *clean forest-emerald* di atas kanvas abu-abu hangat (*warm matte stone*) dengan kartu putih membulat (*rounded-2xl*) yang bersih dan minim garis batas:

- **Palet Warna Utama:**
  - **Primary (Forest Green / BAZNAS Dark Emerald):** `#0A4627` (Hover: `#08381F`) — digunakan pada *featured KPI card*, pill menu sidebar aktif, tombol aksi utama, dan seri utama grafik.
  - **Secondary (Vibrant Emerald):** `#059669` / `#10B981` — digunakan untuk aksen interaktif, progress bar, dan seri pembanding grafik.
  - **Soft Mint Gradient (Panel Statistik):** `linear-gradient(180deg, #D5E8DC 0%, #F2F7F4 100%)` — digunakan pada panel ringkasan distribusi 5 Pilar Program.
  - **App Canvas Background:** `#ECECEB` (abu-abu batu hangat/matte) agar kartu putih `#FFFFFF` terlihat kontras dan bersih tanpa border tebal.
  - **Card & Sidebar Surface:** `#FFFFFF` dengan border halus `#E5E7EB` dan shadow lembut (`0 1px 3px rgba(0,0,0,0.04)`), radius `16px` (`rounded-2xl`).
  - **Dark Info Card (Opsional Panel Bawah Sidebar):** `#061A10` (Forest Black) dengan teks putih dan tombol hijau `#0A4627` untuk pintasan **Export Rekap Bulanan** atau info jam layanan loket.
  - **Text Hierarchy:** Primary `#0F172A`, Secondary/Muted `#64748B`, On-Dark `#FFFFFF` / `#A7F3D0`.
- **Delta & Status Semantic Badges (Pill Shape `rounded-full`):**
  - *Positif / Naik / Lengkap:* `#22C55E` / `#DCFCE7` dengan teks `#14532D`.
  - *Peringatan / Menunggu:* Amber (`#FEF3C7` dengan teks `#92400E`).
  - *Negatif / Ditolak / Menurun:* Merah (`#DC2626` / `#FEE2E2` dengan teks `#991B1B`).
  - **Status Pengajuan (6 Tahap SOP):**
    - `MENUNGGU_BERKAS_FISIK`: Amber (`bg-amber-100 text-amber-800`)
    - `BERKAS_LENGKAP`: Sky/Blue (`bg-sky-100 text-sky-800`)
    - `SURVEI_LAPANGAN`: Indigo (`bg-indigo-100 text-indigo-800`)
    - `DISETUJUI`: Emerald (`bg-emerald-100 text-emerald-800`)
    - `DITOLAK`: Rose (`bg-rose-100 text-rose-800`)
    - `DICAIRKAN`: Forest Green Solid (`bg-[#0A4627] text-white`)
- **Tipografi:** `Plus Jakarta Sans` untuk heading & body, `JetBrains Mono` / `tabular-nums` untuk Kode Tiket (`BZN-2026-XXXX`), NIK, dan Nominal Rupiah.
- **Standar Mobile-First (Portal Publik):** Target sentuh minimum `44x44px`, input form `h-11` dengan label di atas input, menggunakan warna kanvas `#ECECEB` dan kartu putih `#FFFFFF` + tombol `#0A4627` agar konsisten dengan dashboard staf.

### 5.2 Adaptasi Layout Dashboard Staf (Sesuai Konteks BAZNAS Sumut)
Alih-alih metrik e-commerce generik, struktur visual referensi diterapkan langsung ke operasional mustahik:
1. **Floating Rounded Sidebar (Kiri):**
   - Header: Logo BAZNAS Sumut + nama aplikasi.
   - Grup `MENU`: *Dashboard*, *Pengajuan Masuk*, *Verifikasi Loket*.
   - Grup `REKAP & MASTER`: *Laporan & Export*, *Master Program & Checklist* (khusus `ADMIN`).
   - Grup `AKUN`: *Profil Petugas*, *Keluar*.
   - Item aktif memakai pill `#0A4627` teks putih.
2. **Header Bar:** Judul halaman + tanggal hari ini di kiri; search cepat Kode Tiket/NIK + badge nama & role staf di kanan.
3. **Grid Atas (KPI & Distribusi Program):**
   - **Kiri (2x2 KPI Cards):**
     - Card 1 (*Featured* `#0A4627`, teks putih): **Total Nominal Disalurkan (Rp)**.
     - Card 2 (Putih): **Total Pengajuan Masuk**.
     - Card 3 (Putih): **Menunggu Berkas Fisik**.
     - Card 4 (Putih): **Proses Survei Lapangan**.
   - **Kanan (Panel Soft Mint Gradient):** **Distribusi 5 Pilar Program** (Pie/Donut chart `#0A4627` & `#10B981` + daftar jumlah per pilar: Cerdas, Sehat, Makmur, Peduli, Taqwa).
4. **Grid Tengah (Analitik Operasional):**
   - **Kiri:** **Tren Pengajuan vs Pencairan Bulanan** (Dual bar chart membulat: `#10B981` Pengajuan Masuk, `#0A4627` Disetujui/Dicairkan).
   - **Kanan:** **Sebaran Kab/Kota Terbanyak** (Progress bar hijau untuk top kabupaten/kota di Sumut, misal Medan, Deli Serdang, Langkat, Serdang Bedagai).
5. **Area Kerja Utama (Bawah):** Tabel **Daftar Pengajuan Mustahik** lengkap dengan search bar, filter (Program, Kategori, Status, Tanggal), serta tombol **Export Excel (.xlsx)** dan **Export PDF**.

### 5.3 Blueprint Tata Letak PDF
1. **Kartu Bukti Pengajuan (`BZN-YYYY-XXXX.pdf` — A4 Portrait, 1 Halaman):**
   - **Kop Surat:** Logo BAZNAS Sumut + "BADAN AMIL ZAKAT NASIONAL PROVINSI SUMATERA UTARA" + Alamat Kantor.
   - **Banner Kode Tiket:** Kotak berbingkai tebal menampilkan Kode Tiket (`BZN-2026-0042`), Tanggal Daftar, dan Status Awal.
   - **Tabel Ringkasan Data Pemohon:** 2 kolom rapi (Nama, NIK di-masking tengah `1271********0001` pada cetakan publik, Kategori, Kab/Kota, Program, Nominal Pengajuan).
   - **Kotak Checklist Berkas Fisik:** Daftar bernomor dengan kotak centang kosong (`☐`) yang memisahkan **"Berkas Wajib"** dan **"Berkas Pendukung/Opsional"**.
   - **Footer Instruksi:** Alamat loket layanan & jam operasional kantor BAZNAS Sumut.
2. **Laporan Rekapitulasi Pimpinan (`rekap-mustahik.pdf` — A4 Landscape):**
   - Kop Surat BAZNAS Sumut, Judul Laporan, Ringkasan Filter Aktif (Periode, Program, Status).
   - Tabel Data (`repeat` header di setiap halaman baru) berisi No, Kode Tiket, Tanggal, Pemohon, Kab/Kota, Program, Nominal Pengajuan, Nominal Disetujui, Status.
   - Baris Total di akhir tabel + Blok Tanda Tangan Pimpinan (Kanan bawah: Medan, Tanggal Cetak, Jabatan, Ruang TTD).

---

## 6. Security, Rate Limiting & Error Handling

### 6.1 Perlindungan Privasi & Keamanan Data
- **Isolasi `SUPABASE_SERVICE_ROLE_KEY`:**
  - File `src/lib/supabase/admin.ts` wajib mengimpor `import "server-only"` agar mustahil ter-bundle ke kode klien. `SERVICE_ROLE_KEY` hanya dipakai di Server Actions/Route Handlers tervalidasi (`submitApplication`, `trackApplication`, dan `/api/tickets/[code]/pdf`).
- **Akses Halaman Bukti (`/bukti/[ticketCode]` & `/api/tickets/[ticketCode]/pdf`):**
  - Setelah submit, server men-set **HMAC-SHA256 signed HTTP-only cookie** (`SameSite=Lax`, `Secure`, TTL 24 jam) yang terikat pada `ticketCode` menggunakan `TICKET_SIGNING_SECRET`.
  - Akses ke `/bukti/[ticketCode]` dan download PDF wajib memverifikasi **cookie bertanda tangan yang cocok dengan `ticketCode`** (atau sesi staf aktif). Tanpa itu, kembalikan `403` / arahkan ke `/cek-status`.
  - Pada cetakan publik Kartu Bukti, **NIK di-masking tengah** (`1271********0004`) dan **No. WA di-masking** (`0812****7890`) untuk mencegah kebocoran PII jika kertas tercecer.
- **Rate Limiting Persisten (Anti Brute-Force & Spam):**
  - Endpoint `trackApplication` dibatasi maksimal **10 percobaan / menit / IP** dan `submitApplication` dibatasi maksimal **5 pengajuan / 10 menit / IP** menggunakan **Upstash Redis** atau tabel `rate_limits` di PostgreSQL (bukan *in-memory* biasa agar tetap efektif di *serverless* Vercel).
- **Sanitasi Excel Formula Injection (`FR-11`):**
  - Setiap nilai string sebelum ditulis ke sel `exceljs` melewati `sanitizeExcelCell(val)`: trim leading whitespace untuk pengecekan, dan jika diawali `=`, `+`, `-`, `@`, `\t`, atau `\r`, tambahkan prefix `'` (single quote) agar tidak dieksekusi sebagai rumus oleh Excel.
- **HTTP Security Headers (`next.config.ts`):**
  - Terapkan `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy`.

### 6.2 Penanganan Error Terstandar
- Seluruh Server Actions mengembalikan tipe seragam:
  `type ActionResult<T> = { success: true; data: T } | { success: false; error: string; fieldErrors?: Record<string, string[]> };`
- Pesan error teknis database (PostgreSQL error codes) **tidak pernah** dikirim mentah ke klien; seluruh error dicatat di server log dan dipetakan ke pesan Bahasa Indonesia yang ramah pengguna.

---

## 7. Deployment, Environment & Testing Strategy

### 7.1 Konfigurasi Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
TICKET_SIGNING_SECRET=<random-32-byte-hex-secret>
NEXT_PUBLIC_APP_URL=https://baznas-sumut-mustahik.vercel.app
```

### 7.2 Strategi Pengujian (Testing Pyramid)
1. **Unit Tests (Vitest):**
   - Validasi skema Zod (`ApplicationSubmitSchema` untuk kasus NIK < 16 digit, NIK huruf, WA invalid, Lembaga tanpa nama lembaga).
   - Utilitas `sanitizeExcelCell`, `formatCurrency`, `maskNik`.
   - Fungsi validator *State Machine* (`canTransition(from, to, role, isMandatoryChecklistComplete)`).
2. **Database & Security Tests (Supabase Local / Staging):**
   - Verifikasi `anon` tidak bisa `SELECT` tabel `applications`.
   - Verifikasi `track_application` menolak jika 4 digit terakhir NIK tidak cocok.
   - Simulasi *concurrent submit* untuk memastikan tidak ada duplikasi `ticket_code`.
3. **End-to-End Smoke Tests (Playwright):**
   - Alur lengkap: Isi form `/ajukan` → dapat Kode Tiket → unduh Bukti PDF → cek di `/cek-status` → login Staf → centang checklist di `/staff/applications/[id]` → transisi ke `BERKAS_LENGKAP` → export `.xlsx`.
