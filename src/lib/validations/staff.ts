import { z } from "zod";

export const StaffLoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const StatusTransitionSchema = z
  .object({
    application_id: z.string().uuid(),
    to_status: z.enum([
      "MENUNGGU_BERKAS_FISIK",
      "BERKAS_LENGKAP",
      "SURVEI_LAPANGAN",
      "DISETUJUI",
      "DITOLAK",
      "DICAIRKAN",
    ]),
    internal_note: z.string().trim().max(1000).optional().or(z.literal("")),
    public_note: z.string().trim().max(500).optional().or(z.literal("")),
    approved_amount: z.coerce.number().int().nonnegative().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.to_status === "DISETUJUI") {
      if (!data.approved_amount || data.approved_amount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["approved_amount"],
          message: "Nominal disetujui wajib diisi dan lebih dari 0",
        });
      }
      if (!data.internal_note || data.internal_note.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["internal_note"],
          message: "Catatan persetujuan internal wajib diisi",
        });
      }
    }
    if (data.to_status === "DITOLAK") {
      if (!data.internal_note || data.internal_note.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["internal_note"],
          message: "Catatan penolakan internal wajib diisi",
        });
      }
      if (!data.public_note || data.public_note.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["public_note"],
          message: "Alasan penolakan untuk pemohon wajib diisi",
        });
      }
    }
    if (data.to_status === "DICAIRKAN") {
      if (!data.internal_note || data.internal_note.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["internal_note"],
          message: "Referensi / catatan pencairan wajib diisi",
        });
      }
    }
  });

export const ChecklistItemSchema = z.object({
  id: z.string().uuid().optional(),
  program_id: z.string().uuid(),
  title: z.string().trim().min(3, "Judul syarat minimal 3 karakter").max(200),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  applicant_type: z.enum(["ALL", "PERORANGAN", "LEMBAGA"]),
  is_mandatory: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
});

export const ProgramUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(1000),
  sub_programs: z.array(z.string().trim().min(2)).min(1, "Minimal 1 sub-program"),
  is_active: z.boolean(),
});
