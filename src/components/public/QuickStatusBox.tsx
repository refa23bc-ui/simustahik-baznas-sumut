"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, Search } from "lucide-react";
import { trackApplicationAction } from "@/lib/actions/public";
import { APPLICATION_STATUS_CONFIG } from "@/lib/constants/status-config";
import { formatDateTimeWib } from "@/lib/utils/format";
import type { TrackApplicationResult } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export function QuickStatusBox() {
  const [ticketCode, setTicketCode] = useState("");
  const [nikLast4, setNikLast4] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackApplicationResult | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    const res = await trackApplicationAction({
      ticket_code: ticketCode,
      nik_last4: nikLast4,
    });
    setLoading(false);

    if (!res.success) {
      setError(res.error);
      return;
    }
    setResult(res.data);
  };

  return (
    <div className="rounded-2xl border border-[#DCE5D5] bg-white p-5 sm:p-6 shadow-sm space-y-4">
      <div className="border-b border-slate-100 pb-3">
        <h2 className="text-base font-bold text-slate-900">
          Cek Status Tiket Cepat
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Sudah pernah mendaftar? Masukkan Kode Tiket dan 4 digit terakhir NIK
          Anda.
        </p>
      </div>

      <form onSubmit={handleCheck} className="space-y-3.5" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="quick_ticket_code">Kode Tiket</Label>
            <Input
              id="quick_ticket_code"
              placeholder="BZN-2026-0001"
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value)}
              className="font-mono uppercase tabular-nums"
              required
            />
          </div>
          <div>
            <Label htmlFor="quick_nik_last4">4 Digit Terakhir NIK</Label>
            <Input
              id="quick_nik_last4"
              inputMode="numeric"
              maxLength={4}
              placeholder="0004"
              value={nikLast4}
              onChange={(e) => setNikLast4(e.target.value)}
              className="font-mono tabular-nums"
              required
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memeriksa...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Cek Status Tiket
            </>
          )}
        </Button>
      </form>

      {result && (
        <div className="rounded-xl bg-[#EAF2E3] p-4 space-y-2 border border-[#D4E2C9]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[#0A4627] tabular-nums">
              {result.ticket_code}
            </span>
            <Badge
              className={APPLICATION_STATUS_CONFIG[result.status].badgeClass}
            >
              {APPLICATION_STATUS_CONFIG[result.status].label}
            </Badge>
          </div>
          <p className="text-sm font-bold text-slate-900">
            {result.display_name}
          </p>
          <p className="text-xs text-slate-700">
            {result.program_name} • Berkas wajib:{" "}
            {result.checklist_summary.checked_mandatory}/
            {result.checklist_summary.total_mandatory} lengkap
          </p>
          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="text-slate-600">
              Update: {formatDateTimeWib(result.updated_at)}
            </span>
            <Link
              href="/cek-status"
              className="inline-flex items-center gap-1 font-bold text-[#0A4627] hover:underline"
            >
              Detail Timeline
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
