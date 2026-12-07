"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Search,
} from "lucide-react";
import { APPLICATION_STATUS_CONFIG } from "@/lib/constants/status-config";
import { formatCurrency, formatDateTimeWib } from "@/lib/utils/format";
import type { ApplicationWithProgram, Program } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ApplicationsTableProps {
  rows: ApplicationWithProgram[];
  totalCount: number;
  currentPage: number;
  programs: Pick<Program, "id" | "code" | "name">[];
}

export function ApplicationsTable({
  rows,
  totalCount,
  currentPage,
  programs,
}: ApplicationsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [program, setProgram] = useState(searchParams.get("program") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "");
  const [startDate, setStartDate] = useState(
    searchParams.get("startDate") ?? ""
  );
  const [endDate, setEndDate] = useState(searchParams.get("endDate") ?? "");

  const buildQueryString = (pageOverride?: number) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (program) params.set("program", program);
    if (category) params.set("category", category);
    if (status) params.set("status", status);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (pageOverride && pageOverride > 1) params.set("page", String(pageOverride));
    return params.toString();
  };

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = buildQueryString(1);
    router.push(qs ? `/staff/dashboard?${qs}` : "/staff/dashboard");
  };

  const resetFilters = () => {
    setQ("");
    setProgram("");
    setCategory("");
    setStatus("");
    setStartDate("");
    setEndDate("");
    router.push("/staff/dashboard");
  };

  const exportQs = buildQueryString();
  const totalPages = Math.max(1, Math.ceil(totalCount / 20));

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Daftar Pengajuan Mustahik ({totalCount})</CardTitle>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik baris pengajuan untuk verifikasi berkas fisik dan pembaruan
            status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/export/xlsx${exportQs ? `?${exportQs}` : ""}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-[#0A4627] hover:bg-emerald-100 transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel (.xlsx)
          </a>
          <a
            href={`/api/export/pdf${exportQs ? `?${exportQs}` : ""}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0A4627] px-3.5 text-xs font-semibold text-white hover:bg-[#08381F] transition-colors"
          >
            <Download className="h-4 w-4" />
            Export Laporan PDF
          </a>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filter Bar */}
        <form
          onSubmit={applyFilters}
          className="grid gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100 sm:grid-cols-2 lg:grid-cols-6"
        >
          <div className="lg:col-span-2">
            <Input
              placeholder="Cari Kode Tiket, Nama, atau NIK..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-10"
            />
          </div>

          <Select
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            className="h-10"
          >
            <option value="">Semua Program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>

          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10"
          >
            <option value="">Semua Kategori</option>
            <option value="PERORANGAN">Perorangan</option>
            <option value="LEMBAGA">Lembaga</option>
          </Select>

          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10"
          >
            <option value="">Semua Status</option>
            {Object.entries(APPLICATION_STATUS_CONFIG).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </Select>

          <div className="flex gap-2">
            <Button type="submit" size="sm" className="h-10 flex-1">
              <Search className="h-3.5 w-3.5" />
              Filter
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="h-10"
            >
              Reset
            </Button>
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
            <span className="text-xs text-slate-500 shrink-0">Tanggal:</span>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 text-xs"
            />
            <span className="text-xs text-slate-400">s.d.</span>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 text-xs"
            />
          </div>
        </form>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-bold">Kode Tiket</th>
                <th className="px-4 py-3 font-bold">Pemohon / Lembaga</th>
                <th className="px-4 py-3 font-bold">Program</th>
                <th className="px-4 py-3 font-bold">Kab/Kota</th>
                <th className="px-4 py-3 font-bold text-right">Nominal</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Tanggal</th>
                <th className="px-4 py-3 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada pengajuan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const statusMeta = APPLICATION_STATUS_CONFIG[row.status];
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#0A4627] tabular-nums whitespace-nowrap">
                        {row.ticket_code}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {row.applicant_type === "LEMBAGA" &&
                          row.institution_name
                            ? row.institution_name
                            : row.full_name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {row.nik} • {row.applicant_type}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {row.programs?.name ?? "-"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {row.sub_program}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {row.regency_city}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(
                          row.approved_amount ?? row.requested_amount
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge className={statusMeta.badgeClass}>
                          {statusMeta.shortLabel}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {formatDateTimeWib(row.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/staff/applications/${row.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-[#0A4627] hover:text-white transition-colors"
                        >
                          Verifikasi
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
            <span>
              Halaman {currentPage} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => {
                  const qs = buildQueryString(currentPage - 1);
                  router.push(qs ? `/staff/dashboard?${qs}` : "/staff/dashboard");
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  const qs = buildQueryString(currentPage + 1);
                  router.push(qs ? `/staff/dashboard?${qs}` : "/staff/dashboard");
                }}
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
