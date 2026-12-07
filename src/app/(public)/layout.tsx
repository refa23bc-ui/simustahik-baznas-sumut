import Link from "next/link";
import { MapPin, MessageCircle } from "lucide-react";
import {
  ADMIN_WA_DISPLAY,
  OFFICE_ADDRESS,
  OFFICE_HOURS,
  getAdminWaLink,
} from "@/lib/constants/contact-config";
import { AdminWaWidget } from "@/components/public/AdminWaWidget";
import { PublicSidebar } from "@/components/public/PublicSidebar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F4F6F4] flex flex-col lg:flex-row">
      <PublicSidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="hidden lg:flex bg-white border-b border-slate-200 px-6 py-3.5 items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600 min-w-0">
            <MapPin className="h-4 w-4 text-[#65A30D] shrink-0" />
            <span className="truncate font-medium text-slate-800">
              {OFFICE_ADDRESS}
            </span>
            <span className="text-slate-300">•</span>
            <span className="shrink-0 text-slate-600">{OFFICE_HOURS}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/cek-status"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#CBD5C5] bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Cek Status
            </Link>
            <Link
              href="/ajukan"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0A4627] px-5 text-sm font-semibold text-white hover:bg-[#08381F] transition-colors"
            >
              Ajukan Bantuan
            </Link>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 bg-[#0A2E1A] text-emerald-50">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2.5">
                <p className="text-base font-bold text-white">
                  SiMustahik — BAZNAS Sumut
                </p>
                <p className="text-sm text-emerald-100/85 leading-relaxed">
                  Prototipe Kerja Praktik sistem pengajuan bantuan online,
                  panduan berkas fisik, dan pelacakan status mustahik untuk
                  BAZNAS Provinsi Sumatera Utara.
                </p>
              </div>

              <div>
                <p className="text-sm font-bold text-white mb-3">
                  Menu Layanan
                </p>
                <ul className="space-y-2 text-sm text-emerald-100/85">
                  <li>
                    <Link href="/ajukan" className="hover:text-white hover:underline">
                      Formulir Pengajuan Online
                    </Link>
                  </li>
                  <li>
                    <Link href="/cek-status" className="hover:text-white hover:underline">
                      Cek Status Pengajuan
                    </Link>
                  </li>
                  <li>
                    <Link href="/cara-pengajuan" className="hover:text-white hover:underline">
                      Cara Pengajuan &amp; Tanya Jawab
                    </Link>
                  </li>
                  <li>
                    <Link href="/staff/login" className="hover:text-white hover:underline">
                      Dashboard Staf
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-bold text-white mb-3">
                  Loket &amp; Konsultasi Berkas
                </p>
                <p className="text-sm text-emerald-100/85 leading-relaxed mb-3">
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

            <div className="mt-8 pt-5 border-t border-emerald-800/70 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-emerald-100/75">
              <span>
                © {new Date().getFullYear()} SiMustahik — Prototipe KP BAZNAS
                Sumatera Utara
              </span>
              <span>Cakupan wilayah: 33 Kabupaten/Kota di Sumatera Utara</span>
            </div>
          </div>
        </footer>
      </div>

      <AdminWaWidget />
    </div>
  );
}
