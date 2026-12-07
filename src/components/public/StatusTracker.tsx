"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Search,
  XCircle,
} from "lucide-react";
import { getAdminWaLink } from "@/lib/constants/contact-config";
import {
  TrackQuerySchema,
  type TrackQueryInput,
} from "@/lib/validations/application";
import { trackApplicationAction } from "@/lib/actions/public";
import {
  APPLICATION_STATUS_CONFIG,
  SOP_TIMELINE_STEPS,
} from "@/lib/constants/status-config";
import { formatDateTimeWib } from "@/lib/utils/format";
import type { TrackApplicationResult } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function StatusTracker() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TrackApplicationResult | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TrackQueryInput>({
    resolver: zodResolver(TrackQuerySchema),
    defaultValues: {
      ticket_code: "",
      nik_last4: "",
    },
  });

  const onSubmit = async (data: TrackQueryInput) => {
    setErrorMsg(null);
    setResult(null);

    const res = await trackApplicationAction(data);
    if (!res.success) {
      setErrorMsg(res.error);
      return;
    }
    setResult(res.data);
  };

  const getActiveStepIndex = (status: TrackApplicationResult["status"]) => {
    return SOP_TIMELINE_STEPS.findIndex((step) =>
      step.statuses.includes(status)
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Masukkan Kode Tiket & Verifikasi NIK</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="ticket_code">Kode Tiket</Label>
                <Input
                  id="ticket_code"
                  placeholder="Contoh: BZN-2026-0001"
                  className="font-mono uppercase tabular-nums"
                  {...register("ticket_code")}
                />
                {errors.ticket_code && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.ticket_code.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="nik_last4">4 Digit Terakhir NIK</Label>
                <Input
                  id="nik_last4"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="Contoh: 0004"
                  className="font-mono tabular-nums"
                  {...register("nik_last4")}
                />
                {errors.nik_last4 && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.nik_last4.message}
                  </p>
                )}
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <p>{errorMsg}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mencari...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Cek Status Pengajuan
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-[#0A4627] tabular-nums">
                  {result.ticket_code}
                </p>
                <CardTitle className="mt-1">{result.display_name}</CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  {result.program_name} — {result.sub_program}
                </p>
              </div>
              <Badge
                className={
                  APPLICATION_STATUS_CONFIG[result.status].badgeClass
                }
              >
                {APPLICATION_STATUS_CONFIG[result.status].label}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl mint-panel-gradient p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0A4627]">
                    Kelengkapan Berkas Fisik (Syarat Wajib)
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {result.checklist_summary.checked_mandatory} dari{" "}
                    {result.checklist_summary.total_mandatory} berkas wajib
                    diterima
                  </p>
                </div>
                <span className="text-xs text-slate-600">
                  Terdaftar: {formatDateTimeWib(result.created_at)}
                </span>
              </div>

              {/* 5-Stage SOP Stepper */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Tahapan Proses SOP BAZNAS
                </p>
                <div className="space-y-3">
                  {SOP_TIMELINE_STEPS.map((step, idx) => {
                    const activeIdx = getActiveStepIndex(result.status);
                    const isRejected = result.status === "DITOLAK" && idx === 3;
                    const isCompleted =
                      idx < activeIdx ||
                      (idx === activeIdx && result.status === "DICAIRKAN");
                    const isCurrent = idx === activeIdx && !isCompleted;

                    return (
                      <div
                        key={step.key}
                        className={`flex items-center gap-3 rounded-xl border p-3 ${
                          isRejected
                            ? "border-rose-200 bg-rose-50"
                            : isCurrent
                            ? "border-[#0A4627] bg-emerald-50/50"
                            : isCompleted
                            ? "border-emerald-200 bg-white"
                            : "border-slate-100 bg-slate-50/50 opacity-60"
                        }`}
                      >
                        {isRejected ? (
                          <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                        ) : isCompleted || isCurrent ? (
                          <CheckCircle2
                            className={`h-5 w-5 shrink-0 ${
                              isCurrent ? "text-[#0A4627]" : "text-emerald-600"
                            }`}
                          />
                        ) : (
                          <Clock className="h-5 w-5 shrink-0 text-slate-400" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-900">
                            {isRejected ? "Ditolak" : step.label}
                          </p>
                        </div>
                        {isCurrent && (
                          <Badge className="bg-[#0A4627] text-white border-[#0A4627]">
                            Tahap Saat Ini
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Riwayat Pembaruan */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Riwayat Pembaruan Status
                </p>
                <div className="space-y-2.5 border-l-2 border-emerald-200 pl-4">
                  {result.timeline.map((log, i) => (
                    <div key={i} className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {APPLICATION_STATUS_CONFIG[log.to_status].label}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateTimeWib(log.created_at)}
                        </span>
                      </div>
                      {log.public_note && (
                        <p className="text-xs text-slate-600">
                          {log.public_note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Ada pertanyaan mengenai kelengkapan berkas atau jadwal survei?
                </p>
                <a
                  href={getAdminWaLink(
                    `Assalamu'alaikum Admin BAZNAS Sumut, saya ingin menanyakan progres/kelengkapan berkas untuk Kode Tiket ${result.ticket_code}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#EAF2E3] px-4 text-xs font-bold text-[#0A4627] hover:bg-[#DCE9D1] transition-colors shrink-0"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Tanya Admin via WhatsApp
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
