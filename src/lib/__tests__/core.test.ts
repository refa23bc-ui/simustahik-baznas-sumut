import { describe, expect, it } from "vitest";
import { ApplicationSubmitSchema, TrackQuerySchema } from "@/lib/validations/application";
import { sanitizeExcelCell } from "@/lib/utils/excel-sanitize";
import { maskNik, maskWhatsapp } from "@/lib/utils/mask";
import { canTransitionStatus } from "@/lib/constants/status-config";

const validProgramId = "550e8400-e29b-41d4-a716-446655440000";

describe("ApplicationSubmitSchema", () => {
  it("accepts a valid PERORANGAN application", () => {
    const res = ApplicationSubmitSchema.safeParse({
      program_id: validProgramId,
      sub_program: "Beasiswa Mahasiswa",
      applicant_type: "PERORANGAN",
      full_name: "Ahmad Fauzi",
      nik: "1271012304980004",
      whatsapp_number: "081234567890",
      regency_city: "Kota Medan",
      district: "Medan Baru",
      village: "Padang Bulan",
      address_detail: "Jl. Jamin Ginting No. 12",
      requested_amount: 2500000,
      need_description: "Bantuan biaya UKT semester 6 karena orang tua sakit.",
    });
    expect(res.success).toBe(true);
  });

  it("rejects NIK that is not 16 digits", () => {
    const res = ApplicationSubmitSchema.safeParse({
      program_id: validProgramId,
      sub_program: "Beasiswa Mahasiswa",
      applicant_type: "PERORANGAN",
      full_name: "Ahmad Fauzi",
      nik: "12710123ABC",
      whatsapp_number: "081234567890",
      regency_city: "Kota Medan",
      district: "Medan Baru",
      village: "Padang Bulan",
      address_detail: "Jl. Jamin Ginting No. 12",
      requested_amount: 2500000,
      need_description: "Bantuan biaya UKT semester 6 karena orang tua sakit.",
    });
    expect(res.success).toBe(false);
  });

  it("requires institution fields when applicant_type is LEMBAGA", () => {
    const res = ApplicationSubmitSchema.safeParse({
      program_id: validProgramId,
      sub_program: "Bantuan Lembaga Pendidikan",
      applicant_type: "LEMBAGA",
      full_name: "Budi Santoso",
      nik: "1271012304980004",
      whatsapp_number: "081234567890",
      regency_city: "Kabupaten Deli Serdang",
      district: "Percut Sei Tuan",
      village: "Tembung",
      address_detail: "Jl. Besar Tembung No. 88",
      requested_amount: 10000000,
      need_description: "Renovasi atap ruang belajar madrasah yang bocor.",
    });
    expect(res.success).toBe(false);
  });
});

describe("TrackQuerySchema", () => {
  it("normalizes lowercase ticket code and validates 4 last NIK digits", () => {
    const res = TrackQuerySchema.safeParse({
      ticket_code: " bzn-2026-0042 ",
      nik_last4: "0004",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.ticket_code).toBe("BZN-2026-0042");
    }
  });
});

describe("sanitizeExcelCell", () => {
  it("prefixes dangerous formula starters even with leading spaces", () => {
    expect(sanitizeExcelCell("=SUM(A1:A10)")).toBe("'=SUM(A1:A10)");
    expect(sanitizeExcelCell("  +cmd|'/C calc'!A0")).toBe("'  +cmd|'/C calc'!A0");
    expect(sanitizeExcelCell("-2+3")).toBe("'-2+3");
    expect(sanitizeExcelCell("@SUM(1,2)")).toBe("'@SUM(1,2)");
    expect(sanitizeExcelCell("Ahmad Fauzi")).toBe("Ahmad Fauzi");
  });
});

describe("maskNik & maskWhatsapp", () => {
  it("masks middle digits properly", () => {
    expect(maskNik("1271012304980004")).toBe("1271********0004");
    expect(maskWhatsapp("081234567890")).toBe("0812****7890");
  });
});

describe("canTransitionStatus", () => {
  it("blocks BERKAS_LENGKAP when mandatory checklist items are incomplete", () => {
    const res = canTransitionStatus({
      from: "MENUNGGU_BERKAS_FISIK",
      to: "BERKAS_LENGKAP",
      role: "VERIFIKATOR",
      isMandatoryChecklistComplete: false,
    });
    expect(res.allowed).toBe(false);
  });

  it("blocks VERIFIKATOR from approving, rejecting, or disbursing", () => {
    expect(
      canTransitionStatus({
        from: "SURVEI_LAPANGAN",
        to: "DISETUJUI",
        role: "VERIFIKATOR",
        isMandatoryChecklistComplete: true,
      }).allowed
    ).toBe(false);

    expect(
      canTransitionStatus({
        from: "DISETUJUI",
        to: "DICAIRKAN",
        role: "VERIFIKATOR",
        isMandatoryChecklistComplete: true,
      }).allowed
    ).toBe(false);
  });

  it("allows ADMIN to approve and disburse", () => {
    expect(
      canTransitionStatus({
        from: "SURVEI_LAPANGAN",
        to: "DISETUJUI",
        role: "ADMIN",
        isMandatoryChecklistComplete: true,
      }).allowed
    ).toBe(true);

    expect(
      canTransitionStatus({
        from: "DISETUJUI",
        to: "DICAIRKAN",
        role: "ADMIN",
        isMandatoryChecklistComplete: true,
      }).allowed
    ).toBe(true);
  });
});
