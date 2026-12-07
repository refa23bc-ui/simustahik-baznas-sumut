import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { createClient } from "@/lib/supabase/server";
import { getFilteredApplications } from "@/lib/queries/staff";
import { sanitizeExcelCell } from "@/lib/utils/excel-sanitize";
import { formatDateTimeWib } from "@/lib/utils/format";
import { APPLICATION_STATUS_CONFIG } from "@/lib/constants/status-config";
import type { ApplicantCategory, ApplicationStatus } from "@/types/database";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("id, is_active")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!profile) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const sp = url.searchParams;

  const { rows } = await getFilteredApplications(
    {
      q: sp.get("q") ?? undefined,
      program: sp.get("program") ?? undefined,
      category: (sp.get("category") as ApplicantCategory) || "",
      status: (sp.get("status") as ApplicationStatus) || "",
      startDate: sp.get("startDate") ?? undefined,
      endDate: sp.get("endDate") ?? undefined,
    },
    false
  );

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "BAZNAS Provinsi Sumatera Utara";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Rekap Mustahik");

  sheet.columns = [
    { header: "No", key: "no", width: 6 },
    { header: "Kode Tiket", key: "ticket_code", width: 18 },
    { header: "Tanggal Pengajuan", key: "created_at", width: 22 },
    { header: "Kategori", key: "applicant_type", width: 14 },
    { header: "Nama Pemohon / PJ", key: "full_name", width: 26 },
    { header: "Nama Lembaga", key: "institution_name", width: 28 },
    { header: "NIK", key: "nik", width: 20 },
    { header: "No. WhatsApp", key: "whatsapp_number", width: 18 },
    { header: "Kabupaten / Kota", key: "regency_city", width: 24 },
    { header: "Alamat Lengkap", key: "address", width: 38 },
    { header: "Pilar Program", key: "program_name", width: 18 },
    { header: "Sub-Program", key: "sub_program", width: 26 },
    { header: "Nominal Pengajuan (Rp)", key: "requested_amount", width: 22 },
    { header: "Nominal Disetujui (Rp)", key: "approved_amount", width: 22 },
    { header: "Status Terkini", key: "status", width: 24 },
  ];

  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0A4627" },
  };
  headerRow.alignment = { vertical: "middle", horizontal: "center" };
  headerRow.height = 24;

  rows.forEach((row, index) => {
    const added = sheet.addRow({
      no: index + 1,
      ticket_code: sanitizeExcelCell(row.ticket_code),
      created_at: sanitizeExcelCell(formatDateTimeWib(row.created_at)),
      applicant_type: sanitizeExcelCell(row.applicant_type),
      full_name: sanitizeExcelCell(row.full_name),
      institution_name: sanitizeExcelCell(row.institution_name ?? "-"),
      nik: sanitizeExcelCell(row.nik),
      whatsapp_number: sanitizeExcelCell(row.whatsapp_number),
      regency_city: sanitizeExcelCell(row.regency_city),
      address: sanitizeExcelCell(
        `${row.address_detail}, Kel/Desa ${row.village}, Kec. ${row.district}`
      ),
      program_name: sanitizeExcelCell(row.programs?.name ?? "-"),
      sub_program: sanitizeExcelCell(row.sub_program),
      requested_amount: Number(row.requested_amount),
      approved_amount:
        row.approved_amount != null ? Number(row.approved_amount) : 0,
      status: sanitizeExcelCell(APPLICATION_STATUS_CONFIG[row.status].label),
    });

    added.getCell("requested_amount").numFmt = "#,##0";
    added.getCell("approved_amount").numFmt = "#,##0";
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(new Uint8Array(buffer as ArrayBuffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="rekap-mustahik-baznas-sumut-${dateStamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
