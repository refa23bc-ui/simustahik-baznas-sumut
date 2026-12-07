import { Suspense } from "react";
import {
  getAllProgramsAndChecklistsForStaff,
  getDashboardStats,
  getFilteredApplications,
} from "@/lib/queries/staff";
import { formatDateWib } from "@/lib/utils/format";
import type { ApplicantCategory, ApplicationStatus } from "@/types/database";
import { DashboardCharts } from "@/components/staff/DashboardCharts";
import { ApplicationsTable } from "@/components/staff/ApplicationsTable";

export const dynamic = "force-dynamic";

export default async function StaffDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    program?: string;
    category?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [stats, { rows, totalCount }, programs] = await Promise.all([
    getDashboardStats(),
    getFilteredApplications({
      q: sp.q,
      program: sp.program,
      category: (sp.category as ApplicantCategory) || "",
      status: (sp.status as ApplicationStatus) || "",
      startDate: sp.startDate,
      endDate: sp.endDate,
      page,
    }),
    getAllProgramsAndChecklistsForStaff(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between px-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Dashboard Rekapitulasi Mustahik
          </h1>
          <p className="text-xs text-slate-500">
            {formatDateWib(new Date())} — BAZNAS Provinsi Sumatera Utara
          </p>
        </div>
      </div>

      <DashboardCharts stats={stats} />

      <Suspense fallback={<div className="rounded-2xl bg-white p-6 text-sm text-slate-500">Memuat daftar pengajuan...</div>}>
        <ApplicationsTable
          rows={rows}
          totalCount={totalCount}
          currentPage={page}
          programs={programs.map((p) => ({ id: p.id, code: p.code, name: p.name }))}
        />
      </Suspense>
    </div>
  );
}
