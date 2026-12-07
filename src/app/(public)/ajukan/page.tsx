import { getActiveProgramsWithChecklists } from "@/lib/queries/public";
import { ApplicationForm } from "@/components/public/ApplicationForm";

export const dynamic = "force-dynamic";

export default async function AjukanPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string }>;
}) {
  const params = await searchParams;
  const programs = await getActiveProgramsWithChecklists();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Formulir Pengajuan Bantuan Mustahik
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Lengkapi data di bawah ini untuk mendapatkan Kode Tiket dan Kartu
          Bukti Pengajuan beserta daftar berkas fisik yang harus dibawa.
        </p>
      </div>

      {programs.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-600">
          Belum ada program bantuan aktif yang tersedia saat ini.
        </div>
      ) : (
        <ApplicationForm
          programs={programs}
          initialProgramCode={params.program}
        />
      )}
    </div>
  );
}
