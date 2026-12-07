"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireActiveStaff } from "@/lib/queries/staff";
import {
  ChecklistItemSchema,
  ProgramUpdateSchema,
  StaffLoginSchema,
  StatusTransitionSchema,
} from "@/lib/validations/staff";
import type { ActionResult } from "@/types/database";

export async function staffLoginAction(rawInput: {
  email: string;
  password: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = StaffLoginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: "Email atau password tidak valid.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      success: false,
      error: "Email atau password salah.",
    };
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("id, is_active")
    .eq("id", data.user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!profile) {
    await supabase.auth.signOut();
    return {
      success: false,
      error: "Akun Anda belum terdaftar sebagai staf aktif.",
    };
  }

  return { success: true, data: { redirectTo: "/staff/dashboard" } };
}

export async function staffLogoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/staff/login");
}

export async function saveChecklistProgressAction(
  applicationId: string,
  updates: Array<{ id: string; is_checked: boolean }>
): Promise<ActionResult<null>> {
  try {
    await requireActiveStaff();
    const supabase = await createClient();

    for (const item of updates) {
      const { error } = await supabase
        .from("application_checklist_statuses")
        .update({ is_checked: item.is_checked })
        .eq("id", item.id)
        .eq("application_id", applicationId);

      if (error) {
        console.error("saveChecklistProgress error:", error.message);
        return {
          success: false,
          error: "Gagal menyimpan progres checklist berkas.",
        };
      }
    }

    revalidatePath(`/staff/applications/${applicationId}`);
    return { success: true, data: null };
  } catch (err) {
    console.error("saveChecklistProgressAction unexpected:", err);
    return { success: false, error: "Terjadi kesalahan saat menyimpan checklist." };
  }
}

export async function transitionStatusAction(
  rawInput: unknown
): Promise<ActionResult<null>> {
  try {
    await requireActiveStaff();
    const parsed = StatusTransitionSchema.safeParse(rawInput);

    if (!parsed.success) {
      return {
        success: false,
        error: "Periksa kembali isian transisi status.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const supabase = await createClient();
    const { error } = await supabase.rpc("transition_application_status", {
      p_application_id: parsed.data.application_id,
      p_to_status: parsed.data.to_status,
      p_internal_note: parsed.data.internal_note || null,
      p_public_note: parsed.data.public_note || null,
      p_approved_amount:
        parsed.data.to_status === "DISETUJUI"
          ? parsed.data.approved_amount ?? null
          : null,
    });

    if (error) {
      console.error("transition_application_status RPC error:", error.message);
      return {
        success: false,
        error: error.message || "Gagal memperbarui status pengajuan.",
      };
    }

    revalidatePath(`/staff/applications/${parsed.data.application_id}`);
    revalidatePath("/staff/dashboard");
    return { success: true, data: null };
  } catch (err) {
    console.error("transitionStatusAction unexpected:", err);
    return { success: false, error: "Terjadi kesalahan sistem saat mengubah status." };
  }
}

export async function upsertChecklistItemAction(
  rawInput: unknown
): Promise<ActionResult<null>> {
  try {
    const staff = await requireActiveStaff();
    if (staff.role !== "ADMIN") {
      return { success: false, error: "Akses ditolak: khusus ADMIN." };
    }

    const parsed = ChecklistItemSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: "Data syarat checklist tidak valid.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const supabase = await createClient();
    const payload = {
      program_id: parsed.data.program_id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      applicant_type: parsed.data.applicant_type,
      is_mandatory: parsed.data.is_mandatory,
      is_active: parsed.data.is_active,
      sort_order: parsed.data.sort_order,
    };

    const { error } = parsed.data.id
      ? await supabase
          .from("checklist_items")
          .update(payload)
          .eq("id", parsed.data.id)
      : await supabase.from("checklist_items").insert(payload);

    if (error) {
      console.error("upsertChecklistItem error:", error.message);
      return { success: false, error: "Gagal menyimpan item checklist." };
    }

    revalidatePath("/staff/settings/programs");
    revalidatePath("/");
    revalidatePath("/ajukan");
    return { success: true, data: null };
  } catch (err) {
    console.error("upsertChecklistItemAction unexpected:", err);
    return { success: false, error: "Terjadi kesalahan sistem." };
  }
}

export async function deleteChecklistItemAction(
  id: string
): Promise<ActionResult<null>> {
  try {
    const staff = await requireActiveStaff();
    if (staff.role !== "ADMIN") {
      return { success: false, error: "Akses ditolak: khusus ADMIN." };
    }

    const supabase = await createClient();
    const { error } = await supabase.from("checklist_items").delete().eq("id", id);

    if (error) {
      console.error("deleteChecklistItem error:", error.message);
      return { success: false, error: "Gagal menghapus item checklist." };
    }

    revalidatePath("/staff/settings/programs");
    revalidatePath("/");
    revalidatePath("/ajukan");
    return { success: true, data: null };
  } catch (err) {
    console.error("deleteChecklistItemAction unexpected:", err);
    return { success: false, error: "Terjadi kesalahan sistem." };
  }
}

export async function updateProgramAction(
  rawInput: unknown
): Promise<ActionResult<null>> {
  try {
    const staff = await requireActiveStaff();
    if (staff.role !== "ADMIN") {
      return { success: false, error: "Akses ditolak: khusus ADMIN." };
    }

    const parsed = ProgramUpdateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { success: false, error: "Data program tidak valid." };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("programs")
      .update({
        name: parsed.data.name,
        description: parsed.data.description,
        sub_programs: parsed.data.sub_programs,
        is_active: parsed.data.is_active,
      })
      .eq("id", parsed.data.id);

    if (error) {
      console.error("updateProgram error:", error.message);
      return { success: false, error: "Gagal memperbarui program." };
    }

    revalidatePath("/staff/settings/programs");
    revalidatePath("/");
    revalidatePath("/ajukan");
    return { success: true, data: null };
  } catch (err) {
    console.error("updateProgramAction unexpected:", err);
    return { success: false, error: "Terjadi kesalahan sistem." };
  }
}
