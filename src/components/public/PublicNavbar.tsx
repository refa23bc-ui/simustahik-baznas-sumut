"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/#program", label: "Program" },
  { href: "/cara-pengajuan", label: "Cara Pengajuan" },
  { href: "/cek-status", label: "Cek Status" },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);

  return (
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

        <div className="flex items-center gap-2 sm:gap-5 shrink-0">
          <nav className="hidden md:flex items-center gap-5 text-base font-medium text-slate-700">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#0A4627] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/staff/login"
            className="hidden sm:inline-flex h-11 items-center justify-center rounded-lg border border-[#B7D0A4] bg-[#EAF2E3] px-4 text-sm sm:text-base font-semibold text-[#0A4627] hover:bg-[#DCE9D1] transition-colors whitespace-nowrap"
          >
            Dashboard Staf
          </Link>

          <Link
            href="/ajukan"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0A4627] px-4 sm:px-5 text-sm sm:text-base font-semibold text-white hover:bg-[#08381F] transition-colors whitespace-nowrap"
          >
            Ajukan Bantuan
          </Link>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#CBD5C5] bg-white text-slate-800 hover:bg-slate-50"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Menu Navigasi"
          className="md:hidden border-t border-[#E2E8DF] bg-white px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex h-11 items-center rounded-lg px-3 text-base font-medium text-slate-800 hover:bg-[#EAF2E3] hover:text-[#0A4627]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/staff/login"
            onClick={() => setOpen(false)}
            className="flex h-11 items-center rounded-lg bg-[#EAF2E3] px-3 text-base font-semibold text-[#0A4627] hover:bg-[#DCE9D1]"
          >
            Dashboard Staf →
          </Link>
        </nav>
      )}
    </header>
  );
}
