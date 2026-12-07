"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FilePlus2,
  Home,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Search,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import {
  ADMIN_WA_DISPLAY,
  OFFICE_HOURS,
  getAdminWaLink,
} from "@/lib/constants/contact-config";

const PUBLIC_NAV = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/ajukan", label: "Ajukan Bantuan", icon: FilePlus2 },
  { href: "/cek-status", label: "Cek Status", icon: Search },
  { href: "/cara-pengajuan", label: "Cara Pengajuan", icon: BookOpen },
  { href: "/staff/login", label: "Dashboard Staf", icon: LayoutDashboard },
];

export function PublicSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <div>
        <div className="flex items-center justify-between gap-3 px-6 py-5 border-b border-white/10">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 min-w-0"
          >
            <BrandLogo size="md" variant="light" />
            <div className="min-w-0">
              <p className="text-lg font-bold text-white leading-tight truncate">
                SiMustahik
              </p>
              <p className="text-xs text-emerald-200 truncate">
                BAZNAS Sumut
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="py-5 space-y-1.5 pl-4" aria-label="Menu Utama">
          {PUBLIC_NAV.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3.5 px-5 py-3 text-base font-semibold transition-colors ${
                  isActive
                    ? "bg-[#F4F6F4] text-[#0A4627] rounded-l-full"
                    : "text-emerald-100 hover:bg-white/10 rounded-l-full"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 space-y-3">
        <a
          href={getAdminWaLink()}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#65A30D] px-4 text-sm font-semibold text-white hover:bg-[#4D7C0F] transition-colors"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>WA Admin ({ADMIN_WA_DISPLAY})</span>
        </a>
        <p className="text-xs text-emerald-200/80 text-center">
          {OFFICE_HOURS}
        </p>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile compact header bar trigger */}
      <div className="lg:hidden flex items-center justify-between bg-[#0A4627] text-white px-4 py-3 border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size="sm" variant="light" />
          <span className="text-base font-bold truncate">SiMustahik</span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/ajukan"
            className="inline-flex h-11 items-center rounded-lg bg-[#65A30D] px-3.5 text-sm font-semibold text-white"
          >
            Ajukan
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu samping"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-white hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0A4627] text-white flex flex-col justify-between min-h-screen">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#0A4627] text-white flex-col justify-between min-h-screen sticky top-0 max-h-screen overflow-y-auto">
        {navContent}
      </aside>
    </>
  );
}
