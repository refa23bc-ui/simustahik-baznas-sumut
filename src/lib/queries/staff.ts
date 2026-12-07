import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  ApplicantCategory,
  ApplicationChecklistStatus,
  ApplicationStatus,
  ApplicationStatusLog,
  ApplicationWithProgram,
  ChecklistItem,
  Program,
  StaffProfile,
} from "@/types/database";

export async function requireActiveStaff(): Promise<StaffProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/staff/login");
  }

  const { data: profile, error } = await supabase
    .from("staff_profiles")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !profile) {
    await supabase.auth.signOut();
    redirect("/staff/login");
  }

  return profile as StaffProfile;
}

export interface DashboardFilterParams {
  q?: string;
  program?: string;
  category?: ApplicantCategory | "";
  status?: ApplicationStatus | "";
  startDate?: string;
  endDate?: string;
  regency?: string;
  page?: number;
}

export interface DashboardStats {
  totalApplications: number;
  waitingDocs: number;
  inSurveyOrVerified: number;
  approvedOrDisbursed: number;
  totalDisbursedAmount: number;
  pillarDistribution: Array<{ code: string; name: string; count: number }>;
  monthlyTrend: Array<{ month: string; submitted: number; approved: number }>;
  topRegencies: Array<{ regency: string; count: number; percent: number }>;
}

export async function getFilteredApplications(
  filters: DashboardFilterParams,
  paginate = true
): Promise<{ rows: ApplicationWithProgram[]; totalCount: number }> {
  const supabase = await createClient();
  const pageSize = 20;
  const page = Math.max(1, filters.page ?? 1);

  let query = supabase
    .from("applications")
    .select("*, programs(id, code, name)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.q && filters.q.trim()) {
    const term = filters.q.trim();
    query = query.or(
      `ticket_code.ilike.%${term}%,full_name.ilike.%${term}%,nik.ilike.%${term}%,institution_name.ilike.%${term}%`
    );
  }

  if (filters.program) {
    query = query.eq("program_id", filters.program);
  }

  if (filters.category) {
    query = query.eq("applicant_type", filters.category);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.regency) {
    query = query.eq("regency_city", filters.regency);
  }

  if (filters.startDate) {
    query = query.gte("created_at", `${filters.startDate}T00:00:00+07:00`);
  }

  if (filters.endDate) {
    query = query.lte("created_at", `${filters.endDate}T23:59:59+07:00`);
  }

  if (paginate) {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    query = query.range(from, to);
  } else {
    query = query.limit(5000);
  }

  const { data, count, error } = await query;
  if (error) {
    console.error("getFilteredApplications error:", error.message);
    return { rows: [], totalCount: 0 };
  }

  return {
    rows: (data ?? []) as ApplicationWithProgram[],
    totalCount: count ?? 0,
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [{ data: apps }, { data: programs }] = await Promise.all([
    supabase
      .from("applications")
      .select("status, program_id, regency_city, requested_amount, approved_amount, created_at"),
    supabase.from("programs").select("id, code, name").order("sort_order", { ascending: true }),
  ]);

  const allApps = apps ?? [];
  const allPrograms = (programs ?? []) as Pick<Program, "id" | "code" | "name">[];

  let waitingDocs = 0;
  let inSurveyOrVerified = 0;
  let approvedOrDisbursed = 0;
  let totalDisbursedAmount = 0;

  const programCounts = new Map<string, number>();
  const regencyCounts = new Map<string, number>();
  const monthMap = new Map<string, { submitted: number; approved: number }>();

  for (const app of allApps) {
    if (app.status === "MENUNGGU_BERKAS_FISIK") waitingDocs++;
    if (app.status === "BERKAS_LENGKAP" || app.status === "SURVEI_LAPANGAN")
      inSurveyOrVerified++;
    if (app.status === "DISETUJUI" || app.status === "DICAIRKAN") {
      approvedOrDisbursed++;
      totalDisbursedAmount += Number(app.approved_amount ?? app.requested_amount ?? 0);
    }

    programCounts.set(app.program_id, (programCounts.get(app.program_id) ?? 0) + 1);
    regencyCounts.set(app.regency_city, (regencyCounts.get(app.regency_city) ?? 0) + 1);

    const d = new Date(app.created_at);
    const monthKey = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      month: "short",
      year: "2-digit",
    }).format(d);
    const prev = monthMap.get(monthKey) ?? { submitted: 0, approved: 0 };
    prev.submitted += 1;
    if (app.status === "DISETUJUI" || app.status === "DICAIRKAN") {
      prev.approved += 1;
    }
    monthMap.set(monthKey, prev);
  }

  const pillarDistribution = allPrograms.map((p) => ({
    code: p.code,
    name: p.name,
    count: programCounts.get(p.id) ?? 0,
  }));

  const total = allApps.length || 1;
  const topRegencies = Array.from(regencyCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([regency, count]) => ({
      regency,
      count,
      percent: Math.round((count / total) * 100),
    }));

  const monthlyTrend = Array.from(monthMap.entries())
    .slice(-6)
    .map(([month, v]) => ({
      month,
      submitted: v.submitted,
      approved: v.approved,
    }));

  return {
    totalApplications: allApps.length,
    waitingDocs,
    inSurveyOrVerified,
    approvedOrDisbursed,
    totalDisbursedAmount,
    pillarDistribution,
    monthlyTrend,
    topRegencies,
  };
}

export async function getApplicationDetail(id: string): Promise<{
  application: ApplicationWithProgram;
  checklists: ApplicationChecklistStatus[];
  logs: Array<ApplicationStatusLog & { staff_profiles: { full_name: string } | null }>;
} | null> {
  const supabase = await createClient();

  const { data: app, error } = await supabase
    .from("applications")
    .select("*, programs(id, code, name)")
    .eq("id", id)
    .maybeSingle();

  if (error || !app) return null;

  const [{ data: checklists }, { data: logs }] = await Promise.all([
    supabase
      .from("application_checklist_statuses")
      .select("*")
      .eq("application_id", id)
      .order("is_mandatory_snapshot", { ascending: false }),
    supabase
      .from("application_status_logs")
      .select("*, staff_profiles(full_name)")
      .eq("application_id", id)
      .order("created_at", { ascending: true }),
  ]);

  return {
    application: app as ApplicationWithProgram,
    checklists: (checklists ?? []) as ApplicationChecklistStatus[],
    logs: (logs ?? []) as Array<
      ApplicationStatusLog & { staff_profiles: { full_name: string } | null }
    >,
  };
}

export async function getAllProgramsAndChecklistsForStaff(): Promise<
  Array<Program & { checklist_items: ChecklistItem[] }>
> {
  const supabase = await createClient();
  const [{ data: programs }, { data: items }] = await Promise.all([
    supabase.from("programs").select("*").order("sort_order", { ascending: true }),
    supabase.from("checklist_items").select("*").order("sort_order", { ascending: true }),
  ]);

  const allItems = (items ?? []) as ChecklistItem[];
  return ((programs ?? []) as Program[]).map((p) => ({
    ...p,
    checklist_items: allItems.filter((i) => i.program_id === p.id),
  }));
}
