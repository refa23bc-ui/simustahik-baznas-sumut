import { Menu, Search } from "lucide-react";
import { requireActiveStaff } from "@/lib/queries/staff";
import { StaffSidebar } from "@/components/staff/StaffSidebar";

export default async function ProtectedStaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireActiveStaff();
  const initials = staff.full_name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F6F4] flex flex-col lg:flex-row">
      <StaffSidebar staff={staff} />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Menu className="h-5 w-5 text-slate-600 hidden lg:block" />
            <p className="text-lg font-bold text-slate-900">Dashboard</p>
          </div>

          <form
            action="/staff/dashboard"
            method="GET"
            className="relative w-full sm:w-72 md:w-80 order-3 sm:order-2"
          >
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              name="q"
              placeholder="Cari Kode Tiket, Nama, atau NIK..."
              className="h-10 w-full rounded-full border border-slate-200 bg-[#F7F9F5] pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0A4627] focus:bg-white focus:outline-none"
            />
          </form>

          <div className="flex items-center gap-3 order-2 sm:order-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2E3] text-xs font-bold text-[#0A4627]">
              {initials || "ST"}
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">
                {staff.full_name}
              </p>
              <p className="text-xs text-slate-500">{staff.role}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}
