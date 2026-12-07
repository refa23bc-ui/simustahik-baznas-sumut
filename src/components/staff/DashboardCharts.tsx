import {
  Banknote,
  ClipboardCheck,
  Clock,
  FileStack,
  MapPin,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";
import type { DashboardStats } from "@/lib/queries/staff";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PILLAR_COLORS = ["#0A4627", "#059669", "#10B981", "#34D399", "#6EE7B7"];

export function DashboardCharts({ stats }: { stats: DashboardStats }) {
  const totalPillarCount =
    stats.pillarDistribution.reduce((acc, p) => acc + p.count, 0) || 1;
  const maxTrend = Math.max(
    1,
    ...stats.monthlyTrend.flatMap((m) => [m.submitted, m.approved])
  );

  // Build SVG conic segments for Donut Chart
  let cumulativePercent = 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="space-y-5">
      {/* Top Grid: 2x2 KPI Cards + Soft Mint 5-Pilar Panel */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-7">
          {/* Featured KPI Card (#0A4627) */}
          <div className="rounded-2xl bg-[#0A4627] p-5 text-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <Banknote className="h-5 w-5 text-emerald-200" />
              </div>
              <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-white">
                {stats.approvedOrDisbursed} Disetujui
              </span>
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-emerald-100">
                Total Nominal Penyaluran
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight tabular-nums">
                {formatCurrency(stats.totalDisbursedAmount)}
              </p>
            </div>
          </div>

          {/* KPI 2 */}
          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <FileStack className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                Semua Pilar
              </span>
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">
                Total Pengajuan Masuk
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {stats.totalApplications}
              </p>
            </div>
          </Card>

          {/* KPI 3 */}
          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <Clock className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                Antrean Loket
              </span>
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">
                Menunggu Berkas Fisik
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {stats.waitingDocs}
              </p>
            </div>
          </Card>

          {/* KPI 4 */}
          <Card className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#0A4627]">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800">
                Aktif
              </span>
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">
                Verifikasi & Survei Lapangan
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {stats.inSurveyOrVerified}
              </p>
            </div>
          </Card>
        </div>

        {/* Soft Mint Gradient Panel: Distribusi 5 Pilar */}
        <div className="xl:col-span-5 rounded-2xl border border-emerald-200/70 mint-panel-gradient p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Distribusi 5 Pilar Program
            </h3>
            <p className="text-xs text-slate-600">
              Proporsi pengajuan berdasarkan program bantuan
            </p>
          </div>

          <div className="my-4 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
              {stats.pillarDistribution.map((item, idx) => {
                const percent = (item.count / totalPillarCount) * 100;
                const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                cumulativePercent += percent;

                return (
                  <circle
                    key={item.code}
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="transparent"
                    stroke={PILLAR_COLORS[idx % PILLAR_COLORS.length]}
                    strokeWidth="22"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                  />
                );
              })}
              <circle cx="60" cy="60" r="26" fill="#F2F7F4" />
            </svg>
          </div>

          <div className="space-y-2">
            {stats.pillarDistribution.map((item, idx) => {
              const pct = Math.round((item.count / totalPillarCount) * 100);
              return (
                <div
                  key={item.code}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          PILLAR_COLORS[idx % PILLAR_COLORS.length],
                      }}
                    />
                    <span className="font-semibold text-slate-800">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 tabular-nums">
                      {item.count}
                    </span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-[#0A4627]">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Middle Grid: Tren Bulanan + Sebaran Kab/Kota */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Tren Pengajuan vs Disetujui</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan jumlah pengajuan masuk dan yang disetujui per bulan
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Masuk
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0A4627]" />
                Disetujui
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {stats.monthlyTrend.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                Belum ada data tren bulanan.
              </p>
            ) : (
              <div className="flex items-end justify-around gap-3 h-44 pt-4">
                {stats.monthlyTrend.map((m) => (
                  <div
                    key={m.month}
                    className="flex flex-col items-center gap-2 flex-1"
                  >
                    <div className="flex items-end gap-1.5 h-32">
                      <div
                        className="w-4 rounded-t-full bg-emerald-500 transition-all"
                        style={{
                          height: `${Math.max(8, (m.submitted / maxTrend) * 100)}%`,
                        }}
                        title={`Masuk: ${m.submitted}`}
                      />
                      <div
                        className="w-4 rounded-t-full bg-[#0A4627] transition-all"
                        style={{
                          height: `${Math.max(8, (m.approved / maxTrend) * 100)}%`,
                        }}
                        title={`Disetujui: ${m.approved}`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">
                      {m.month}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0A4627]" />
              Sebaran Kab/Kota Terbanyak
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Wilayah asal mustahik di Provinsi Sumatera Utara
            </p>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {stats.topRegencies.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Belum ada data wilayah.
              </p>
            ) : (
              stats.topRegencies.map((item) => (
                <div key={item.regency} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.regency}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.count} ({item.percent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${Math.max(6, item.percent)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
