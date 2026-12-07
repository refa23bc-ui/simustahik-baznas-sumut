"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  ApplicationSubmitSchema,
  TrackQuerySchema,
  type ApplicationSubmitInput,
  type TrackQueryInput,
} from "@/lib/validations/application";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { setTicketProofCookie } from "@/lib/utils/ticket-cookie";
import type { ActionResult, TrackApplicationResult } from "@/types/database";

export async function submitApplicationAction(
  rawInput: ApplicationSubmitInput
): Promise<ActionResult<{ ticket_code: string }>> {
  try {
    const allowed = await enforceRateLimit("submit", 5, 600);
    if (!allowed) {
      return {
        success: false,
        error:
          "Terlalu banyak percobaan pengiriman dari jaringan Anda. Silakan tunggu beberapa menit sebelum mencoba lagi.",
      };
    }

    const parsed = ApplicationSubmitSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: "Periksa kembali isian formulir Anda.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("create_application", {
      payload: parsed.data,
    });

    if (error || !data) {
      console.error("create_application RPC error:", error?.message);
      return {
        success: false,
        error:
          "Gagal menyimpan pengajuan bantuan. Pastikan program yang dipilih aktif dan coba lagi.",
      };
    }

    const ticketCode = (data as { ticket_code: string }).ticket_code;
    await setTicketProofCookie(ticketCode);

    return {
      success: true,
      data: { ticket_code: ticketCode },
    };
  } catch (err) {
    console.error("submitApplicationAction unexpected error:", err);
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat mengirim pengajuan. Silakan coba beberapa saat lagi.",
    };
  }
}

export async function trackApplicationAction(
  rawInput: TrackQueryInput
): Promise<ActionResult<TrackApplicationResult>> {
  try {
    const allowed = await enforceRateLimit("track", 10, 60);
    if (!allowed) {
      return {
        success: false,
        error:
          "Terlalu banyak percobaan pencarian. Silakan tunggu 1 menit sebelum mencoba kembali.",
      };
    }

    const parsed = TrackQuerySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        error: "Format Kode Tiket atau 4 digit terakhir NIK tidak valid.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      };
    }

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("track_application", {
      p_ticket_code: parsed.data.ticket_code,
      p_nik_last4: parsed.data.nik_last4,
    });

    if (error) {
      console.error("track_application RPC error:", error.message);
      return {
        success: false,
        error: "Gagal memeriksa status pengajuan. Silakan coba lagi.",
      };
    }

    if (!data) {
      return {
        success: false,
        error:
          "Data pengajuan tidak ditemukan. Pastikan Kode Tiket dan 4 digit terakhir NIK sesuai.",
      };
    }

    return {
      success: true,
      data: data as TrackApplicationResult,
    };
  } catch (err) {
    console.error("trackApplicationAction unexpected error:", err);
    return {
      success: false,
      error: "Terjadi kesalahan sistem saat melacak status.",
    };
  }
}
