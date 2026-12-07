# PRD: Sistem Pengajuan Bantuan Online & Rekapitulasi Mustahik — BAZNAS Prov. Sumatera Utara

**Versi:** 1.0  
**Status:** Draft  
**Konteks:** Proyek Kerja Praktik — BAZNAS Provinsi Sumatera Utara  
**Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (PostgreSQL, Auth, RLS), ExcelJS, `@react-pdf/renderer`, Vercel  

---

## 1. Executive Summary & Objectives

Aplikasi web ini menggantikan formulir kertas dan rekapitulasi manual pada layanan penerimaan mustahik BAZNAS Provinsi Sumatera Utara dengan alur **Online-to-Offline (O2O)**:

1. Pemohon mengisi data permohonan secara online tanpa perlu mengunggah scan dokumen berat.
2. Sistem menerbitkan **Kode Tiket** (`BZN-YYYY-XXXX`) dan **Kartu Bukti Pengajuan (PDF)** berisi **Checklist Berkas Fisik** yang wajib dibawa ke kantor sesuai program yang dipilih.
3. Saat pemohon datang ke kantor BAZNAS Sumut, staf cukup mencari Kode Tiket, mencentang berkas fisik yang diserahkan, mencatat hasil verifikasi/survei, dan memperbarui status hingga pencairan.

**Target Operasional:**
- **Zero Re-typing:** Data pemohon masuk langsung ke database staf tanpa ketik ulang dari kertas.
- **Berkas Jelas Sebelum Berangkat:** Pemohon tahu persis dokumen apa yang harus disiapkan sebelum datang dari berbagai kabupaten/kota di Sumatera Utara.
- **Tracking Mandiri:** Pemohon mengecek progres pengajuan lewat Kode Tiket + 4 digit terakhir NIK.
- **Rekapitulasi Cepat:** Staf mengekspor data terfilter ke **Excel (.xlsx)** dan **PDF** siap tanda tangan pimpinan dalam satu klik.

---

## 2. Problem Statement & Success Metrics (KPIs)

### Masalah Saat Ini
1. **Berkas Fisik Sering Kurang:** Pemohon datang langsung ke kantor BAZNAS Sumut dengan dokumen yang tidak lengkap atau tidak sesuai program. Akibatnya pemohon harus bolak-balik dan antrean loket menumpuk.
2. **Ketik Ulang Data (Manual Re-typing):** Staf menyalin ulang data dari formulir kertas/proposal ke Excel satu per satu untuk rekapitulasi laporan bulanan dan triwulanan. Proses ini lambat dan rawan salah ketik NIK maupun nominal.

### Perbandingan Alur

| Tahap | Sebelumnya (Manual) | Dengan Aplikasi |
| :--- | :--- | :--- |
| **Info Syarat** | Tanya langsung di loket atau chat; sering tidak seragam. | Baca detail 5 Pilar Program & syarat langsung di portal. |
| **Input Data** | Tulis tangan di kertas / bawa proposal lepas. | Isi form online tervalidasi; langsung terbit Kode Tiket & Bukti PDF. |
| **Kedatangan ke Kantor** | Sering kurang berkas → diminta pulang & kembali lagi. | Bawa berkas fisik sesuai checklist di Kartu Bukti Pengajuan. |
| **Verifikasi Staf** | Ketik ulang seluruh identitas ke spreadsheet. | Cari Kode Tiket → centang checklist fisik → simpan catatan. |
| **Cek Progres** | Telepon/chat staf atau datang lagi ke kantor. | Cek mandiri via Kode Tiket + 4 digit terakhir NIK. |
| **Laporan Pimpinan** | Gabung file Excel manual tiap akhir bulan/triwulan. | Filter di dashboard → Export `.xlsx` atau `.pdf`. |

### Success Metrics (KPIs)

| Metrik | Baseline | Target Fase 1 | Cara Ukur |
| :--- | :--- | :--- | :--- |
| **Pengurangan Re-typing Staf** | 0% (input manual semua) | **100%** untuk pengajuan online | Audit data masuk vs input manual loket |
| **Kelengkapan Berkas Kunjungan Pertama** | ~50–60% | **≥ 85%** berkas lengkap saat datang | Rasio tiket yang langsung lulus checklist awal |
| **Waktu Generate Laporan Rekap** | 2–4 jam (kompilasi manual) | **< 10 detik** | Waktu respons endpoint export `.xlsx`/`.pdf` |
| **Durasi Layanan Verifikasi Loket** | 15–20 menit/pemohon | **≤ 5 menit/pemohon** | Selisih waktu buka tiket hingga simpan checklist |
| **Penggunaan Cek Status Mandiri** | 0% | **≥ 70%** pemohon pakai Cek Status | Query cek status unik per total tiket terbit |

---

## 3. User Personas

1. **Pemohon Perorangan (Mustahik Individu)**
   - **Profil:** Warga Sumatera Utara (pelajar/mahasiswa, pasien kurang mampu, pelaku UMKM mikro, guru ngaji, marbot, mualaf, korban bencana).
   - **Perangkat:** Mayoritas HP Android dengan kuota/sinyal terbatas.
   - **Masalah:** Tidak tahu pasti syarat berkas tiap program; kesulitan kalau disuruh scan/upload banyak file PDF/foto resolusi tinggi.
   - **Kebutuhan:** Form ringan yang nyaman diisi di HP, bukti pengajuan yang jelas untuk dicetak di fotokopi, dan cara cek status tanpa login.

2. **Pemohon Lembaga / Kelompok**
   - **Profil:** Pengurus yayasan, sekolah/madrasah, pesantren, masjid/mushola, atau kelompok usaha/ternak di Sumut.
   - **Perangkat:** Laptop atau HP.
   - **Masalah:** Pengajuan lembaga butuh data organisasi sekaligus penanggung jawab, serta sering keliru soal syarat tambahan (RAB, SK/izin operasional, rekomendasi UPZ).
   - **Kebutuhan:** Field khusus lembaga yang jelas dan nomor tiket resmi sebagai arsip pengajuan.

3. **Staf Verifikator / Petugas Layanan**
   - **Profil:** Petugas loket penerimaan berkas dan tim survei lapangan BAZNAS Sumut.
   - **Perangkat:** PC/Laptop kantor.
   - **Masalah:** Capek menyalin ulang data kertas ke Excel dan sulit melacak riwayat catatan survei antar petugas.
   - **Kebutuhan:** Pencarian tiket cepat (Kode Tiket/Nama/NIK), checklist interaktif untuk verifikasi fisik, dan kolom catatan survei.

4. **Pimpinan / Admin Sistem**
   - **Profil:** Kepala Bidang Penyaluran, Kepala Pelaksana, atau Admin IT BAZNAS Sumut.
   - **Perangkat:** Laptop/Desktop.
   - **Masalah:** Butuh rekapitulasi cepat per program/periode untuk rapat pimpinan, dan syarat berkas sering berubah mengikuti kebijakan internal.
   - **Kebutuhan:** Ringkasan statistik real-time, approval status akhir, export `.xlsx`/`.pdf` siap tanda tangan, dan pengaturan Master Checklist tanpa ubah kode.

---

## 4. Functional Requirements

> Prioritas: `P0` = Wajib untuk MVP Fase 1, `P1` = Pendukung penting Fase 1.

### 4.1 Portal Publik

#### `FR-01`: Halaman Informasi 5 Pilar Program (`P0`)
- **Aktor:** Pemohon (Publik)
- **Deskripsi:** Menampilkan daftar 5 Pilar Program BAZNAS Sumut beserta sub-program dan syarat berkas fisiknya:
  1. **Sumut Cerdas** (Pendidikan): Beasiswa siswa/mahasiswa, perlengkapan sekolah, tunggakan SPP/UKT, lembaga pendidikan.
  2. **Sumut Sehat** (Kesehatan): Biaya berobat/alat kesehatan, layanan Rumah Sehat BAZNAS (RSB).
  3. **Sumut Makmur** (Ekonomi): Modal usaha, Z-Mart, Z-Auto, Z-Agro, Z-Chicken, Z-Coffee, Balai Ternak.
  4. **Sumut Peduli** (Kemanusiaan & Sosial): Bencana, santunan fakir miskin/difabel, bedah rumah (RTLH).
  5. **Sumut Taqwa** (Dakwah & Advokasi): Guru ngaji, imam/muazin/marbot, mualaf, kegiatan dakwah.
- **Aturan Bisnis:** Data program dan daftar syarat membaca langsung dari database (`programs` dan `checklist_items`), bukan teks statis.
- **Acceptance Criteria:**
  - **Given** pemohon membuka halaman utama, **When** halaman dimuat, **Then** ke-5 pilar program tampil lengkap dengan sub-program, daftar syarat berkas dinamis, dan tombol **"Ajukan Bantuan"** yang mengarahkan ke form dengan program terkait sudah terpilih.

#### `FR-02`: Formulir Pengajuan Online Perorangan & Lembaga (`P0`)
- **Aktor:** Pemohon Perorangan / Lembaga
- **Deskripsi:** Form pengajuan bantuan dengan field adaptif sesuai kategori (`PERORANGAN` vs `LEMBAGA`).
- **Aturan Bisnis & Validasi:**
  1. **Pilihan Program:** Wajib pilih 1 dari 5 Pilar Program, sub-program, dan kategori (`PERORANGAN` / `LEMBAGA`).
  2. **Identitas Pemohon / Penanggung Jawab:**
     - Nama Lengkap (min. 3 karakter).
     - **NIK:** Wajib tepat **16 digit angka** (untuk Lembaga diisi NIK Ketua/Penanggung Jawab).
     - **No. WhatsApp Aktif:** Wajib format Indonesia (`08...` atau `628...`, 10–15 digit).
     - **Domisili Sumatera Utara:** Dropdown wajib **Kabupaten/Kota di Sumut** (33 Kab/Kota), Kecamatan, Kelurahan/Desa, dan Alamat Lengkap.
  3. **Field Tambahan Lembaga** *(tampil jika `LEMBAGA`)*: Nama Lembaga/Kelompok (wajib), Jenis Lembaga (wajib), Jabatan Penanggung Jawab (wajib), No. Akta/SK/Izin Operasional (opsional).
  4. **Detail Kebutuhan:** Nominal kebutuhan dalam Rupiah (> 0) dan deskripsi/alasan pengajuan (20–1000 karakter).
  5. **Anti Double-Submit:** Tombol submit dinonaktifkan selama request diproses.
- **Acceptance Criteria:**
  - **Given** pemohon mengisi NIK selain 16 digit angka, **When** submit ditekan, **Then** pengajuan ditolak dan muncul pesan error spesifik di field NIK.
  - **Given** kategori `LEMBAGA` dipilih, **When** form ditampilkan, **Then** field identitas lembaga muncul dan wajib diisi.
  - **Given** semua input valid, **When** submit berhasil, **Then** data tersimpan dengan status `MENUNGGU_BERKAS_FISIK` dan pemohon diarahkan ke halaman Bukti Pengajuan.

#### `FR-03`: Kode Tiket Unik & Kartu Bukti Pengajuan PDF (`P0`)
- **Aktor:** Sistem, Pemohon
- **Deskripsi:** Setelah submit, sistem menerbitkan Kode Tiket unik dan halaman Kartu Bukti Pengajuan yang bisa diunduh/dicetak sebagai **PDF (A4)**.
- **Aturan Bisnis:**
  1. **Format Kode Tiket:** `BZN-YYYY-XXXX` (contoh: `BZN-2026-0042`), di-generate secara atomik di PostgreSQL agar tidak bentrok saat ada submit bersamaan.
  2. **Snapshot Checklist:** Sistem menyalin daftar syarat berkas dari Master `checklist_items` saat submit ke `application_checklist_statuses`. Jika Admin mengubah syarat di kemudian hari, checklist pada tiket lama tidak ikut berubah.
  3. **Isi Bukti (Web & PDF):** Kop BAZNAS Sumut, Kode Tiket, tanggal daftar, ringkasan data pemohon (NIK di-masking tengah pada cetakan publik, misal `1271********0001`), dan **Checklist Berkas Fisik** (Surat Permohonan, FC KTP/KK, SKTM Kelurahan/Desa, Rekomendasi UPZ Kecamatan, RAB/Rincian Biaya, Buku Rekening, plus syarat khusus program).
- **Acceptance Criteria:**
  - **Given** dua pemohon submit di waktu yang sama, **When** transaksi selesai, **Then** keduanya mendapat Kode Tiket berbeda secara berurutan tanpa error.
  - **Given** pemohon di halaman Bukti Pengajuan, **When** klik **"Unduh Bukti PDF"**, **Then** terunduh file PDF A4 rapi berisi data pengajuan dan kotak centang checklist berkas fisik sesuai program.

#### `FR-04`: Cek Status Pengajuan dengan Privacy Gate (`P0`)
- **Aktor:** Pemohon (Publik)
- **Deskripsi:** Halaman pelacakan status tanpa login menggunakan **Kode Tiket + 4 digit terakhir NIK**.
- **Aturan Bisnis:**
  1. Jika Kode Tiket dan 4 digit terakhir NIK cocok, tampilkan hanya: Kode Tiket, Nama Pemohon/Lembaga, Program, Tanggal Daftar, Status Terkini, Timeline Riwayat Status (catatan publik), dan ringkasan kelengkapan berkas (misal `4/6 berkas wajib lengkap`).
  2. **Jangan pernah** mengembalikan NIK penuh, No. WA, alamat lengkap, atau catatan internal staf ke halaman publik.
  3. Jika tidak cocok, tampilkan pesan error generik dan terapkan *rate limiting* untuk mencegah tebak-tebakan kode.
- **Acceptance Criteria:**
  - **Given** Kode Tiket benar tapi 4 digit terakhir NIK salah, **When** klik "Cek Status", **Then** data tidak ditampilkan dan muncul pesan *"Data pengajuan tidak ditemukan."*
  - **Given** kombinasi Kode Tiket dan 4 digit terakhir NIK cocok, **When** klik "Cek Status", **Then** tampil timeline 5 tahap SOP BAZNAS beserta status aktif dan riwayat waktunya.

---

### 4.2 Dashboard Staf (Admin & Verifikator)

#### `FR-05`: Login Staf & Role-Based Access (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Autentikasi email/password via Supabase Auth untuk mengakses rute `/staff/*`.
- **Aturan Bisnis:**
  - `VERIFIKATOR`: Lihat data, verifikasi checklist fisik, ubah status hingga `SURVEI_LAPANGAN`, export laporan.
  - `ADMIN`: Seluruh hak `VERIFIKATOR` + setujui/tolak pengajuan (`DISETUJUI`/`DITOLAK`), ubah ke `DICAIRKAN`, kelola Master Program & Checklist.
- **Acceptance Criteria:**
  - **Given** user belum login mengakses `/staff/dashboard`, **When** halaman dimuat, **Then** redirect otomatis ke `/staff/login`.

#### `FR-06`: Ringkasan Statistik Dashboard (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Menampilkan kartu statistik real-time: Total Pengajuan, Menunggu Berkas Fisik, Proses Verifikasi & Survei, Disetujui/Dicairkan, serta Total Nominal Penyaluran (Rp).
- **Acceptance Criteria:**
  - **Given** satu pengajuan bernominal Rp 2.500.000 berubah status menjadi `DISETUJUI`, **When** dashboard dimuat ulang, **Then** counter Disetujui bertambah 1 dan total nominal bertambah Rp 2.500.000.

#### `FR-07`: Pencarian, Filter & Tabel Pengajuan (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Tabel pengajuan dengan paginasi server-side (20 baris/halaman).
- **Aturan Bisnis:**
  - Pencarian berdasarkan Kode Tiket, Nama Pemohon/Lembaga, atau NIK.
  - Filter berdasarkan: Pilar Program, Kategori (`PERORANGAN`/`LEMBAGA`), Status, Rentang Tanggal, dan Kabupaten/Kota (`P1`).
- **Acceptance Criteria:**
  - **Given** staf memilih filter Program `Sumut Makmur` dan Status `MENUNGGU_BERKAS_FISIK`, **When** filter diterapkan, **Then** tabel hanya menampilkan baris yang cocok dengan kedua kriteria.

#### `FR-08`: Panel Verifikasi Berkas Fisik di Kantor (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Halaman detail pengajuan (`/staff/applications/[id]`) untuk memeriksa berkas fisik yang dibawa pemohon.
- **Aturan Bisnis:**
  1. Menampilkan data lengkap pemohon (NIK penuh, tombol pintas chat WhatsApp, alamat, deskripsi kebutuhan) dan daftar checklist berkas fisik.
  2. Staf bisa mencentang berkas satu per satu dan menyimpan progres sementara (`Simpan Progres`) jika berkas pemohon belum lengkap seluruhnya.
  3. **Guard Rule:** Status tidak bisa diubah ke `BERKAS_LENGKAP` selama masih ada item checklist wajib (`is_mandatory_snapshot = true`) yang belum dicentang.
- **Acceptance Criteria:**
  - **Given** baru 4 dari 6 berkas wajib yang dicentang, **When** staf klik **"Simpan Progres"**, **Then** 4 centangan tersimpan dan status tetap `MENUNGGU_BERKAS_FISIK`.
  - **Given** belum semua berkas wajib dicentang, **When** staf mencoba mengubah status ke `BERKAS_LENGKAP`, **Then** sistem menolak dan menampilkan peringatan berkas wajib yang masih kurang.

#### `FR-09`: Pembaruan Status, Catatan Survei & Audit Log (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Mengubah status sesuai State Machine (Bagian 6.2) dan mencatat riwayat perubahan.
- **Aturan Bisnis:**
  - Setiap perubahan status merekam `from_status`, `to_status`, `changed_by`, `created_at`, `internal_note` (catatan staf/hasil survei), dan `public_note` (opsional, tampil di halaman Cek Status pemohon).
  - Saat status `DISETUJUI`, Admin mengisi `approved_amount` (Nominal Disetujui).
- **Acceptance Criteria:**
  - **Given** staf mengubah status ke `SURVEI_LAPANGAN` dengan catatan, **When** disimpan, **Then** status utama berubah, 1 baris log baru tercatat di `application_status_logs`, dan halaman Cek Status publik ikut terupdate.

#### `FR-10`: Pengelolaan Master Program & Checklist (`P0`)
- **Aktor:** Admin/Pimpinan
- **Deskripsi:** Halaman `/staff/settings/programs` untuk menambah, mengubah, mengurutkan, atau menonaktifkan item syarat berkas per program dan per kategori (`ALL`, `PERORANGAN`, `LEMBAGA`).
- **Acceptance Criteria:**
  - **Given** Admin menambah syarat baru *"Surat Keterangan DTKS"* pada `Sumut Peduli`, **When** pemohon baru mengajukan `Sumut Peduli`, **Then** syarat baru tersebut langsung muncul di form dan Kartu Bukti PDF pemohon baru.

#### `FR-11`: Export Laporan ke Excel (`.xlsx`) (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Mengunduh data pengajuan sesuai filter aktif ke file `.xlsx` siap olah untuk rekap bulanan/triwulanan.
- **Aturan Bisnis:**
  - Kolom nominal berformat angka (*numeric*) agar bisa langsung di-`SUM`.
  - **Anti Formula Injection:** Teks yang diawali `=`, `+`, `-`, `@` di-escape dengan prefix `'` agar aman saat dibuka di Excel.
- **Acceptance Criteria:**
  - **Given** staf memfilter data bulan berjalan lalu klik **"Export Excel"**, **When** file `.xlsx` dibuka, **Then** seluruh baris sesuai filter dan kolom nominal dapat dijumlahkan dengan rumus `SUM`.

#### `FR-12`: Export Laporan ke PDF Siap Tanda Tangan (`P0`)
- **Aktor:** Staf Verifikator, Admin/Pimpinan
- **Deskripsi:** Mengunduh laporan formal A4 (Landscape) berisi Kop BAZNAS Sumut, info filter/periode, tabel data, baris total nominal, dan blok tanda tangan pimpinan.
- **Acceptance Criteria:**
  - **Given** staf klik **"Export PDF"**, **When** PDF dihasilkan, **Then** dokumen rapi tercetak per halaman tanpa tabel terpotong dan memuat blok tanda tangan di halaman akhir.

---

## 5. Non-Functional Requirements

- **Keamanan & Privasi Data (NIK / PII):**
  - Peran `anon` di Supabase **dilarang** melakukan `SELECT` ke tabel `applications`.
  - Cek status publik (`FR-04`) wajib melalui PostgreSQL `SECURITY DEFINER` RPC atau Server Action yang memverifikasi `ticket_code` + 4 digit terakhir NIK dan hanya mengembalikan kolom non-sensitif.
  - Seluruh input form divalidasi ulang di server (`zod`), bukan hanya di browser.
  - Terapkan *rate limiting* pada endpoint submit (maks. 5/10 menit/IP) dan cek status (maks. 10/menit/IP).
- **Performa:**
  - Portal publik: LCP < 2.5 detik di jaringan 4G seluler.
  - Pencarian/filter dashboard staf < 500 ms dengan indeks pada `ticket_code`, `nik`, `status`, `program_id`, dan `created_at`.
  - Export 1.000+ baris selesai < 5 detik tanpa *timeout* di Vercel.
- **Integritas Data:**
  - Submit pengajuan (generate tiket + insert data + snapshot checklist + log awal) berjalan dalam **1 transaksi atomik** di PostgreSQL.
  - Log perubahan status bersifat *append-only* (tidak bisa dihapus staf).
- **Responsivitas & Aksesibilitas:**
  - Portal publik wajib **mobile-first** (nyaman di layar 360px tanpa scroll horizontal, tombol minimal `44x44px`).
  - Dashboard staf dioptimalkan untuk layar desktop (`≥ 1024px`).

---

## 6. High-Level Data Model & Status State Machine

### 6.1 Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    programs ||--o{ checklist_items : "memiliki syarat"
    programs ||--o{ applications : "tujuan pengajuan"
    applications ||--o{ application_checklist_statuses : "snapshot syarat"
    checklist_items ||--o{ application_checklist_statuses : "referensi asal"
    applications ||--o{ application_status_logs : "riwayat status"
    staff_profiles ||--o{ application_status_logs : "diubah oleh"
    staff_profiles ||--o{ application_checklist_statuses : "diverifikasi oleh"

    programs {
        uuid id PK
        string code UK
        string name
        string pillar_slug
        text description
        jsonb sub_programs
        boolean is_active
        int sort_order
    }

    checklist_items {
        uuid id PK
        uuid program_id FK
        string title
        text description
        string applicant_type
        boolean is_mandatory
        boolean is_active
        int sort_order
    }

    applications {
        uuid id PK
        string ticket_code UK
        uuid program_id FK
        string sub_program
        string applicant_type
        string full_name
        string nik
        string whatsapp_number
        string regency_city
        string district
        string village
        text address_detail
        string institution_name
        string institution_type
        string applicant_position
        bigint requested_amount
        bigint approved_amount
        text need_description
        string status
        timestamp created_at
        timestamp updated_at
    }

    application_checklist_statuses {
        uuid id PK
        uuid application_id FK
        uuid checklist_item_id FK
        string item_title_snapshot
        boolean is_mandatory_snapshot
        boolean is_checked
        uuid checked_by FK
        timestamp checked_at
    }

    application_status_logs {
        uuid id PK
        uuid application_id FK
        string from_status
        string to_status
        text internal_note
        text public_note
        uuid changed_by FK
        timestamp created_at
    }

    staff_profiles {
        uuid id PK
        string full_name
        string email
        string role
        boolean is_active
        timestamp created_at
    }
```

### 6.2 Status State Machine (SOP BAZNAS)

```mermaid
stateDiagram-v2
    [*] --> MENUNGGU_BERKAS_FISIK : Submit form online
    MENUNGGU_BERKAS_FISIK --> BERKAS_LENGKAP : Semua berkas wajib dicentang
    MENUNGGU_BERKAS_FISIK --> DITOLAK : Tidak memenuhi syarat dasar (Admin)
    BERKAS_LENGKAP --> SURVEI_LAPANGAN : Jadwal / input survei
    BERKAS_LENGKAP --> DISETUJUI : Disetujui tanpa survei (Admin - khusus)
    BERKAS_LENGKAP --> DITOLAK : Ditolak saat verifikasi (Admin)
    SURVEI_LAPANGAN --> DISETUJUI : Layak berdasarkan survei (Admin)
    SURVEI_LAPANGAN --> DITOLAK : Tidak layak berdasarkan survei (Admin)
    DISETUJUI --> DICAIRKAN : Bantuan disalurkan (Admin)
    DICAIRKAN --> [*]
    DITOLAK --> [*]
```

#### Aturan Transisi Status

| Dari | Ke | Role Diizinkan | Syarat Wajib (Guard) |
| :--- | :--- | :--- | :--- |
| *(Awal)* | `MENUNGGU_BERKAS_FISIK` | Publik (via RPC) | Validasi Zod lolos; generate `ticket_code`; snapshot checklist dibuat. |
| `MENUNGGU_BERKAS_FISIK` | `BERKAS_LENGKAP` | `VERIFIKATOR`, `ADMIN` | Semua item dengan `is_mandatory_snapshot = true` sudah `is_checked = true`. |
| `BERKAS_LENGKAP` | `SURVEI_LAPANGAN` | `VERIFIKATOR`, `ADMIN` | Opsional catatan jadwal/petugas survei. |
| `BERKAS_LENGKAP` | `DISETUJUI` | `ADMIN` | Wajib isi `approved_amount` dan `internal_note`. |
| `SURVEI_LAPANGAN` | `DISETUJUI` | `ADMIN` | Wajib isi `approved_amount` dan catatan hasil survei (`internal_note`). |
| `MENUNGGU_BERKAS_FISIK` / `BERKAS_LENGKAP` / `SURVEI_LAPANGAN` | `DITOLAK` | `ADMIN` | Wajib isi alasan penolakan di `internal_note` dan `public_note`. |
| `DISETUJUI` | `DICAIRKAN` | `ADMIN` | Catat tanggal/referensi pencairan di `internal_note`. |

---

## 7. Out of Scope (Fase 1) & Future Roadmap

### Out of Scope (Fase 1)
1. **Upload Scan Dokumen oleh Pemohon:** Pemohon tidak mengunggah PDF/foto KTP/SKTM saat daftar online; berkas tetap dibawa fisik ke kantor.
2. **Notifikasi WhatsApp Otomatis:** Belum terhubung ke WA Gateway (staf memakai tombol pintas *chat WA manual* dari detail pengajuan).
3. **Integrasi Langsung SIMBA BAZNAS:** Belum ada sinkronisasi API ke SIMBA; disediakan Export Excel terstruktur sebagai jembatan rekapitulasi.
4. **Login Akun Pemohon:** Pemohon cukup melacak status dengan Kode Tiket + 4 digit terakhir NIK.

### Future Roadmap
- **Fase 2:** Integrasi WA Gateway untuk notifikasi status otomatis, Scan QR Code di Kartu Bukti untuk mempercepat pencarian tiket di loket, dan modul Survei Lapangan Mobile dengan foto geotagging.
- **Fase 3:** Peta sebaran mustahik per Kabupaten/Kota di Sumut, deteksi duplikasi penerima bantuan lintas periode berdasarkan NIK, dan penyesuaian format ekspor impor SIMBA.
