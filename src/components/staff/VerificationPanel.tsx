"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Save,
  ShieldAlert,
} from "lucide-react";
import {
  APPLICATION_STATUS_CONFIG,
  canTransitionStatus,
} from "@/lib/constants/status-config";
import {
  saveChecklistProgressAction,
  transitionStatusAction,
} from "@/lib/actions/staff";
import { formatCurrency, formatDateTimeWib } from "@/lib/utils/format";
import { toWaMeNumber } from "@/lib/utils/mask";
import type {
  ApplicationChecklistStatus,
  ApplicationStatus,
  ApplicationStatusLog,
  ApplicationWithProgram,
  StaffRole,
} from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface VerificationPanelProps {
  application: ApplicationWithProgram;
  initialChecklists: ApplicationChecklistStatus[];
  logs: Array<ApplicationStatusLog & { staff_profiles: { full_name: string } | null }>;
  staffRole: StaffRole;
}

const ALL_STATUSES: ApplicationStatus[] = [
  "MENUNGGU_BERKAS_FISIK",
  "BERKAS_LENGKAP",
  "SURVEI_LAPANGAN",
  "DISETUJUI",
  "DITOLAK",
  "DICAIRKAN",
];

export function VerificationPanel({
  application,
  initialChecklists,
  logs,
  staffRole,
}: VerificationPanelProps) {
  const router = useRouter();

  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const c of initialChecklists) {
      map[c.id] = c.is_checked;
    }
    return map;
  });

  const [savingChecklist, setSavingChecklist] = useState(false);
  const [checklistMsg, setChecklistMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [targetStatus, setTargetStatus] = useState<ApplicationStatus>(
    application.status
  );
  const [internalNote, setInternalNote] = useState("");
  const [publicNote, setPublicNote] = useState("");
  const [approvedAmount, setApprovedAmount] = useState<number>(
    application.approved_amount ?? application.requested_amount
  );
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const mandatoryStats = useMemo(() => {
    const mandatory = initialChecklists.filter((c) => c.is_mandatory_snapshot);
    const checked = mandatory.filter((c) => checkedMap[c.id]);
    return {
      total: mandatory.length,
      checked: checked.length,
      complete: checked.length === mandatory.length,
    };
  }, [initialChecklists, checkedMap]);

  const availableTransitions = useMemo(() => {
    return ALL_STATUSES.filter(
      (s) =>
        canTransitionStatus({
          from: application.status,
          to: s,
          role: staffRole,
          isMandatoryChecklistComplete: mandatoryStats.complete,
        }).allowed
    );
  }, [application.status, staffRole, mandatoryStats.complete]);

  const handleSaveChecklist = async () => {
    setChecklistMsg(null);
    setSavingChecklist(true);
    const updates = initialChecklists.map((c) => ({
      id: c.id,
      is_checked: Boolean(checkedMap[c.id]),
    }));

    const res = await saveChecklistProgressAction(application.id, updates);
    setSavingChecklist(false);

    if (!res.success) {
      setChecklistMsg({ type: "err", text: res.error });
      return;
    }
    setChecklistMsg({
      type: "ok",
      text: "Progres checklist berkas fisik berhasil disimpan.",
    });
    router.refresh();
  };

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const check = canTransitionStatus({
      from: application.status,
      to: targetStatus,
      role: staffRole,
      isMandatoryChecklistComplete: mandatoryStats.complete,
    });
    if (!check.allowed) {
      setStatusMsg({
        type: "err",
        text: check.reason ?? "Transisi tidak diizinkan.",
      });
      return;
    }

    setSavingStatus(true);
    // Save checklist first if user toggled anything before transitioning
    await saveChecklistProgressAction(
      application.id,
      initialChecklists.map((c) => ({
        id: c.id,
        is_checked: Boolean(checkedMap[c.id]),
      }))
    );

    const res = await transitionStatusAction({
      application_id: application.id,
      to_status: targetStatus,
      internal_note: internalNote,
      public_note: publicNote,
      approved_amount:
        targetStatus === "DISETUJUI" ? approvedAmount : undefined,
    });
    setSavingStatus(false);

    if (!res.success) {
      setStatusMsg({ type: "err", text: res.error });
      return;
    }

    setInternalNote("");
    setPublicNote("");
    setStatusMsg({
      type: "ok",
      text: `Status berhasil diperbarui ke ${APPLICATION_STATUS_CONFIG[targetStatus].label}.`,
    });
    router.refresh();
  };

  const statusMeta = APPLICATION_STATUS_CONFIG[application.status];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left Column: Applicant Details + Checklist */}
      <div className="space-y-5 lg:col-span-7">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-bold text-[#0A4627] tabular-nums">
                {application.ticket_code}
              </p>
              <CardTitle className="mt-1 text-xl">
                {application.applicant_type === "LEMBAGA" &&
                application.institution_name
                  ? application.institution_name
                  : application.full_name}
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {application.programs?.name} — {application.sub_program} (
                {application.applicant_type})
              </p>
            </div>
            <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
          </CardHeader>

          <CardContent className="space-y-4">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Nama Pemohon / PJ</dt>
                <dd className="font-semibold text-slate-900">
                  {application.full_name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">NIK Lengkap</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {application.nik}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">WhatsApp</dt>
                <dd className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {application.whatsapp_number}
                  </span>
                  <a
                    href={`https://wa.me/${toWaMeNumber(application.whatsapp_number)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-[#0A4627] hover:bg-emerald-200"
                  >
                    <MessageCircle className="h-3 w-3" />
                    Chat WA
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Nominal Pengajuan</dt>
                <dd className="font-mono font-bold text-[#0A4627] tabular-nums">
                  {formatCurrency(application.requested_amount)}
                </dd>
              </div>
              {application.approved_amount != null && (
                <div>
                  <dt className="text-xs text-slate-500">Nominal Disetujui</dt>
                  <dd className="font-mono font-bold text-emerald-700 tabular-nums">
                    {formatCurrency(application.approved_amount)}
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Alamat Domisili</dt>
                <dd className="text-slate-800">
                  {application.address_detail}, Kel/Desa {application.village},
                  Kec. {application.district}, {application.regency_city}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Deskripsi Kebutuhan</dt>
                <dd className="mt-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed">
                  {application.need_description}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Checklist Berkas Fisik */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Verifikasi Checklist Berkas Fisik</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {mandatoryStats.checked} dari {mandatoryStats.total} berkas
                wajib terpenuhi
              </p>
            </div>
            <Badge
              className={
                mandatoryStats.complete
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-amber-100 text-amber-800 border-amber-200"
              }
            >
              {mandatoryStats.complete ? "Wajib Lengkap" : "Belum Lengkap"}
            </Badge>
          </CardHeader>

          <CardContent className="space-y-3">
            {initialChecklists.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedMap[item.id])}
                  onChange={(e) =>
                    setCheckedMap((prev) => ({
                      ...prev,
                      [item.id]: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#0A4627] rounded"
                />
                <div className="flex-1 text-sm">
                  <p className="font-medium text-slate-900">
                    {item.item_title_snapshot}
                    <span
                      className={`ml-2 text-xs font-semibold ${
                        item.is_mandatory_snapshot
                          ? "text-[#0A4627]"
                          : "text-slate-400"
                      }`}
                    >
                      {item.is_mandatory_snapshot ? "(Wajib)" : "(Opsional)"}
                    </span>
                  </p>
                  {item.checked_at && (
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Dicentang pada {formatDateTimeWib(item.checked_at)}
                    </p>
                  )}
                </div>
              </label>
            ))}

            {checklistMsg && (
              <div
                className={`flex items-center gap-2 rounded-xl p-3 text-xs ${
                  checklistMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}
              >
                {checklistMsg.type === "ok" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{checklistMsg.text}</span>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={handleSaveChecklist}
              disabled={savingChecklist}
              className="w-full sm:w-auto"
            >
              {savingChecklist ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan Progres Checklist
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Status Transition + Audit Log */}
      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader>
            <CardTitle>Pembaruan Status SOP</CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Role Anda: <strong>{staffRole}</strong>
            </p>
          </CardHeader>
          <CardContent>
            {availableTransitions.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
                <p>
                  {!mandatoryStats.complete &&
                  application.status === "MENUNGGU_BERKAS_FISIK"
                    ? "Centang seluruh berkas fisik wajib terlebih dahulu untuk melanjutkan ke tahap Berkas Lengkap."
                    : "Tidak ada transisi status lanjutan yang tersedia untuk role Anda atau status saat ini sudah final."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleTransition} className="space-y-4">
                <div>
                  <Label htmlFor="to_status">Ubah Status Menjadi</Label>
                  <Select
                    id="to_status"
                    value={targetStatus}
                    onChange={(e) =>
                      setTargetStatus(e.target.value as ApplicationStatus)
                    }
                  >
                    <option value={application.status}>
                      -- Pilih Status Tujuan --
                    </option>
                    {availableTransitions.map((st) => (
                      <option key={st} value={st}>
                        {APPLICATION_STATUS_CONFIG[st].label}
                      </option>
                    ))}
                  </Select>
                </div>

                {targetStatus === "DISETUJUI" && (
                  <div>
                    <Label htmlFor="approved_amount">
                      Nominal Disetujui (Rp)
                    </Label>
                    <Input
                      id="approved_amount"
                      type="number"
                      min={1}
                      value={approvedAmount}
                      onChange={(e) =>
                        setApprovedAmount(Number(e.target.value))
                      }
                      className="font-mono tabular-nums"
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="internal_note">
                    Catatan Verifikator / Hasil Survei (Internal)
                  </Label>
                  <Textarea
                    id="internal_note"
                    rows={3}
                    placeholder="Catat hasil verifikasi, survei lapangan, atau referensi pencairan..."
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="public_note">
                    Catatan Publik untuk Pemohon (Opsional / Wajib saat Tolak)
                  </Label>
                  <Textarea
                    id="public_note"
                    rows={2}
                    placeholder="Tampil di halaman Cek Status pemohon..."
                    value={publicNote}
                    onChange={(e) => setPublicNote(e.target.value)}
                  />
                </div>

                {statusMsg && (
                  <div
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                      statusMsg.type === "ok"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-rose-50 text-rose-800 border border-rose-200"
                    }`}
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{statusMsg.text}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={
                    savingStatus || targetStatus === application.status
                  }
                  className="w-full"
                >
                  {savingStatus ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan Status...
                    </>
                  ) : (
                    "Simpan Perubahan Status"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Audit Log */}
        <Card>
          <CardHeader>
            <CardTitle>Audit Log Riwayat Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 border-l-2 border-emerald-200 pl-4">
              {logs.map((log) => (
                <div key={log.id} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {APPLICATION_STATUS_CONFIG[log.to_status].label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDateTimeWib(log.created_at)}
                    </span>
                  </div>
                  {log.staff_profiles?.full_name && (
                    <p className="text-[11px] font-medium text-emerald-700">
                      Oleh: {log.staff_profiles.full_name}
                    </p>
                  )}
                  {log.internal_note && (
                    <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-700">
                      <span className="font-semibold">Internal:</span>{" "}
                      {log.internal_note}
                    </p>
                  )}
                  {log.public_note && (
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold">Publik:</span>{" "}
                      {log.public_note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
