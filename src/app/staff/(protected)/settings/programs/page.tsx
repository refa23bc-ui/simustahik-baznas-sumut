import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import {
  getAllProgramsAndChecklistsForStaff,
  requireActiveStaff,
} from "@/lib/queries/staff";
import { MasterProgramsEditor } from "@/components/staff/MasterProgramsEditor";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function StaffProgramsSettingsPage() {
  const staff = await requireActiveStaff();

  if (staff.role !== "ADMIN") {
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            Akses Ditolak (Khusus Admin)
          </h1>
          <p className="text-sm text-slate-600">
            Halaman pengelolaan Master Program & Checklist hanya dapat diakses
            oleh pengguna dengan role ADMIN.
          </p>
          <Link
            href="/staff/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0A4627] px-4 text-xs font-semibold text-white"
          >
            Kembali ke Dashboard
          </Link>
        </CardContent>
      </Card>
    );
  }

  const programs = await getAllProgramsAndChecklistsForStaff();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Master Program & Checklist Berkas Fisik
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Kelola daftar syarat dokumen fisik untuk masing-masing 5 Pilar
          Program BAZNAS Sumut secara dinamis.
        </p>
      </div>

      <MasterProgramsEditor programs={programs} />
    </div>
  );
}
