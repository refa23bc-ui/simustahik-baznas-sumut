import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { getApplicationDetail, requireActiveStaff } from "@/lib/queries/staff";
import { VerificationPanel } from "@/components/staff/VerificationPanel";

export const dynamic = "force-dynamic";

export default async function StaffApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [staff, detail] = await Promise.all([
    requireActiveStaff(),
    getApplicationDetail(id),
  ]);

  if (!detail) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/staff/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#0A4627]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        <a
          href={`/api/tickets/${detail.application.ticket_code}/pdf`}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Unduh Kartu Bukti PDF
        </a>
      </div>

      <VerificationPanel
        application={detail.application}
        initialChecklists={detail.checklists}
        logs={detail.logs}
        staffRole={staff.role}
      />
    </div>
  );
}
