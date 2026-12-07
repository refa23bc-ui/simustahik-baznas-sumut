import Link from "next/link";
import {
  CheckSquare,
  Download,
  Lock,
  MessageCircle,
  Search,
  Square,
} from "lucide-react";
import { getAuthorizedTicketProof } from "@/lib/queries/public";
import { getAdminWaLink } from "@/lib/constants/contact-config";
import { formatCurrency, formatDateTimeWib } from "@/lib/utils/format";
import { maskNik, maskWhatsapp } from "@/lib/utils/mask";
import { APPLICATION_STATUS_CONFIG } from "@/lib/constants/status-config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function BuktiTicketPage({
  params,
}: {
  params: Promise<{ ticketCode: string }>;
}) {
  const { ticketCode } = await params;
  const data = await getAuthorizedTicketProof(ticketCode);

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14">
        <Card className="text-center">
          <CardContent className="p-8 space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Akses Bukti Pengajuan Terbatas
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Demi melindungi privasi data pribadi (NIK & kontak), halaman Kartu
              Bukti Pengajuan hanya dapat diakses langsung dari perangkat yang
              baru melakukan pengiriman. Untuk memantau progres pengajuan Anda,
              gunakan halaman <strong>Cek Status</strong> dengan Kode Tiket + 4
              digit terakhir NIK.
            </p>
            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
              <Link
                href="/cek-status"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0A4627] px-5 text-sm font-semibold text-white hover:bg-[#08381F]"
              >
                <Search className="h-4 w-4" />
                Ke Halaman Cek Status
              </Link>
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { application, checklists } = data;
  const statusMeta = APPLICATION_STATUS_CONFIG[application.status];

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 space-y-6">
      {/* Banner Kode Tiket */}
      <div className="rounded-3xl bg-[#0A4627] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
              Pengajuan Berhasil Diterima
            </p>
            <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight sm:text-3xl tabular-nums">
              {application.ticket_code}
            </h1>
            <p className="mt-1 text-xs text-emerald-100">
              Didaftarkan pada {formatDateTimeWib(application.created_at)}
            </p>
          </div>

          <a
            href={`/api/tickets/${application.ticket_code}/pdf`}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#0A4627] hover:bg-emerald-50 transition-colors shrink-0"
          >
            <Download className="h-4 w-4" />
            Unduh Bukti PDF (A4)
          </a>
        </div>
      </div>

      {/* Ringkasan Pemohon */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>Ringkasan Data Pemohon</CardTitle>
          <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Kategori</dt>
              <dd className="font-semibold text-slate-900">
                {application.applicant_type}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Nama Pemohon / PJ</dt>
              <dd className="font-semibold text-slate-900">
                {application.full_name}
              </dd>
            </div>
            {application.applicant_type === "LEMBAGA" &&
              application.institution_name && (
                <div className="sm:col-span-2">
                  <dt className="text-xs text-slate-500">Lembaga</dt>
                  <dd className="font-semibold text-slate-900">
                    {application.institution_name} (
                    {application.applicant_position || "-"})
                  </dd>
                </div>
              )}
            <div>
              <dt className="text-xs text-slate-500">NIK (Disamarkan)</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {maskNik(application.nik)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">No. WhatsApp</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {maskWhatsapp(application.whatsapp_number)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Program Bantuan</dt>
              <dd className="font-semibold text-slate-900">
                {application.programs?.name} — {application.sub_program}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Nominal Pengajuan</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(application.requested_amount)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Checklist Berkas Fisik */}
      <Card>
        <CardHeader>
          <CardTitle>Checklist Berkas Fisik yang Harus Dibawa</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {checklists.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
            >
              {item.is_checked ? (
                <CheckSquare className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
              ) : (
                <Square className="h-5 w-5 shrink-0 text-slate-400 mt-0.5" />
              )}
              <div className="flex-1 text-sm">
                <span className="font-medium text-slate-900">
                  {item.item_title_snapshot}
                </span>
                <span
                  className={`ml-2 text-xs font-semibold ${
                    item.is_mandatory_snapshot
                      ? "text-[#0A4627]"
                      : "text-slate-500"
                  }`}
                >
                  {item.is_mandatory_snapshot ? "(Wajib)" : "(Opsional)"}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/cek-status"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Search className="h-4 w-4" />
            Cek Status Pengajuan
          </Link>
          <a
            href={getAdminWaLink(
              `Assalamu'alaikum Admin BAZNAS Sumut, saya ingin menanyakan kelengkapan berkas fisik untuk pengajuan dengan Kode Tiket ${application.ticket_code}.`
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-[#EAF2E3] px-5 text-sm font-semibold text-[#0A4627] hover:bg-[#DCE9D1]"
          >
            <MessageCircle className="h-4 w-4" />
            Tanya Admin via WhatsApp
          </a>
        </div>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-slate-600 hover:bg-slate-200/60"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
