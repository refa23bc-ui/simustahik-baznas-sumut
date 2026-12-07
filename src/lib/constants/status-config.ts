import type { ApplicationStatus, StaffRole } from "@/types/database";

export interface StatusMeta {
  label: string;
  shortLabel: string;
  badgeClass: string;
  description: string;
}

export const APPLICATION_STATUS_CONFIG: Record<ApplicationStatus, StatusMeta> = {
  MENUNGGU_BERKAS_FISIK: {
    label: "Menunggu Berkas Fisik",
    shortLabel: "Menunggu Berkas",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Pemohon diminta membawa kartu bukti dan berkas fisik ke kantor BAZNAS Sumut.",
  },
  BERKAS_LENGKAP: {
    label: "Berkas Lengkap / Verifikasi",
    shortLabel: "Berkas Lengkap",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    description: "Berkas fisik telah diterima lengkap dan sedang diverifikasi staf.",
  },
  SURVEI_LAPANGAN: {
    label: "Survei Lapangan",
    shortLabel: "Survei",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Tim BAZNAS Sumut melakukan peninjauan/verifikasi lapangan.",
  },
  DISETUJUI: {
    label: "Disetujui",
    shortLabel: "Disetujui",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Permohonan telah disetujui dan menunggu proses pencairan.",
  },
  DITOLAK: {
    label: "Ditolak",
    shortLabel: "Ditolak",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Permohonan belum dapat disetujui.",
  },
  DICAIRKAN: {
    label: "Dicairkan",
    shortLabel: "Dicairkan",
    badgeClass: "bg-[#0A4627] text-white border-[#0A4627]",
    description: "Bantuan telah disalurkan kepada mustahik.",
  },
};

export const SOP_TIMELINE_STEPS: Array<{
  key: string;
  label: string;
  statuses: ApplicationStatus[];
}> = [
  { key: "SUBMIT", label: "Menunggu Berkas Fisik", statuses: ["MENUNGGU_BERKAS_FISIK"] },
  { key: "VERIFIED", label: "Berkas Lengkap", statuses: ["BERKAS_LENGKAP"] },
  { key: "SURVEY", label: "Survei Lapangan", statuses: ["SURVEI_LAPANGAN"] },
  { key: "DECISION", label: "Disetujui / Ditolak", statuses: ["DISETUJUI", "DITOLAK"] },
  { key: "DISBURSED", label: "Dicairkan", statuses: ["DICAIRKAN"] },
];

export interface TransitionCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Pure State Machine validator matching PostgreSQL transition_application_status RPC.
 */
export function canTransitionStatus(params: {
  from: ApplicationStatus;
  to: ApplicationStatus;
  role: StaffRole;
  isMandatoryChecklistComplete: boolean;
}): TransitionCheckResult {
  const { from, to, role, isMandatoryChecklistComplete } = params;

  if (from === to) {
    return { allowed: false, reason: "Status tujuan sama dengan status saat ini." };
  }

  if (from === "MENUNGGU_BERKAS_FISIK" && to === "BERKAS_LENGKAP") {
    if (!isMandatoryChecklistComplete) {
      return {
        allowed: false,
        reason: "Semua berkas fisik wajib harus dicentang sebelum menandai Berkas Lengkap.",
      };
    }
    return { allowed: true };
  }

  if (from === "BERKAS_LENGKAP" && to === "SURVEI_LAPANGAN") {
    return { allowed: true };
  }

  if ((from === "BERKAS_LENGKAP" || from === "SURVEI_LAPANGAN") && to === "DISETUJUI") {
    if (role !== "ADMIN") {
      return { allowed: false, reason: "Hanya ADMIN yang dapat menyetujui pengajuan." };
    }
    return { allowed: true };
  }

  if (
    (from === "MENUNGGU_BERKAS_FISIK" || from === "BERKAS_LENGKAP" || from === "SURVEI_LAPANGAN") &&
    to === "DITOLAK"
  ) {
    if (role !== "ADMIN") {
      return { allowed: false, reason: "Hanya ADMIN yang dapat menolak pengajuan." };
    }
    return { allowed: true };
  }

  if (from === "DISETUJUI" && to === "DICAIRKAN") {
    if (role !== "ADMIN") {
      return { allowed: false, reason: "Hanya ADMIN yang dapat menandai pencairan dana." };
    }
    return { allowed: true };
  }

  return {
    allowed: false,
    reason: `Transisi dari ${APPLICATION_STATUS_CONFIG[from].label} ke ${APPLICATION_STATUS_CONFIG[to].label} tidak diizinkan.`,
  };
}
