-- ============================================================================
-- Seed Data: 5 Pilar Program BAZNAS Provinsi Sumatera Utara & Checklist Berkas
-- Idempotent: aman dijalankan berulang kali di Supabase SQL Editor
-- ============================================================================

-- 1. Seed 5 Pilar Program
INSERT INTO public.programs (code, name, pillar_slug, description, sub_programs, is_active, sort_order)
VALUES
  (
    'CERDAS',
    'Sumut Cerdas',
    'sumut-cerdas',
    'Program bantuan pendidikan bagi siswa, mahasiswa kurang mampu, serta dukungan sarana prasarana lembaga pendidikan di Sumatera Utara.',
    '["Beasiswa Siswa (SD/SMP/SMA)", "Beasiswa Mahasiswa", "Perlengkapan Sekolah", "Tunggakan SPP / UKT", "Bantuan Lembaga Pendidikan"]'::jsonb,
    true,
    1
  ),
  (
    'SEHAT',
    'Sumut Sehat',
    'sumut-sehat',
    'Program bantuan layanan kesehatan, biaya pengobatan di luar tanggungan BPJS, alat bantu kesehatan, dan layanan Rumah Sehat BAZNAS (RSB).',
    '["Bantuan Biaya Berobat", "Alat Bantu Kesehatan (Kursi Roda/Alat Dengar/dll)", "Layanan Rumah Sehat BAZNAS (RSB)"]'::jsonb,
    true,
    2
  ),
  (
    'MAKMUR',
    'Sumut Makmur',
    'sumut-makmur',
    'Program pemberdayaan ekonomi produktif untuk UMKM mikro, pedagang kecil, dan kelompok usaha binaan BAZNAS Sumatera Utara.',
    '["Bantuan Modal Usaha Mikro", "Z-Mart", "Z-Auto", "Z-Agro", "Z-Chicken", "Z-Coffee", "Balai Ternak"]'::jsonb,
    true,
    3
  ),
  (
    'PEDULI',
    'Sumut Peduli',
    'sumut-peduli',
    'Program bantuan sosial kemanusiaan, tanggap darurat bencana, santunan fakir miskin/difabel, serta bedah rumah tidak layak huni (RTLH).',
    '["Bantuan Tanggap Bencana", "Santunan Fakir Miskin / Lansia / Difabel", "Bedah Rumah (RTLH)"]'::jsonb,
    true,
    4
  ),
  (
    'TAQWA',
    'Sumut Taqwa',
    'sumut-taqwa',
    'Program dakwah, advokasi, dukungan bagi guru ngaji, imam/muazin/marbot masjid, pembinaan mualaf, dan kegiatan keagamaan.',
    '["Insentif / Bantuan Guru Ngaji", "Bantuan Imam / Muazin / Marbot", "Pembinaan & Santunan Mualaf", "Dukungan Kegiatan Dakwah"]'::jsonb,
    true,
    5
  )
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  pillar_slug = EXCLUDED.pillar_slug,
  description = EXCLUDED.description,
  sub_programs = EXCLUDED.sub_programs,
  sort_order = EXCLUDED.sort_order;

-- 2. Seed Checklist Umum (Berlaku untuk seluruh 5 program)
DO $$
DECLARE
  v_prog RECORD;
BEGIN
  FOR v_prog IN SELECT id, code FROM public.programs LOOP
    -- Item Umum 1: Surat Permohonan
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Surat Permohonan Bantuan', 'Ditujukan kepada Ketua BAZNAS Provinsi Sumatera Utara dengan tanda tangan pemohon/pimpinan lembaga.', 'ALL', true, true, 1
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Surat Permohonan Bantuan'
    );

    -- Item Umum 2: FC KTP & KK
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Fotokopi KTP & Kartu Keluarga (KK)', 'KTP dan KK pemohon atau penanggung jawab lembaga yang masih berlaku.', 'ALL', true, true, 2
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Fotokopi KTP & Kartu Keluarga (KK)'
    );

    -- Item Umum 3: SKTM
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Surat Keterangan Tidak Mampu (SKTM)', 'Diterbitkan resmi oleh Kantor Kelurahan atau Kepala Desa domisili.', 'PERORANGAN', true, true, 3
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Surat Keterangan Tidak Mampu (SKTM)'
    );

    -- Item Umum 4: Rekomendasi UPZ
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Surat Rekomendasi UPZ Kecamatan / BAZNAS Kab/Kota', 'Surat pengantar atau rekomendasi dari UPZ setempat bila tersedia.', 'ALL', false, true, 4
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Surat Rekomendasi UPZ Kecamatan / BAZNAS Kab/Kota'
    );

    -- Item Umum 5: RAB / Rincian Biaya
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Rencana Anggaran Biaya (RAB) / Rincian Kebutuhan', 'Rincian estimasi biaya atau kebutuhan bantuan yang diajukan.', 'ALL', true, true, 5
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Rencana Anggaran Biaya (RAB) / Rincian Kebutuhan'
    );

    -- Item Umum 6: FC Buku Rekening
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Fotokopi Buku Rekening Bank Aktif', 'Halaman depan buku rekening atas nama pemohon atau rekening resmi lembaga.', 'ALL', true, true, 6
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Fotokopi Buku Rekening Bank Aktif'
    );

    -- Item Umum Khusus Lembaga: Legalitas Lembaga
    INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
    SELECT v_prog.id, 'Fotokopi Akta Pendirian / SK Izin Operasional Lembaga', 'Dokumen legalitas yayasan, sekolah, masjid, atau surat keterangan kelompok usaha.', 'LEMBAGA', true, true, 7
    WHERE NOT EXISTS (
      SELECT 1 FROM public.checklist_items WHERE program_id = v_prog.id AND title = 'Fotokopi Akta Pendirian / SK Izin Operasional Lembaga'
    );
  END LOOP;
END $$;

-- 3. Seed Checklist Khusus Per Program
-- CERDAS
INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Surat Keterangan Aktif Sekolah / Kuliah', 'Surat keterangan aktif belajar dari sekolah atau perguruan tinggi.', 'PERORANGAN', true, true, 10
FROM public.programs p
WHERE p.code = 'CERDAS'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Surat Keterangan Aktif Sekolah / Kuliah');

INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Surat Tagihan / Rincian Tunggakan SPP / UKT', 'Bukti resmi tagihan biaya pendidikan dari bagian keuangan sekolah/kampus (jika pengajuan tunggakan).', 'PERORANGAN', false, true, 11
FROM public.programs p
WHERE p.code = 'CERDAS'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Surat Tagihan / Rincian Tunggakan SPP / UKT');

-- SEHAT
INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Surat Keterangan Medis / Resume Diagnosa Dokter', 'Surat rujukan, diagnosa medis, atau rincian tagihan rumah sakit/klinik.', 'PERORANGAN', true, true, 10
FROM public.programs p
WHERE p.code = 'SEHAT'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Surat Keterangan Medis / Resume Diagnosa Dokter');

-- MAKMUR
INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Foto Kondisi Tempat Usaha / Lapak Berjualan', 'Foto cetak kondisi tempat usaha atau kegiatan ekonomi yang sedang berjalan.', 'ALL', true, true, 10
FROM public.programs p
WHERE p.code = 'MAKMUR'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Foto Kondisi Tempat Usaha / Lapak Berjualan');

-- PEDULI
INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Foto Kondisi Rumah / Dampak Bencana', 'Foto cetak kondisi rumah (tampak depan, dalam, atap/lantai) atau dokumentasi kondisi darurat.', 'ALL', true, true, 10
FROM public.programs p
WHERE p.code = 'PEDULI'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Foto Kondisi Rumah / Dampak Bencana');

-- TAQWA
INSERT INTO public.checklist_items (program_id, title, description, applicant_type, is_mandatory, is_active, sort_order)
SELECT p.id, 'Surat Keterangan Mengajar / Pengurus Masjid / Sertifikat Mualaf', 'Surat keterangan aktif dari BKM Masjid, pimpinan TPA/TPQ, atau KUA setempat.', 'ALL', true, true, 10
FROM public.programs p
WHERE p.code = 'TAQWA'
  AND NOT EXISTS (SELECT 1 FROM public.checklist_items c WHERE c.program_id = p.id AND c.title = 'Surat Keterangan Mengajar / Pengurus Masjid / Sertifikat Mualaf');
