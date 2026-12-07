import Link from "next/link";
import { ShieldCheck, Lock, FileCheck2, Clock, MapPin, Search, MessageCircle } from "lucide-react";
import { ADMIN_WA_DISPLAY, getAdminWaLink } from "@/lib/constants/contact-config";
import { AdminWaWidget } from "@/components/public/AdminWaWidget";
import { BrandLogo } from "@/components/shared/BrandLogo";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F5]">
      {/* Slim Top Info Bar */}
      <div className="bg-[#0A4627] text-emerald-50 text-[11px]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-[#84CC16]" />
              Kantor BAZNAS Prov. Sumatera Utara, Medan
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100/90">
              <Clock className="h-3 w-3 text-[#84CC16]" />
              Senin – Jumat, 08.30 – 16.00 WIB
            </span>
          </div>
          <Link
            href="/staff/login"
            className="font-semibold text-emerald-100 hover:text-white transition-colors"
          >
            Portal Staf →
          </Link>
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8DF] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                SiMustahik
              </p>
              <p className="text-[11px] text-slate-500">
                Naungan BAZNAS Prov. Sumut
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600">
            <Link
              href="/"
              className="rounded-full px-3.5 py-2 hover:bg-[#EAF2E3] hover:text-[#0A4627] transition-colors"
            >
              Beranda
            </Link>
            <Link
              href="/#program"
              className="rounded-full px-3.5 py-2 hover:bg-[#EAF2E3] hover:text-[#0A4627] transition-colors"
            >
              5 Pilar Program
            </Link>
            <Link
              href="/cara-pengajuan"
              className="rounded-full px-3.5 py-2 hover:bg-[#EAF2E3] hover:text-[#0A4627] transition-colors"
            >
              Cara Pengajuan
            </Link>
            <Link
              href="/#dampak"
              className="rounded-full px-3.5 py-2 hover:bg-[#EAF2E3] hover:text-[#0A4627] transition-colors"
            >
              Dokumentasi
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <Link
              href="/cek-status"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#D4DDD0] bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Search className="h-3.5 w-3.5 text-[#0A4627]" />
              Cek Status
            </Link>
            <Link
              href="/staff/login"
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#D4DDD0] bg-[#EAF2E3] px-4 text-sm font-semibold text-[#0A4627] hover:bg-[#DCE9D1] transition-colors"
            >
              Portal Staf
            </Link>
            <Link
              href="/ajukan"
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#65A30D] px-5 text-sm font-bold text-white hover:bg-[#4D7C0F] transition-colors"
            >
              Ajukan Bantuan
            </Link>
          </div>

          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/cek-status"
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#D4DDD0] bg-white px-3.5 text-xs font-semibold text-slate-700"
            >
              Cek Status
            </Link>
            <Link
              href="/ajukan"
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#65A30D] px-4 text-xs font-bold text-white"
            >
              Ajukan
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Deep Forest Solid Footer */}
      <footer className="mt-16 bg-[#0A2E1A] text-emerald-100">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" variant="light" />
                <span className="text-sm font-bold text-white">
                  SiMustahik — BAZNAS Sumut
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 leading-relaxed">
                Sistem Pengajuan Bantuan Online & Rekapitulasi Mustahik di bawah
                naungan BAZNAS Provinsi Sumatera Utara.
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Program Utama
              </p>
              <ul className="space-y-2 text-xs text-emerald-200/80">
                <li><Link href="/ajukan?program=CERDAS" className="hover:text-white">Sumut Cerdas (Pendidikan)</Link></li>
                <li><Link href="/ajukan?program=SEHAT" className="hover:text-white">Sumut Sehat (Kesehatan)</Link></li>
                <li><Link href="/ajukan?program=MAKMUR" className="hover:text-white">Sumut Makmur (Ekonomi)</Link></li>
                <li><Link href="/ajukan?program=PEDULI" className="hover:text-white">Sumut Peduli (Kemanusiaan)</Link></li>
                <li><Link href="/ajukan?program=TAQWA" className="hover:text-white">Sumut Taqwa (Dakwah)</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Layanan Pemohon
              </p>
              <ul className="space-y-2 text-xs text-emerald-200/80">
                <li><Link href="/cara-pengajuan" className="hover:text-white">Cara Pengajuan & FAQ</Link></li>
                <li><Link href="/ajukan" className="hover:text-white">Formulir Pengajuan Online</Link></li>
                <li><Link href="/cek-status" className="hover:text-white">Cek Status Pengajuan</Link></li>
                <li><Link href="/staff/login" className="hover:text-white">Portal Login Staf</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Kantor & Konsultasi Berkas
              </p>
              <p className="text-xs text-emerald-200/80 leading-relaxed mb-3">
                Kantor BAZNAS Provinsi Sumatera Utara, Kota Medan.
                Senin – Jumat, 08.30 – 16.00 WIB.
              </p>
              <a
                href={getAdminWaLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#65A30D] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4D7C0F] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WA Admin ({ADMIN_WA_DISPLAY})
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-emerald-800/70 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[11px] text-emerald-200/75">
            <span>© {new Date().getFullYear()} BAZNAS Provinsi Sumatera Utara</span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#84CC16]" />
                NIK & Data Pribadi Dilindungi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#84CC16]" />
                Cek Status Terverifikasi NIK
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2 className="h-3.5 w-3.5 text-[#84CC16]" />
                Checklist Sesuai SOP BAZNAS
              </span>
            </div>
          </div>
        </div>
      </footer>

      <AdminWaWidget />
    </div>
  );
}
