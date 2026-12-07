# AGENTS.md — Engineering & Security Playbook

Dokumen ini adalah panduan wajib bagi developer maupun AI coding agent yang mengerjakan **Sistem Pengajuan Bantuan Online & Rekapitulasi Mustahik — BAZNAS Provinsi Sumatera Utara**.

Seluruh spesifikasi fitur dan arsitektur mengacu pada:
- [prd.md](file:///d:/DOCUMENT/kp-refa&boi/prd.md) (Product Requirements)
- [design.md](file:///d:/DOCUMENT/kp-refa&boi/design.md) (Database, Security, API, UI/UX & Testing)

---

## 1. Aturan Keamanan & Integritas Data (Non-Negotiable)

Jangan pernah melanggar aturan di bawah ini demi "asal jalan":

1. **Isolasi `SUPABASE_SERVICE_ROLE_KEY`:**
   - File `src/lib/supabase/admin.ts` **wajib** memiliki `import "server-only";` di baris pertama.
   - Dilarang keras menaruh `SERVICE_ROLE_KEY` di variabel `NEXT_PUBLIC_*` atau mengimpornya di komponen `"use client"`.
2. **Zero-Select Exposure untuk Publik (`anon`):**
   - Tabel `applications`, `application_checklist_statuses`, `application_status_logs`, `ticket_counters`, dan `staff_profiles` **tidak boleh** memiliki policy `SELECT` untuk `anon`.
   - RPC `create_application` dan `track_application` wajib `REVOKE ALL ... FROM PUBLIC, anon;` dan **hanya** dipanggil melalui Next.js Server Actions via `service_role` setelah melewati validasi Zod dan *rate limiting* persisten.
3. **Mutasi Status Wajib via RPC `transition_application_status`:**
   - Staf (`VERIFIKATOR` maupun `ADMIN`) tidak boleh melakukan `UPDATE` langsung ke kolom `applications.status` atau `approved_amount` lewat PostgREST.
   - Semua transisi status wajib melewati RPC `transition_application_status` yang memvalidasi State Machine, role (`DISETUJUI`, `DITOLAK`, `DICAIRKAN` khusus `ADMIN`), dan *Mandatory Checklist Guard* langsung di PostgreSQL.
4. **Cek Staf Aktif di Setiap Policy RLS:**
   - Semua policy staf harus memanggil helper `is_active_staff()` (`auth.uid() = staff_profiles.id AND is_active = true`), bukan sekadar `auth.role() = 'authenticated'`.
5. **Log Status Strictly Append-Only:**
   - Jangan pernah membuat policy `UPDATE` atau `DELETE` pada `application_status_logs`, bahkan untuk `ADMIN`.
6. **Proteksi PII di Rute Publik:**
   - Akses `/bukti/[ticketCode]` dan `/api/tickets/[ticketCode]/pdf` **wajib** memverifikasi HMAC-SHA256 signed HTTP-only cookie yang cocok dengan `ticketCode` (atau sesi staf aktif). Jika tidak valid, kembalikan `403` / arahkan ke `/cek-status`.
   - Di halaman & PDF bukti publik, masking NIK (`1271********0004`) dan No. WA (`0812****7890`).
   - Di `/cek-status`, jangan pernah mengembalikan NIK lengkap, No. WA, alamat detail, atau `internal_note` staf.
7. **Anti Excel Formula Injection:**
   - Setiap sel teks pada export `.xlsx` wajib melewati `sanitizeExcelCell()` (jika setelah *trim leading whitespace* diawali `=`, `+`, `-`, `@`, `\t`, atau `\r`, beri prefix `'`).

---

## 2. Konvensi Kode & UI/UX

- **TypeScript Strict:** Dilarang menggunakan `any` sembarangan. Gunakan tipe hasil generate Supabase (`src/types/database.ts`) dan `z.infer<typeof Schema>`.
- **Server Actions Contract:** Semua Server Actions mengembalikan `ActionResult<T>`:
  ```typescript
  type ActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: string; fieldErrors?: Record<string, string[]> };
  ```
  Jangan pernah mengirim error mentah PostgreSQL ke klien; log di server dan kembalikan pesan Bahasa Indonesia yang jelas.
- **Zero Hardcode Master Data:** Daftar 5 Pilar Program dan item checklist wajib dibaca dari tabel `programs` dan `checklist_items`. Tiket yang sudah masuk membaca snapshot dari `application_checklist_statuses`.
- **Visual & Layout (`design.md` Bagian 5 — Anti-Slop UI Rules):**
  - **Dilarang AI-Slop:** Jangan gunakan gradasi warna berlebihan (*multi-stop gradient*), efek *neon/glow*, *glassmorphism* berlebihan, atau ilustrasi abstrak generik. Gunakan warna **solid yang bersih, flat, dan profesional** sesuai vibe BAZNAS Sumut:
    - Portal Publik: kanvas off-white bersih `#F7F9F5`, kartu `#FFFFFF` dengan border halus `#E2E8DF`, aksen sage solid `#EAF2E3`, hijau daun BAZNAS `#65A30D`, Forest Green `#0A4627`, dan footer gelap `#0A2E1A`.
    - Dashboard Staf: kanvas `#ECECEB`, kartu `#FFFFFF` (`rounded-2xl`), primary `#0A4627` (Forest Green), secondary `#059669` (Emerald).
  - Tipografi `Plus Jakarta Sans` + `tabular-nums` untuk Kode Tiket, NIK, dan Nominal Rupiah.
  - Portal Publik wajib *mobile-first* (nyaman di lebar `360px`, tombol/input minimal `h-11` / `44px`).

---

## 3. Urutan Implementasi Bertahap

Kerjakan implementasi secara berurutan agar setiap layer terverifikasi sebelum lanjut:

1. **Fase 1 — Bootstrap Proyek:**
   - Setup Next.js App Router + TypeScript + Tailwind CSS + shadcn/ui + `lucide-react`, `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `react-hook-form`, `@hookform/resolvers`, `exceljs`, `@react-pdf/renderer`, `server-only`, `vitest`.
2. **Fase 2 — Database & Security (Supabase SQL Migrations):**
   - Buat migration SQL untuk enum, 7 tabel (+ `rate_limits`), indeks performa, helper `is_active_staff()` & `get_staff_role()`, RLS policies, serta 3 RPC (`create_application`, `track_application`, `transition_application_status`).
   - Buat seed data 5 Pilar Program BAZNAS Sumut (`CERDAS`, `SEHAT`, `MAKMUR`, `PEDULI`, `TAQWA`) dan checklist umum + khusus.
3. **Fase 3 — Core Utilities & Validations:**
   - Implementasi `src/lib/supabase/{client,server,admin}.ts`, `src/lib/constants/{sumut-regions,status-config}.ts`, `src/lib/validations/*`, `src/lib/utils/{format,mask,excel-sanitize,ticket-cookie,rate-limit}.ts`.
   - Tulis unit test Vitest untuk validasi Zod, `sanitizeExcelCell`, `maskNik`, dan helper State Machine.
4. **Fase 4 — Portal Publik:**
   - `/` (5 Pilar Program dinamis), `/ajukan` (Form Perorangan/Lembaga + validasi Sumut), `/bukti/[ticketCode]` + `/api/tickets/[ticketCode]/pdf` (A4 PDF), dan `/cek-status` (Privacy Gate + Timeline 5 tahap).
5. **Fase 5 — Dashboard Staf & Master Data:**
   - `/staff/login` & middleware auth guard.
   - `/staff/dashboard` (KPI cards, Distribusi 5 Pilar, Tren Bulanan, Sebaran Kab/Kota, Tabel + Filter + Paginasi).
   - `/staff/applications/[id]` (Panel Verifikasi Checklist Fisik + Simpan Progres + Transisi Status + Audit Log).
   - `/staff/settings/programs` (CRUD Master Program & Checklist khusus `ADMIN`).
6. **Fase 6 — Export Laporan & Verifikasi Akhir:**
   - `/api/export/xlsx` (ExcelJS) dan `/api/export/pdf` (`@react-pdf/renderer` A4 Landscape siap tanda tangan pimpinan).

---

## 4. Perintah Verifikasi (Definition of Done)

Sebelum menyatakan sebuah fitur atau fase selesai, jalankan dan pastikan seluruh pemeriksaan berikut lulus tanpa error:

```powershell
npx tsc --noEmit
npm run lint
npm test
npm run build
```

**Checklist Verifikasi Keamanan Manual:**
- [ ] Request `SELECT` ke `applications` memakai `anon` key ditolak RLS (`401`/`403` atau 0 rows).
- [ ] Akses `/bukti/BZN-2026-XXXX` tanpa cookie bertanda tangan atau sesi staf ditolak.
- [ ] Cek status dengan Kode Tiket benar + 4 digit terakhir NIK salah ditolak dengan pesan generik.
- [ ] Staf `VERIFIKATOR` ditolak saat mencoba mengakses `/staff/settings/programs` atau memanggil transisi ke `DISETUJUI`/`DITOLAK`/`DICAIRKAN`.
- [ ] Perubahan status ke `BERKAS_LENGKAP` ditolak jika masih ada item `is_mandatory_snapshot = true` yang belum dicentang.
