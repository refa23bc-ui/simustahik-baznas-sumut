import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  HelpCircle,
  MessageCircle,
  Search,
  User,
} from "lucide-react";
import { getAdminWaLink } from "@/lib/constants/contact-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  {
    num: "01",
    title: "Pilih Program & Isi Formulir Online",
    desc: "Buka menu Ajukan Bantuan, pilih kategori (Perorangan atau Lembaga/Kelompok), pilih 1 dari 5 Pilar Program BAZNAS Sumut, lalu isi identitas (NIK 16 digit, No. WhatsApp aktif, alamat domisili Sumatera Utara, dan nominal kebutuhan). Tidak perlu mengunggah scan dokumen.",
  },
  {
    num: "02",
    title: "Unduh Kartu Bukti Pengajuan (PDF)",
    desc: "Setelah formulir terkirim, sistem langsung menerbitkan Kode Tiket unik (contoh: BZN-2026-0042) dan Kartu Bukti Pengajuan berformat PDF A4 yang memuat Checklist Berkas Fisik khusus sesuai program yang Anda pilih.",
  },
  {
    num: "03",
    title: "Siapkan & Bawa Berkas Fisik ke Kantor",
    desc: "Cetak Kartu Bukti Pengajuan dan kumpulkan seluruh dokumen fisik yang tertera pada checklist (Surat Permohonan, FC KTP/KK, SKTM Kelurahan/Desa, RAB, FC Buku Rekening, dan syarat khusus program), lalu serahkan ke loket layanan BAZNAS Provinsi Sumatera Utara.",
  },
  {
    num: "04",
    title: "Verifikasi Berkas & Survei Lapangan",
    desc: "Petugas loket memanggil Kode Tiket Anda dan mencentang berkas fisik yang diserahkan. Jika berkas wajib sudah lengkap, pengajuan diproses ke tahap verifikasi administrasi dan survei lapangan oleh tim BAZNAS Sumut.",
  },
  {
    num: "05",
    title: "Keputusan & Penyaluran Bantuan",
    desc: "Hasil survei dievaluasi oleh pimpinan BAZNAS Sumut. Jika disetujui, bantuan akan dicairkan sesuai mekanisme program. Anda dapat memantau seluruh tahapan ini kapan saja melalui menu Cek Status.",
  },
];

const FAQS = [
  {
    q: "Apakah saya harus scan dan upload dokumen (KTP, KK, SKTM) di website?",
    a: "Tidak. Anda cukup mengisi data diri secara online. Dokumen fisik (fotokopi/asli) dibawa langsung ke kantor BAZNAS Sumut sesuai daftar checklist pada Kartu Bukti Pengajuan.",
  },
  {
    q: "Bagaimana jika saat datang ke kantor ternyata ada 1–2 berkas yang tertinggal?",
    a: "Petugas akan mencentang dan menyimpan progres berkas yang sudah Anda serahkan. Anda tidak perlu mengulang pengajuan dari awal—cukup melengkapi berkas yang kurang saja.",
  },
  {
    q: "Bagaimana cara mengecek status pengajuan saya?",
    a: "Buka halaman Cek Status, lalu masukkan Kode Tiket (misal BZN-2026-0042) dan 4 digit terakhir NIK yang Anda daftarkan.",
  },
  {
    q: "Bolehkah warga di luar Kota Medan mengajukan bantuan?",
    a: "Boleh, selama berdomisili di salah satu dari 33 Kabupaten/Kota di Provinsi Sumatera Utara.",
  },
];

export default function CaraPengajuanPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
      {/* Header */}
      <div className="space-y-3 max-w-3xl">
        <span className="inline-flex items-center rounded-full bg-[#EAF2E3] px-3.5 py-1 text-xs font-bold text-[#0A4627]">
          Panduan Pemohon / Mustahik
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-4xl">
          Cara Pengajuan Bantuan BAZNAS Prov. Sumatera Utara
        </h1>
        <p className="text-sm text-slate-600 sm:text-base leading-relaxed">
          Ikuti panduan langkah demi langkah di bawah ini agar proses verifikasi
          berkas Anda di kantor berjalan cepat dan tidak perlu bolak-balik.
        </p>
      </div>

      {/* 5 Langkah Lengkap */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#0A4627]" />
          Alur Pengajuan dari Awal Hingga Pencairan
        </h2>

        <div className="space-y-3">
          {STEPS.map((step) => (
            <Card key={step.num} className="border-[#DCE5D5]">
              <CardContent className="p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0A4627] font-mono text-sm font-bold text-white">
                  {step.num}
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Perbandingan Syarat Umum Perorangan vs Lembaga */}
      <section className="grid gap-5 md:grid-cols-2">
        <Card className="border-[#DCE5D5]">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF2E3] text-[#0A4627]">
                <User className="h-4 w-4" />
              </div>
              <CardTitle>Dokumen Umum Perorangan</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-700">
            {[
              "Kartu Bukti Pengajuan (Cetak dari sistem)",
              "Surat Permohonan Bantuan ditujukan ke Ketua BAZNAS Sumut",
              "Fotokopi KTP & Kartu Keluarga (KK)",
              "Surat Keterangan Tidak Mampu (SKTM) dari Kelurahan/Desa",
              "Rencana Anggaran Biaya (RAB) / Rincian Kebutuhan",
              "Fotokopi Buku Rekening Bank Aktif",
              "Syarat khusus program (misal: Surat Aktif Sekolah, Diagnosa Medis, Foto Usaha/Rumah)",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65A30D] mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-[#DCE5D5]">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF2E3] text-[#0A4627]">
                <Building2 className="h-4 w-4" />
              </div>
              <CardTitle>Dokumen Umum Lembaga / Kelompok</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-700">
            {[
              "Kartu Bukti Pengajuan (Cetak dari sistem)",
              "Surat Permohonan Resmi berstempel & ditandatangani pimpinan lembaga",
              "Fotokopi KTP & KK Ketua / Penanggung Jawab",
              "Fotokopi Akta Pendirian / SK Izin Operasional Lembaga",
              "Rencana Anggaran Biaya (RAB) / Proposal Rincian Kebutuhan",
              "Fotokopi Buku Rekening atas nama Lembaga",
              "Surat Rekomendasi UPZ Kecamatan / BAZNAS Kab/Kota (bila tersedia)",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65A30D] mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#0A4627]" />
          Pertanyaan yang Sering Diajukan (FAQ)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#DCE5D5] bg-white p-5 space-y-2"
            >
              <h3 className="text-sm font-bold text-slate-900">{faq.q}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="rounded-3xl bg-[#EAF2E3] border border-[#D4E2C9] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#0A4627]" />
            Sudah paham alurnya?
          </h2>
          <p className="text-xs sm:text-sm text-slate-700">
            Mulai isi formulir sekarang atau tanyakan kelengkapan berkas kepada
            Admin via WhatsApp.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row shrink-0">
          <a
            href={getAdminWaLink()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#0A4627] bg-white px-5 text-xs font-bold text-[#0A4627] hover:bg-slate-50"
          >
            <MessageCircle className="h-4 w-4 text-[#65A30D]" />
            Tanya Admin WA
          </a>
          <Link
            href="/cek-status"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#D4DDD0] bg-white px-5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Search className="h-4 w-4" />
            Cek Status
          </Link>
          <Link
            href="/ajukan"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0A4627] px-6 text-xs font-bold text-white hover:bg-[#08381F]"
          >
            Ajukan Bantuan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
