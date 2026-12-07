import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MessageCircle,
  Search,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { getActiveProgramsWithChecklists } from "@/lib/queries/public";
import { getAdminWaLink } from "@/lib/constants/contact-config";
import { ProgramsShowcase } from "@/components/public/ProgramsShowcase";

export const revalidate = 60;

export default async function PublicHomePage() {
  const programs = await getActiveProgramsWithChecklists();

  return (
    <div>
      {/* 1. Split Editorial Hero with Clean Flat Layered Green Wave */}
      <section className="relative overflow-hidden bg-[#F7F9F5]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-14 sm:pb-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <span className="inline-flex items-center rounded-full bg-[#EAF2E3] px-3.5 py-1 text-xs font-bold text-[#0A4627]">
                SiMustahik — Di Bawah Naungan BAZNAS Prov. Sumatera Utara
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.15]">
                Ajukan bantuan dengan{" "}
                <span className="text-[#65A30D]">berkas yang pasti lengkap</span>
              </h1>

              <p className="max-w-xl text-sm text-slate-600 sm:text-base leading-relaxed">
                Isi formulir permohonan dari rumah tanpa perlu unggah scan
                dokumen berat. Dapatkan <strong>Kode Tiket</strong> dan{" "}
                <strong>Kartu Bukti PDF</strong> berisi daftar berkas fisik
                sebelum berangkat ke kantor BAZNAS Sumut.
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <Link
                  href="/ajukan"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#65A30D] px-7 text-sm font-bold text-white hover:bg-[#4D7C0F] transition-colors"
                >
                  Ajukan Bantuan Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cek-status"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#D4DDD0] bg-white px-6 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <Search className="h-4 w-4 text-[#0A4627]" />
                  Cek Status Pengajuan
                </Link>
              </div>
            </div>

            {/* Right: Real Tangible Product Preview (Kartu Bukti & Checklist) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#DCE5D5] bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Contoh Kartu Bukti Pengajuan
                    </p>
                    <p className="font-mono text-lg font-bold text-[#0A4627] tabular-nums">
                      BZN-2026-0042
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EAF2E3] px-3 py-1 text-[11px] font-bold text-[#0A4627]">
                    Siap Cetak PDF
                  </span>
                </div>

                <div className="rounded-2xl bg-[#0A4627] p-4 text-white space-y-1">
                  <p className="text-[11px] text-emerald-200">Program Dipilih</p>
                  <p className="text-base font-bold">Sumut Cerdas — Beasiswa</p>
                  <p className="text-xs text-emerald-100/80">
                    Pemohon Perorangan • Kota Medan
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-slate-700">
                    Checklist Berkas Fisik Dibawa ke Kantor:
                  </p>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#65A30D] shrink-0" />
                      <span>Surat Permohonan & FC KTP / KK</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#65A30D] shrink-0" />
                      <span>SKTM Kelurahan / Desa Domisili</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#65A30D] shrink-0" />
                      <span>Surat Aktif Sekolah / Kuliah & RAB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Trust Pills Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#E2E8DF] bg-white px-5 py-3.5 text-xs font-semibold text-slate-700 sm:justify-between">
            <span className="inline-flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[#65A30D]" />
              5 Pilar Program Bantuan
            </span>
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#65A30D]" />
              Kartu Bukti PDF Otomatis
            </span>
            <span className="inline-flex items-center gap-2">
              <UploadCloud className="h-4 w-4 text-[#65A30D]" />
              Tanpa Upload Scan Berat
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#65A30D]" />
              Privasi NIK Terjaga
            </span>
          </div>
        </div>

        {/* Clean Flat Layered Green Wave */}
        <div className="pointer-events-none w-full leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-14 sm:h-24"
            preserveAspectRatio="none"
          >
            <path
              d="M0 56C240 16 480 96 720 64C960 32 1200 12 1440 48V120H0V56Z"
              fill="#DCE9D1"
            />
            <path
              d="M0 84C300 44 600 110 920 76C1160 50 1320 64 1440 82V120H0V84Z"
              fill="#EAF2E3"
            />
            <path
              d="M0 104C360 88 720 116 1080 98C1260 90 1380 96 1440 104V120H0V104Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* 2. Asymmetric Editorial Advantages (No Boxy 4-Card Grid Slop) */}
      <section className="bg-white pt-10">
        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
                Manfaat Layanan
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl leading-snug">
                Dirancang agar mustahik tidak{" "}
                <span className="text-[#65A30D]">bolak-balik</span> ke kantor
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sistem ini menyatukan pendaftaran online dengan verifikasi
                berkas fisik di loket BAZNAS Sumatera Utara, sehingga pemohon
                maupun petugas bekerja lebih cepat dan rapi.
              </p>
              <div className="pt-2">
                <Link
                  href="/cara-pengajuan"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A4627] hover:underline"
                >
                  Pelajari alur pengajuan selengkapnya
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2E8DF] border-y border-[#E2E8DF]">
              {[
                {
                  num: "01",
                  title: "Tanpa Upload Scan Berat",
                  desc: "Cukup isi formulir data diri dan kebutuhan dari HP. Berkas fisik tetap dibawa langsung saat berkunjung ke kantor.",
                },
                {
                  num: "02",
                  title: "Checklist Pasti Sesuai Program",
                  desc: "Daftar dokumen fisik yang dicetak di Kartu Bukti otomatis menyesuaikan program dan kategori (Perorangan atau Lembaga).",
                },
                {
                  num: "03",
                  title: "Tanpa Ketik Ulang di Loket",
                  desc: "Petugas langsung memanggil Kode Tiket Anda dan mencentang berkas yang diserahkan, memangkas waktu antrean loket.",
                },
                {
                  num: "04",
                  title: "Pantau Progres Mandiri & Aman",
                  desc: "Cek status berkas, jadwal survei, hingga pencairan kapan saja memakai Kode Tiket dan 4 digit terakhir NIK.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="py-4 flex items-start gap-4 sm:gap-6"
                >
                  <span className="font-mono text-sm font-bold text-[#65A30D] pt-0.5">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave transition from White -> Solid Leaf-Green (#78B82A) */}
        <div className="pointer-events-none w-full leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-10 sm:h-16"
            preserveAspectRatio="none"
          >
            <path
              d="M0 40C320 84 680 4 1040 48C1220 68 1340 52 1440 30V90H0V40Z"
              fill="#A3D154"
            />
            <path
              d="M0 58C360 18 760 88 1120 46C1280 28 1370 40 1440 54V90H0V58Z"
              fill="#78B82A"
            />
          </svg>
        </div>
      </section>

      {/* 3. Solid Leaf-Green 3-Step Band */}
      <section id="cara-kerja" className="bg-[#78B82A] pt-8 text-slate-950">
        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <h2 className="text-2xl font-extrabold sm:text-3xl text-slate-950">
                Ajukan bantuan dalam 3 langkah sederhana
              </h2>

              <div className="space-y-4">
                {[
                  {
                    step: "1",
                    title: "Isi Formulir Online",
                    desc: "Pilih program bantuan, lengkapi NIK 16 digit, No. WhatsApp aktif, dan alamat domisili Sumatera Utara.",
                  },
                  {
                    step: "2",
                    title: "Unduh Kartu Bukti PDF",
                    desc: "Simpan atau cetak Kartu Bukti Pengajuan berisi Kode Tiket dan checklist berkas fisik yang wajib dibawa.",
                  },
                  {
                    step: "3",
                    title: "Serahkan Berkas & Pantau Status",
                    desc: "Bawa berkas ke loket BAZNAS Sumut, lalu pantau progres verifikasi hingga pencairan di menu Cek Status.",
                  },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0A4627] text-xs font-bold text-white mt-0.5">
                      {s.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">
                        {s.title}
                      </h3>
                      <p className="text-xs text-slate-900/85 leading-relaxed mt-0.5">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  href="/cara-pengajuan"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0A4627] px-6 text-xs font-bold text-white hover:bg-[#08381F] transition-colors"
                >
                  Lihat Panduan Lengkap & FAQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right: Clean Mobile Tracking Preview */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-xs rounded-3xl border-4 border-[#0A4627] bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    Cek Status
                  </span>
                  <span className="rounded-full bg-[#EAF2E3] px-2.5 py-0.5 text-[10px] font-bold text-[#0A4627]">
                    SOP BAZNAS
                  </span>
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-[#0A4627]">
                    BZN-2026-0042
                  </p>
                  <p className="text-xs text-slate-500">Sumut Cerdas</p>
                </div>
                <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex items-center justify-between text-emerald-700 font-semibold">
                    <span>✓ Menunggu Berkas Fisik</span>
                  </div>
                  <div className="flex items-center justify-between text-[#0A4627] font-bold">
                    <span>● Berkas Lengkap</span>
                    <span className="text-[10px] bg-[#EAF2E3] px-2 py-0.5 rounded-full">
                      Aktif
                    </span>
                  </div>
                  <div className="text-slate-400">○ Survei Lapangan</div>
                  <div className="text-slate-400">○ Disetujui</div>
                  <div className="text-slate-400">○ Dicairkan</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave transition from Solid Leaf-Green -> Off-White (#F7F9F5) */}
        <div className="pointer-events-none w-full leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-10 sm:h-16"
            preserveAspectRatio="none"
          >
            <path
              d="M0 32C280 76 640 8 980 48C1180 70 1320 50 1440 28V90H0V32Z"
              fill="#DCE9D1"
            />
            <path
              d="M0 54C340 16 740 84 1100 48C1260 32 1360 44 1440 58V90H0V54Z"
              fill="#F7F9F5"
            />
          </svg>
        </div>
      </section>

      {/* 4. Interactive 5 Pilar Program Showcase (No Repetitive Card Grid) */}
      <section id="program" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
            Program Bantuan
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            5 Pilar Program BAZNAS Sumatera Utara
          </h2>
          <p className="text-sm text-slate-600">
            Pilih salah satu pilar di sebelah kiri untuk melihat cakupan
            sub-program dan daftar berkas fisik yang perlu disiapkan.
          </p>
        </div>

        <ProgramsShowcase programs={programs} />
      </section>

      {/* 5. Cakupan Wilayah & Informasi Layanan (Clean Institutional Spec Table, Not 3 Boxes) */}
      <section id="dampak" className="bg-white border-b border-[#E2E8DF]">
        <div className="pointer-events-none w-full leading-none bg-[#F7F9F5]" aria-hidden="true">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-10 sm:h-14"
            preserveAspectRatio="none"
          >
            <path
              d="M0 38C360 74 720 6 1080 44C1260 62 1360 46 1440 30V80H0V38Z"
              fill="#EAF2E3"
            />
            <path
              d="M0 54C320 22 720 78 1080 44C1260 28 1360 42 1440 56V80H0V54Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
                Informasi Layanan
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Melayani 33 Kabupaten/Kota di Sumatera Utara
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pengajuan online terbuka bagi mustahik perorangan maupun lembaga
                yang berdomisili di seluruh wilayah Provinsi Sumatera Utara.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2E8DF] border-y border-[#E2E8DF] text-sm">
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-500">Wilayah Layanan</span>
                <span className="sm:col-span-2 font-semibold text-slate-900">
                  25 Kabupaten dan 8 Kota se-Provinsi Sumatera Utara
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-500">Kategori Pemohon</span>
                <span className="sm:col-span-2 text-slate-800">
                  Perorangan (individu/keluarga) & Lembaga (yayasan, sekolah, masjid, kelompok usaha)
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-500">Loket Berkas Fisik</span>
                <span className="sm:col-span-2 text-slate-800">
                  Kantor BAZNAS Prov. Sumatera Utara, Kota Medan (Senin – Jumat, 08.30 – 16.00 WIB)
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-500">Konsultasi Berkas</span>
                <span className="sm:col-span-2 text-slate-800">
                  Hubungi Admin SiMustahik melalui tombol WhatsApp sebelum berangkat ke kantor
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Clean Bottom CTA Band */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl bg-[#EAF2E3] border border-[#D4E2C9] p-6 sm:p-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Siap mengajukan bantuan hari ini?
            </h2>
            <p className="text-sm text-slate-700">
              Isi formulir kurang dari 5 menit dan langsung cetak Kartu Bukti
              Pengajuan beserta checklist berkas fisik Anda.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row shrink-0">
            <a
              href={getAdminWaLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#0A4627] bg-white px-6 text-sm font-bold text-[#0A4627] hover:bg-slate-50 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#65A30D]" />
              Tanya Berkas (WA Admin)
            </a>
            <Link
              href="/ajukan"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0A4627] px-7 text-sm font-bold text-white hover:bg-[#08381F] transition-colors"
            >
              Mulai Pengajuan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
