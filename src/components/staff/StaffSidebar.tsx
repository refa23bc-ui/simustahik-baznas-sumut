"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
} from "lucide-react";
import { staffLogoutAction } from "@/lib/actions/staff";
import { BrandLogo } from "@/components/shared/BrandLogo";
import type { StaffProfile } from "@/types/database";

export function StaffSidebar({ staff }: { staff: StaffProfile }) {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/staff/dashboard",
      label: "Dashboard & Pengajuan",
      icon: LayoutDashboard,
      show: true,
    },
    {
      href: "/staff/settings/programs",
      label: "Master Program & Syarat",
      icon: Settings,
      show: staff.role === "ADMIN",
    },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between lg:min-h-[calc(100vh-2.5rem)] lg:sticky lg:top-5">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2 pt-1">
            <BrandLogo size="md" />
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                SiMustahik
              </p>
              <p className="text-[11px] text-slate-500">Naungan BAZNAS Sumut</p>
            </div>
          </div>

          {/* Menu */}
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Menu Utama
            </p>
            {navItems
              .filter((i) => i.show)
              .map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === "/staff/dashboard" &&
                    pathname.startsWith("/staff/applications"));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-[#0A4627] text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
          </div>

          {/* Quick Export Card (Forest Black Accent) */}
          <div className="hidden lg:block rounded-2xl bg-[#061A10] p-4 text-white space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-semibold">
              <FileSpreadsheet className="h-4 w-4" />
              Rekapitulasi Cepat
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Unduh seluruh data pengajuan dalam format Excel (.xlsx) atau PDF
              siap tanda tangan pimpinan.
            </p>
            <a
              href="/api/export/xlsx"
              className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-[#0A4627] text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Export Semua (.xlsx)
            </a>
          </div>
        </div>

        {/* Staff Profile & Logout */}
        <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#0A4627]">
              <Shield className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-900">
                {staff.full_name}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700">
                {staff.role}
              </p>
            </div>
          </div>

          <form action={staffLogoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
