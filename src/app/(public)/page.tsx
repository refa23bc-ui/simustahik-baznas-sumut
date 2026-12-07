import Link from "next/link";
import { ArrowRight, MessageCircle, Search } from "lucide-react";
import { getActiveProgramsWithChecklists } from "@/lib/queries/public";
import { getAdminWaLink } from "@/lib/constants/contact-config";
import { ProgramsShowcase } from "@/components/public/ProgramsShowcase";
import { QuickStatusBox } from "@/components/public/QuickStatusBox";

export const revalidate = 60;

export default async function PublicHomePage() {
  const programs = await getActiveProgramsWithChecklists();

  return (
    <div>
      {/* 1. Editorial Public Service Hero + Quick Ticket Lookup */}
      <section className="relative overflow-hidden bg-[#F7F9F5]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-14 sm:pb-14">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0A4627]">
                Layanan Pengajuan Bantuan Mustahik — BAZNAS Prov. Sumatera Utara
              </p>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.15]">
                Pengajuan Bantuan Lebih Mudah, Berkas Fisik Pasti Lengkap
              </h1>

              <p className="max-w-xl text-base text-slate-700 leading-relaxed">
                Isi data permohonan dari rumah untuk mendapatkan Kode Tiket dan
                Kartu Bukti PDF berisi daftar berkas yang harus dibawa ke
                kantor BAZNAS Sumatera Utara.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link
                  href="/ajukan"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0A4627] px-7 text-sm sm:text-base font-bold text-white hover:bg-[#08381F] transition-colors"
                >
                  Ajukan Bantuan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cek-status"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#CBD5C6] bg-white px-6 text-sm sm:text-base font-bold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <Search className="h-4 w-4 text-[#0A4627]" />
                  Cek Status Pengajuan
                </Link>
              </div>
            </div>

            {/* Right: Direct Quick Ticket Status Box */}
            <div className="lg:col-span-5">
              <QuickStatusBox />
            </div>
          </div>
        </div>

        {/* Clean Flat Layered Green Wave */}
        <div className="pointer-events-none w-full leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-12 sm:h-20"
            preserveAspectRatio="none"
          >
            <path
              d="M0 46C240 12 480 82 720 54C960 26 1200 10 1440 42V100H0V46Z"
              fill="#DCE9D1"
            />
            <path
              d="M0 70C300 36 600 92 920 64C1160 42 1320 54 1440 70V100H0V70Z"
              fill="#EAF2E3"
            />
            <path
              d="M0 86C360 72 720 96 1080 82C1260 76 1380 80 1440 86V100H0V86Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </section>

      {/* 2. Combined Concise Process & Benefits (No Redundant Sections) */}
      <section id="cara-kerja" className="bg-white pt-10">
        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
                Alur Pengajuan
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl leading-snug">
                3 Langkah Mengajukan Bantuan di SiMustahik
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Pemohon tidak perlu mengunggah pindaian dokumen berat dan tidak
                perlu mengantre hanya untuk menanyakan syarat berkas.
              </p>
              <div className="pt-2">
                <Link
                  href="/cara-pengajuan"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A4627] hover:underline"
                >
                  Baca panduan lengkap & FAQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2E8DF] border-y border-[#E2E8DF]">
              {[
                {
                  num: "01",
                  title: "Isi Formulir Data Diri & Kebutuhan",
                  desc: "Pilih program bantuan dan kategori (Perorangan atau Lembaga), lalu isi NIK 16 digit, No. WhatsApp aktif, serta alamat domisili Sumatera Utara.",
                },
                {
                  num: "02",
                  title: "Unduh Kartu Bukti PDF & Siapkan Berkas Fisik",
                  desc: "Sistem langsung menerbitkan Kode Tiket dan checklist berkas fisik sesuai program Anda agar tidak ada dokumen yang tertinggal saat ke kantor.",
                },
                {
                  num: "03",
                  title: "Serahkan Berkas di Loket & Pantau Progres",
                  desc: "Petugas memanggil Kode Tiket tanpa mengetik ulang data Anda. Progres verifikasi, survei lapangan, hingga pencairan dapat dipantau dengan Kode Tiket + 4 digit NIK.",
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="py-5 flex items-start gap-4 sm:gap-6"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0A4627] font-mono text-xs font-bold text-white">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave transition from White -> Off-White (#F7F9F5) */}
        <div className="pointer-events-none w-full leading-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-10 sm:h-14"
            preserveAspectRatio="none"
          >
            <path
              d="M0 32C320 72 680 8 1040 44C1240 64 1340 48 1440 28V80H0V32Z"
              fill="#EAF2E3"
            />
            <path
              d="M0 50C360 18 760 76 1120 44C1280 28 1370 40 1440 54V80H0V50Z"
              fill="#F7F9F5"
            />
          </svg>
        </div>
      </section>

      {/* 3. Interactive 5 Pilar Program Showcase */}
      <section
        id="program"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-8"
      >
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
            Program Bantuan
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            5 Pilar Program BAZNAS Sumatera Utara
          </h2>
          <p className="text-sm sm:text-base text-slate-700">
            Pilih salah satu pilar di bawah ini untuk melihat cakupan
            sub-program dan daftar berkas fisik yang perlu disiapkan.
          </p>
        </div>

        <ProgramsShowcase programs={programs} />
      </section>

      {/* 4. Cakupan Wilayah & Informasi Layanan */}
      <section id="dampak" className="bg-white border-b border-[#E2E8DF]">
        <div
          className="pointer-events-none w-full leading-none bg-[#F7F9F5]"
          aria-hidden="true"
        >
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

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#65A30D]">
                Informasi Layanan
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Melayani 33 Kabupaten/Kota di Sumatera Utara
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                Pengajuan online terbuka bagi mustahik perorangan maupun lembaga
                yang berdomisili di seluruh wilayah Provinsi Sumatera Utara.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E2E8DF] border-y border-[#E2E8DF] text-sm">
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-600">
                  Wilayah Layanan
                </span>
                <span className="sm:col-span-2 font-semibold text-slate-900">
                  25 Kabupaten dan 8 Kota se-Provinsi Sumatera Utara
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-600">
                  Kategori Pemohon
                </span>
                <span className="sm:col-span-2 text-slate-800">
                  Perorangan (individu/keluarga) & Lembaga (yayasan, sekolah,
                  masjid, kelompok usaha)
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-600">
                  Loket Berkas Fisik
                </span>
                <span className="sm:col-span-2 text-slate-800">
                  Kantor BAZNAS Prov. Sumatera Utara, Kota Medan (Senin – Jumat,
                  08.30 – 16.00 WIB)
                </span>
              </div>
              <div className="py-3.5 grid sm:grid-cols-3 gap-1">
                <span className="font-semibold text-slate-600">
                  Konsultasi Berkas
                </span>
                <span className="sm:col-span-2 text-slate-800">
                  Hubungi Admin SiMustahik melalui WhatsApp sebelum berangkat ke
                  kantor
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bottom CTA Band */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="rounded-3xl bg-[#EAF2E3] border border-[#D4E2C9] p-6 sm:p-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Butuh bantuan atau siap mengajukan?
            </h2>
            <p className="text-sm sm:text-base text-slate-700">
              Isi formulir kurang dari 5 menit atau tanyakan kelengkapan berkas
              langsung kepada Admin SiMustahik.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row shrink-0">
            <a
              href={getAdminWaLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#0A4627] bg-white px-6 text-sm font-bold text-[#0A4627] hover:bg-slate-50 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#65A30D]" />
              Tanya Berkas (WA Admin)
            </a>
            <Link
              href="/ajukan"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0A4627] px-7 text-sm font-bold text-white hover:bg-[#08381F] transition-colors"
            >
              Ajukan Bantuan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
