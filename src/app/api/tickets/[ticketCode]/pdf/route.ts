import React from "react";
import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { getAuthorizedTicketProof } from "@/lib/queries/public";
import { TicketProofPdf } from "@/components/pdf/TicketProofPdf";

export async function GET(
  _req: Request,
  context: { params: Promise<{ ticketCode: string }> }
) {
  const { ticketCode } = await context.params;
  const data = await getAuthorizedTicketProof(ticketCode);

  if (!data) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak. Silakan gunakan sesi pengajuan yang valid atau login sebagai staf.",
      },
      { status: 403 }
    );
  }

  const buffer = await renderToBuffer(
    React.createElement(TicketProofPdf, {
      application: data.application,
      checklists: data.checklists,
    }) as unknown as React.ReactElement<DocumentProps>
  );

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${data.application.ticket_code}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
