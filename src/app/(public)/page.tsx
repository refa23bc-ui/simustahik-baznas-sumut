import Link from "next/link";
import { ArrowRight, CheckSquare, MessageCircle } from "lucide-react";
import { getActiveProgramsWithChecklists } from "@/lib/queries/public";
import {
  OFFICE_ADDRESS,
  OFFICE_HOURS,
  getAdminWaLink,
} from "@/lib/constants/contact-config";
import { ProgramsShowcase } from "@/components/public/ProgramsShowcase";

export const revalidate = 60;

export default async function PublicHomePage() {
  const programs = await getActiveProgramsWithChecklists();
  const sampleProgram = programs[0] ?? null;
  const sampleChecklist = sampleProgram
    ? sampleProgram.checklist_items.slice(0, 4)
    : [];

  return (
    <div>
      <section className="bg-[#F7F9F5] border-b border-[#E2E8DF]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="space-y-5 lg:col-span-7">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-[1.15]">
                Ajukan bantuan dengan{" "}
                <span className="text-[#65A30D]">berkas yang pasti lengkap</span>
              </h1>

              <p className="max-w-xl text-base text-slate-700 leading-relaxed">
                Isi data permohonan dari rumah tanpa perlu unggah berkas scan.
                Setelah mengirim formulir, Anda akan mendapat Kode Tiket dan
                Kartu Bukti PDF berisi daftar berkas fisik untuk dibawa ke
                loket.
              </p>

              <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:gap-6">
                <Link
                  href="/ajukan"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0A4627] px-6 text-base font-semibold text-white hover:bg-[#08381F] transition-colors"
                >
                  Ajukan Bantuan Sekarang
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  href="/cek-status"
                  className="inline-flex h-11 items-center gap-1.5 text-base font-semibold text-[#0A4627] underline underline-offset-4 hover:text-[#08381F]"
                >
                  Cek Status Pengajuan →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#D4DDD0] bg-white p-5 sm:p-6 space-y-4">
                <div className="border-b border-[#E2E8DF] pb-3">
                  <h2 className="text-base font-bold text-slate-900">
                    Berkas apa yang perlu disiapkan?
                  </h2>
                  <p className="mt-1 text-base text-slate-600">
                    {sampleProgram
                      ? `Contoh syarat untuk program ${sampleProgram.name}:`
                      : "Daftar berkas muncul otomatis setelah Anda memilih program."}
                  </p>
                </div>

                {sampleChecklist.length > 0 ? (
                  <ul className="space-y-3 text-base text-slate-800">
                    {sampleChecklist.map((item) => (
                      <li key={item.id} className="flex items-start gap-3">
                        <CheckSquare className="h-5 w-5 text-[#65A30D] shrink-0 mt-0.5" />
                        <span>
                          {item.title}
                          {item.is_mandatory && (
                            <span className="ml-1.5 text-sm font-semibold text-[#0A4627]">
                              (Wajib)
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-base text-slate-600">
                    Pilih program bantuan di bawah untuk melihat rincian berkas
                    fisik yang perlu disiapkan.
                  </p>
                )}

                <div className="pt-3 border-t border-[#E2E8DF]">
                  <Link
                    href="/#program"
                    className="inline-flex h-11 items-center gap-1.5 text-base font-semibold text-[#0A4627] underline underline-offset-4 hover:text-[#08381F]"
                  >
                    Lihat syarat semua program →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="cara-kerja" className="bg-white border-b border-[#E2E8DF]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl leading-snug">
                Apa yang terjadi setelah Anda mengisi formulir?
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Sistem langsung menyiapkan bukti pendaftaran dan daftar berkas
                fisik agar petugas di loket bisa langsung memeriksa permohonan
                Anda memakai Kode Tiket.
              </p>
              <div className="pt-1">
                <Link
                  href="/cara-pengajuan"
                  className="inline-flex h-11 items-center gap-1.5 text-base font-semibold text-[#0A4627] underline underline-offset-4 hover:text-[#08381F]"
                >
                  Baca panduan lengkap &amp; tanya jawab →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#D4DDD0] bg-[#F7F9F5] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4DDD0] pb-3">
                  <div>
                    <p className="text-sm text-slate-600">
                      Keluaran Formulir Pengajuan
                    </p>
                    <p className="font-mono text-lg font-bold text-[#0A4627]">
                      Kartu Bukti &amp; Kode Tiket
                    </p>
                  </div>
                  <Link
                    href="/ajukan"
                    className="inline-flex h-11 items-center rounded-lg bg-[#0A4627] px-4 text-sm font-semibold text-white hover:bg-[#08381F]"
                  >
                    Buka Formulir →
                  </Link>
                </div>
                <p className="text-base text-slate-700 leading-relaxed">
                  Setelah mengisi program, NIK 16 digit, nomor WhatsApp, dan
                  domisili Sumatera Utara, Anda langsung mendapat halaman bukti
                  dan berkas PDF berisi daftar dokumen yang dibawa ke loket.
                </p>
              </div>

              <div className="rounded-xl border border-[#D4DDD0] bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8DF] pb-3">
                  <p className="text-base font-bold text-slate-900">
                    Tahapan Status di Menu Cek Status
                  </p>
                  <Link
                    href="/cek-status"
                    className="inline-flex h-11 items-center text-sm font-semibold text-[#0A4627] underline underline-offset-4"
                  >
                    Coba Cek Status →
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                  <span className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 font-semibold text-amber-900">
                    Menunggu Berkas Fisik
                  </span>
                  <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-900">
                    Berkas Lengkap
                  </span>
                  <span className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 font-semibold text-sky-900">
                    Survei Lapangan
                  </span>
                  <span className="rounded-lg border border-[#B7D0A4] bg-[#EAF2E3] px-3 py-1.5 font-semibold text-[#0A4627]">
                    Disetujui
                  </span>
                  <span className="rounded-lg bg-[#0A4627] px-3 py-1.5 font-semibold text-white">
                    Dicairkan
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="program"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-8"
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Program bantuan apa saja yang tersedia?
          </h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Pilih salah satu program di bawah untuk melihat cakupan bantuan dan
            daftar berkas fisik yang perlu dibawa.
          </p>
        </div>

        <ProgramsShowcase programs={programs} />
      </section>

      <section id="ketentuan" className="bg-white border-y border-[#E2E8DF]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl leading-snug">
                Ketentuan pengajuan dan wilayah layanan
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Pastikan domisili dan kategori pemohon sesuai sebelum mengisi
                formulir pengajuan.
              </p>
            </div>

            <dl className="lg:col-span-7 divide-y divide-[#E2E8DF] border-y border-[#E2E8DF] text-base">
              <div className="py-4 grid sm:grid-cols-3 gap-1">
                <dt className="font-semibold text-slate-600">Wilayah</dt>
                <dd className="sm:col-span-2 text-slate-900">
                  25 Kabupaten dan 8 Kota di Provinsi Sumatera Utara
                </dd>
              </div>
              <div className="py-4 grid sm:grid-cols-3 gap-1">
                <dt className="font-semibold text-slate-600">Pemohon</dt>
                <dd className="sm:col-span-2 text-slate-900">
                  Perorangan (individu atau keluarga) dan Lembaga (yayasan,
                  sekolah, masjid, kelompok usaha)
                </dd>
              </div>
              <div className="py-4 grid sm:grid-cols-3 gap-1">
                <dt className="font-semibold text-slate-600">Lokasi Loket</dt>
                <dd className="sm:col-span-2 text-slate-900">
                  {OFFICE_ADDRESS} ({OFFICE_HOURS})
                </dd>
              </div>
              <div className="py-4 grid sm:grid-cols-3 gap-1">
                <dt className="font-semibold text-slate-600">Cek Status</dt>
                <dd className="sm:col-span-2 text-slate-900">
                  Gunakan Kode Tiket dan 4 digit terakhir NIK untuk melihat
                  riwayat status pengajuan
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-xl bg-[#EAF2E3] border border-[#D4E2C9] p-6 sm:p-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Mau ajukan bantuan atau tanya berkas dulu?
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              Isi formulir pengajuan untuk mendapatkan Kode Tiket, atau hubungi
              petugas melalui WhatsApp jika masih ragu soal kelengkapan dokumen.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end shrink-0">
            <Link
              href="/ajukan"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0A4627] px-6 text-base font-semibold text-white hover:bg-[#08381F] transition-colors"
            >
              Mulai Pengajuan
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
            <a
              href={getAdminWaLink()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-1.5 text-base font-semibold text-[#0A4627] underline underline-offset-4 hover:text-[#08381F]"
            >
              <MessageCircle className="h-4 w-4 text-[#65A30D] shrink-0" />
              Tanya berkas lewat WhatsApp →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
