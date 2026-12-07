export type ApplicantCategory = "PERORANGAN" | "LEMBAGA";
export type ChecklistScope = "ALL" | "PERORANGAN" | "LEMBAGA";
export type ApplicationStatus =
  | "MENUNGGU_BERKAS_FISIK"
  | "BERKAS_LENGKAP"
  | "SURVEI_LAPANGAN"
  | "DISETUJUI"
  | "DITOLAK"
  | "DICAIRKAN";
export type StaffRole = "VERIFIKATOR" | "ADMIN";

export interface Program {
  id: string;
  code: string;
  name: string;
  pillar_slug: string;
  description: string;
  sub_programs: string[];
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  program_id: string;
  title: string;
  description: string | null;
  applicant_type: ChecklistScope;
  is_mandatory: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface StaffProfile {
  id: string;
  full_name: string;
  email: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

export interface Application {
  id: string;
  ticket_code: string;
  program_id: string;
  sub_program: string;
  applicant_type: ApplicantCategory;
  full_name: string;
  nik: string;
  whatsapp_number: string;
  regency_city: string;
  district: string;
  village: string;
  address_detail: string;
  institution_name: string | null;
  institution_type: string | null;
  applicant_position: string | null;
  institution_permit_no: string | null;
  requested_amount: number;
  approved_amount: number | null;
  need_description: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ApplicationWithProgram extends Application {
  programs: Pick<Program, "id" | "code" | "name"> | null;
}

export interface ApplicationChecklistStatus {
  id: string;
  application_id: string;
  checklist_item_id: string | null;
  item_title_snapshot: string;
  is_mandatory_snapshot: boolean;
  is_checked: boolean;
  checked_by: string | null;
  checked_at: string | null;
}

export interface ApplicationStatusLog {
  id: string;
  application_id: string;
  from_status: ApplicationStatus | null;
  to_status: ApplicationStatus;
  internal_note: string | null;
  public_note: string | null;
  changed_by: string | null;
  created_at: string;
}

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

export interface TrackApplicationResult {
  ticket_code: string;
  applicant_type: ApplicantCategory;
  display_name: string;
  program_name: string;
  sub_program: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  checklist_summary: {
    total_items: number;
    checked_items: number;
    total_mandatory: number;
    checked_mandatory: number;
  };
  timeline: Array<{
    to_status: ApplicationStatus;
    public_note: string | null;
    created_at: string;
  }>;
}
