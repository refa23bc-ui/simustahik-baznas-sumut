"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { staffLogoutAction } from "@/lib/actions/staff";
import { BrandLogo } from "@/components/shared/BrandLogo";
import type { StaffProfile } from "@/types/database";

export function StaffSidebar({ staff }: { staff: StaffProfile }) {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/staff/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      show: true,
    },
    {
      href: "/staff/settings/programs",
      label: "Master Program",
      icon: Settings,
      show: staff.role === "ADMIN",
    },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-[#0A4627] text-white flex flex-col justify-between lg:min-h-screen">
      <div>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <BrandLogo size="md" variant="light" />
          <div className="min-w-0">
            <p className="text-lg font-bold text-white leading-tight truncate">
              SiMustahik
            </p>
            <p className="text-xs text-emerald-200 truncate">
              BAZNAS Sumut
            </p>
          </div>
        </div>

        <nav className="py-5 space-y-1.5 pl-4">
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
                  className={`flex items-center gap-3.5 px-5 py-3 text-sm font-semibold transition-colors ${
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

          <a
            href="/api/export/xlsx"
            className="flex items-center gap-3.5 px-5 py-3 text-sm font-semibold text-emerald-100 hover:bg-white/10 rounded-l-full transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" />
            <span>Export Excel (.xlsx)</span>
          </a>

          <Link
            href="/"
            className="flex items-center gap-3.5 px-5 py-3 text-sm font-semibold text-emerald-100 hover:bg-white/10 rounded-l-full transition-colors"
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span>Portal Publik</span>
          </Link>
        </nav>
      </div>

      <div className="p-4 border-t border-white/10">
        <form action={staffLogoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-emerald-100 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Keluar ({staff.role})</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
