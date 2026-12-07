import { StatusTracker } from "@/components/public/StatusTracker";

export default function CekStatusPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Cek Status Pengajuan Bantuan
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pantau progres verifikasi berkas fisik, survei lapangan, hingga
          pencairan bantuan menggunakan Kode Tiket dan 4 digit terakhir NIK
          Anda.
        </p>
      </div>

      <StatusTracker />
    </div>
  );
}
