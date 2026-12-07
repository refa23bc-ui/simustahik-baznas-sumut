import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyTicketProofCookie } from "@/lib/utils/ticket-cookie";
import type {
  ApplicationChecklistStatus,
  ApplicationWithProgram,
  ChecklistItem,
  Program,
} from "@/types/database";

export interface ProgramWithChecklists extends Program {
  checklist_items: ChecklistItem[];
}

export async function getActiveProgramsWithChecklists(): Promise<ProgramWithChecklists[]> {
  const supabase = await createClient();

  const { data: programs, error: progErr } = await supabase
    .from("programs")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (progErr || !programs) {
    console.error("Failed to fetch programs:", progErr?.message);
    return [];
  }

  const { data: items, error: itemErr } = await supabase
    .from("checklist_items")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (itemErr) {
    console.error("Failed to fetch checklist_items:", itemErr.message);
  }

  const allItems = (items ?? []) as ChecklistItem[];

  return (programs as Program[]).map((prog) => ({
    ...prog,
    checklist_items: allItems.filter((ci) => ci.program_id === prog.id),
  }));
}

export interface TicketProofData {
  application: ApplicationWithProgram;
  checklists: ApplicationChecklistStatus[];
}

/**
 * Loads ticket proof ONLY if caller holds a valid HMAC-signed proof cookie for `ticketCode`
 * OR is an authenticated active staff member.
 */
export async function getAuthorizedTicketProof(
  ticketCode: string
): Promise<TicketProofData | null> {
  const normalizedCode = ticketCode.trim().toUpperCase();
  const hasCookie = await verifyTicketProofCookie(normalizedCode);

  let isStaff = false;
  if (!hasCookie) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("staff_profiles")
        .select("id, is_active")
        .eq("id", user.id)
        .eq("is_active", true)
        .maybeSingle();
      isStaff = Boolean(profile);
    }
  }

  if (!hasCookie && !isStaff) {
    return null;
  }

  const admin = createAdminClient();
  const { data: app, error: appErr } = await admin
    .from("applications")
    .select("*, programs(id, code, name)")
    .eq("ticket_code", normalizedCode)
    .maybeSingle();

  if (appErr || !app) {
    return null;
  }

  const { data: checklists } = await admin
    .from("application_checklist_statuses")
    .select("*")
    .eq("application_id", app.id)
    .order("is_mandatory_snapshot", { ascending: false });

  return {
    application: app as ApplicationWithProgram,
    checklists: (checklists ?? []) as ApplicationChecklistStatus[],
  };
}
