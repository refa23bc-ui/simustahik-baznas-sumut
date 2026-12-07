import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createClient } from "@/lib/supabase/server";
import { getFilteredApplications } from "@/lib/queries/staff";
import { RekapReportPdf } from "@/components/pdf/RekapReportPdf";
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

  const filters = {
    q: sp.get("q") ?? undefined,
    program: sp.get("program") ?? undefined,
    category: (sp.get("category") as ApplicantCategory) || ("" as const),
    status: (sp.get("status") as ApplicationStatus) || ("" as const),
    startDate: sp.get("startDate") ?? undefined,
    endDate: sp.get("endDate") ?? undefined,
  };

  const { rows } = await getFilteredApplications(filters, false);

  const summaryParts: string[] = [];
  if (filters.status) summaryParts.push(`Status: ${filters.status}`);
  if (filters.category) summaryParts.push(`Kategori: ${filters.category}`);
  if (filters.startDate || filters.endDate) {
    summaryParts.push(
      `Periode: ${filters.startDate || "..."} s.d. ${filters.endDate || "..."}`
    );
  }
  const filterSummary =
    summaryParts.length > 0 ? summaryParts.join(" | ") : "Semua Data Pengajuan";

  const buffer = await renderToBuffer(
    React.createElement(RekapReportPdf, {
      rows,
      filterSummary,
    }) as unknown as React.ReactElement<DocumentProps>
  );

  const dateStamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="laporan-mustahik-baznas-sumut-${dateStamp}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
