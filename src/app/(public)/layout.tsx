import Link from "next/link";
import { Clock, MapPin, MessageCircle } from "lucide-react";
import {
  ADMIN_WA_DISPLAY,
  OFFICE_ADDRESS,
  OFFICE_HOURS,
  getAdminWaLink,
} from "@/lib/constants/contact-config";
import { AdminWaWidget } from "@/components/public/AdminWaWidget";
import { BrandLogo } from "@/components/shared/BrandLogo";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F5]">
      <div className="bg-[#0A4627] text-emerald-50 text-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#84CC16] shrink-0" />
              <span className="truncate">{OFFICE_ADDRESS}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-100">
              <Clock className="h-3.5 w-3.5 text-[#84CC16] shrink-0" />
              {OFFICE_HOURS}
            </span>
          </div>
          <Link
            href="/staff/login"
            className="font-semibold text-white hover:underline shrink-0"
          >
            Masuk Staf →
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-[#E2E8DF] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <BrandLogo size="md" />
            <div className="min-w-0">
              <p className="text-base font-bold text-slate-900 leading-tight truncate">
                SiMustahik
              </p>
              <p className="text-xs text-slate-600 truncate">
                Prototipe Layanan BAZNAS Sumut
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-base font-medium text-slate-700">
            <Link href="/" className="hover:text-[#0A4627] transition-colors">
              Beranda
            </Link>
            <Link
              href="/#program"
              className="hover:text-[#0A4627] transition-colors"
            >
              Program
            </Link>
            <Link
              href="/cara-pengajuan"
              className="hover:text-[#0A4627] transition-colors"
            >
              Cara Pengajuan
            </Link>
            <Link
              href="/cek-status"
              className="hover:text-[#0A4627] transition-colors"
            >
              Cek Status
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/cek-status"
              className="md:hidden inline-flex h-11 items-center justify-center rounded-lg border border-[#CBD5C5] bg-white px-3 text-sm font-semibold text-slate-800"
            >
              Cek Status
            </Link>
            <Link
              href="/ajukan"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0A4627] px-4 sm:px-5 text-sm sm:text-base font-semibold text-white hover:bg-[#08381F] transition-colors"
            >
              Ajukan Bantuan
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 bg-[#0A2E1A] text-emerald-50">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" variant="light" />
                <span className="text-base font-bold text-white">
                  SiMustahik — BAZNAS Sumut
                </span>
              </div>
              <p className="text-sm text-emerald-100/85 leading-relaxed">
                Prototipe Kerja Praktik sistem pengajuan bantuan online,
                panduan berkas fisik, dan pelacakan status mustahik untuk
                BAZNAS Provinsi Sumatera Utara.
              </p>
            </div>

            <div>
              <p className="text-sm font-bold text-white mb-3">Menu Layanan</p>
              <ul className="space-y-2.5 text-sm text-emerald-100/85">
                <li>
                  <Link href="/ajukan" className="hover:text-white underline-offset-4 hover:underline">
                    Formulir Pengajuan Online
                  </Link>
                </li>
                <li>
                  <Link href="/cek-status" className="hover:text-white underline-offset-4 hover:underline">
                    Cek Status Pengajuan
                  </Link>
                </li>
                <li>
                  <Link href="/cara-pengajuan" className="hover:text-white underline-offset-4 hover:underline">
                    Cara Pengajuan &amp; Tanya Jawab
                  </Link>
                </li>
                <li>
                  <Link href="/#program" className="hover:text-white underline-offset-4 hover:underline">
                    Daftar Program Bantuan
                  </Link>
                </li>
                <li>
                  <Link href="/staff/login" className="hover:text-white underline-offset-4 hover:underline">
                    Portal Login Staf
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-bold text-white mb-3">
                Loket &amp; Konsultasi Berkas
              </p>
              <p className="text-sm text-emerald-100/85 leading-relaxed mb-4">
                {OFFICE_ADDRESS}.
                <br />
                {OFFICE_HOURS}.
              </p>
              <a
                href={getAdminWaLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#65A30D] px-4 text-sm font-semibold text-white hover:bg-[#4D7C0F] transition-colors"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                WA Admin ({ADMIN_WA_DISPLAY})
              </a>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-emerald-800/70 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-emerald-100/75">
            <span>© {new Date().getFullYear()} SiMustahik — Prototipe KP BAZNAS Sumatera Utara</span>
            <span>Data wilayah mencakup 33 Kabupaten/Kota di Sumatera Utara</span>
          </div>
        </div>
      </footer>

      <AdminWaWidget />
    </div>
  );
}
