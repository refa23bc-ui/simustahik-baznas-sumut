import { z } from "zod";
import { SUMUT_REGENCIES } from "@/lib/constants/sumut-regions";

export const ApplicationSubmitSchema = z
  .object({
    program_id: z.string().uuid("Pilih salah satu program bantuan"),
    sub_program: z.string().trim().min(2, "Pilih sub-program bantuan"),
    applicant_type: z.enum(["PERORANGAN", "LEMBAGA"]),
    full_name: z
      .string()
      .trim()
      .min(3, "Nama lengkap minimal 3 karakter")
      .max(120, "Nama terlalu panjang"),
    nik: z
      .string()
      .trim()
      .regex(/^[0-9]{16}$/, "NIK wajib tepat 16 digit angka"),
    whatsapp_number: z
      .string()
      .trim()
      .regex(
        /^(08|628)[0-9]{8,13}$/,
        "Nomor WhatsApp tidak valid (contoh: 081234567890)"
      ),
    regency_city: z.enum(SUMUT_REGENCIES, {
      errorMap: () => ({ message: "Pilih Kabupaten/Kota di Provinsi Sumatera Utara" }),
    }),
    district: z.string().trim().min(2, "Kecamatan wajib diisi").max(100),
    village: z.string().trim().min(2, "Kelurahan/Desa wajib diisi").max(100),
    address_detail: z
      .string()
      .trim()
      .min(5, "Alamat lengkap wajib diisi (Jalan/Dusun/RT/RW)")
      .max(500),
    institution_name: z.string().trim().max(150).optional().or(z.literal("")),
    institution_type: z.string().trim().max(100).optional().or(z.literal("")),
    applicant_position: z.string().trim().max(100).optional().or(z.literal("")),
    institution_permit_no: z.string().trim().max(100).optional().or(z.literal("")),
    requested_amount: z.coerce
      .number()
      .int("Nominal harus bilangan bulat")
      .positive("Nominal kebutuhan harus lebih dari Rp 0")
      .max(1_000_000_000, "Nominal maksimal Rp 1.000.000.000"),
    need_description: z
      .string()
      .trim()
      .min(20, "Jelaskan kebutuhan bantuan minimal 20 karakter")
      .max(1000, "Deskripsi maksimal 1000 karakter"),
  })
  .superRefine((data, ctx) => {
    if (data.applicant_type === "LEMBAGA") {
      if (!data.institution_name || data.institution_name.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["institution_name"],
          message: "Nama lembaga/kelompok wajib diisi (minimal 3 karakter)",
        });
      }
      if (!data.institution_type || data.institution_type.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["institution_type"],
          message: "Jenis lembaga wajib dipilih/diisi",
        });
      }
      if (!data.applicant_position || data.applicant_position.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["applicant_position"],
          message: "Jabatan penanggung jawab wajib diisi",
        });
      }
    }
  });

export type ApplicationSubmitInput = z.infer<typeof ApplicationSubmitSchema>;

export const TrackQuerySchema = z.object({
  ticket_code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^BZN-[0-9]{4}-[0-9]{4,}$/, "Format Kode Tiket tidak valid (contoh: BZN-2026-0001)"),
  nik_last4: z
    .string()
    .trim()
    .regex(/^[0-9]{4}$/, "Masukkan tepat 4 digit terakhir NIK"),
});

export type TrackQueryInput = z.infer<typeof TrackQuerySchema>;
