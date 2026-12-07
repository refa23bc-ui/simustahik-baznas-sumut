"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Store,
} from "lucide-react";
import type { ProgramWithChecklists } from "@/lib/queries/public";

const PROGRAM_ICONS: Record<string, React.ReactNode> = {
  CERDAS: <GraduationCap className="h-5 w-5" />,
  SEHAT: <HeartPulse className="h-5 w-5" />,
  MAKMUR: <Store className="h-5 w-5" />,
  PEDULI: <Home className="h-5 w-5" />,
  TAQWA: <Landmark className="h-5 w-5" />,
};

export function ProgramsShowcase({
  programs,
}: {
  programs: ProgramWithChecklists[];
}) {
  const [selectedId, setSelectedId] = useState(programs[0]?.id ?? "");
  const active =
    programs.find((p) => p.id === selectedId) ?? programs[0] ?? null;

  if (!active) {
    return (
      <p className="text-sm text-slate-500 text-center py-8">
        Belum ada program bantuan aktif saat ini.
      </p>
    );
  }

  const mandatory = active.checklist_items.filter((c) => c.is_mandatory);
  const optional = active.checklist_items.filter((c) => !c.is_mandatory);

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Left: Vertical Program Selector */}
      <div className="lg:col-span-4 space-y-2">
        {programs.map((prog) => {
          const isSelected = prog.id === active.id;
          return (
            <button
              key={prog.id}
              type="button"
              onClick={() => setSelectedId(prog.id)}
              className={`w-full flex items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left transition-colors cursor-pointer border ${
                isSelected
                  ? "bg-[#0A4627] text-white border-[#0A4627]"
                  : "bg-white text-slate-800 border-[#DCE5D5] hover:bg-[#EAF2E3]/60"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isSelected
                    ? "bg-white/15 text-[#84CC16]"
                    : "bg-[#EAF2E3] text-[#0A4627]"
                }`}
              >
                {PROGRAM_ICONS[prog.code] ?? <ClipboardList className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold truncate">{prog.name}</p>
                <p
                  className={`text-xs truncate ${
                    isSelected ? "text-emerald-100/80" : "text-slate-500"
                  }`}
                >
                  {prog.sub_programs.length} sub-program •{" "}
                  {prog.checklist_items.length} syarat berkas
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: Spacious Active Program Detail Panel */}
      <div className="lg:col-span-8 rounded-3xl border border-[#DCE5D5] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-[#EAF2E3] px-3 py-0.5 text-[11px] font-bold text-[#0A4627]">
              Pilar {active.code}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              {active.name}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {active.description}
            </p>
          </div>
          <Link
            href={`/ajukan?program=${active.code}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#65A30D] px-6 text-xs font-bold text-white hover:bg-[#4D7C0F] transition-colors"
          >
            Ajukan {active.name}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Cakupan Sub-Program
          </p>
          <div className="flex flex-wrap gap-2">
            {active.sub_programs.map((sub) => (
              <span
                key={sub}
                className="rounded-xl bg-[#F7F9F5] border border-[#E2E8DF] px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#EAF2E3] p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0A4627]">
            Checklist Berkas Fisik yang Harus Disiapkan ({mandatory.length}{" "}
            Wajib{optional.length > 0 ? `, ${optional.length} Pendukung` : ""})
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {active.checklist_items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 text-xs text-slate-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65A30D] mt-0.5" />
                <span>
                  {item.title}
                  {item.applicant_type !== "ALL" && (
                    <span className="ml-1 font-semibold text-[#0A4627]">
                      ({item.applicant_type === "LEMBAGA" ? "Lembaga" : "Perorangan"})
                    </span>
                  )}
                  {!item.is_mandatory && (
                    <span className="ml-1 text-slate-500">(Opsional)</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
