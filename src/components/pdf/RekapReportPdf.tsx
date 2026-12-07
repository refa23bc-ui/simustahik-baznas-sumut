import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { formatCurrency, formatDateWib } from "@/lib/utils/format";
import { APPLICATION_STATUS_CONFIG } from "@/lib/constants/status-config";
import type { ApplicationWithProgram } from "@/types/database";

const styles = StyleSheet.create({
  page: {
    padding: 28,
    fontSize: 8.5,
    fontFamily: "Helvetica",
    color: "#0f172a",
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#0A4627",
    paddingBottom: 8,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  title: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0A4627",
  },
  subtitle: {
    fontSize: 8.5,
    color: "#475569",
    marginTop: 2,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0A4627",
    color: "#FFFFFF",
    fontFamily: "Helvetica-Bold",
    paddingVertical: 5,
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#CBD5E1",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  totalRow: {
    flexDirection: "row",
    backgroundColor: "#F2F7F4",
    borderTopWidth: 1.5,
    borderTopColor: "#0A4627",
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontFamily: "Helvetica-Bold",
  },
  cNo: { width: "4%" },
  cTicket: { width: "13%" },
  cName: { width: "19%" },
  cRegency: { width: "15%" },
  cProgram: { width: "15%" },
  cReq: { width: "12%", textAlign: "right" },
  cApp: { width: "12%", textAlign: "right" },
  cStatus: { width: "10%", textAlign: "center" },
  signatureBox: {
    marginTop: 24,
    alignItems: "flex-end",
    paddingRight: 24,
  },
  signatureLine: {
    marginTop: 48,
    borderTopWidth: 1,
    borderTopColor: "#0f172a",
    width: 180,
    textAlign: "center",
    paddingTop: 4,
    fontFamily: "Helvetica-Bold",
  },
});

export function RekapReportPdf({
  rows,
  filterSummary,
}: {
  rows: ApplicationWithProgram[];
  filterSummary: string;
}) {
  const totalRequested = rows.reduce(
    (sum, r) => sum + Number(r.requested_amount || 0),
    0
  );
  const totalApproved = rows.reduce(
    (sum, r) => sum + Number(r.approved_amount || 0),
    0
  );

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              LAPORAN REKAPITULASI PENGAJUAN BANTUAN MUSTAHIK
            </Text>
            <Text style={styles.subtitle}>
              BAZNAS Provinsi Sumatera Utara • {filterSummary}
            </Text>
          </View>
          <Text style={{ fontSize: 8, color: "#475569" }}>
            Dicetak: {formatDateWib(new Date())} ({rows.length} data)
          </Text>
        </View>

        <View style={styles.tableHeader} fixed>
          <Text style={styles.cNo}>No</Text>
          <Text style={styles.cTicket}>Kode Tiket</Text>
          <Text style={styles.cName}>Pemohon / Lembaga</Text>
          <Text style={styles.cRegency}>Kab / Kota</Text>
          <Text style={styles.cProgram}>Program</Text>
          <Text style={styles.cReq}>Pengajuan</Text>
          <Text style={styles.cApp}>Disetujui</Text>
          <Text style={styles.cStatus}>Status</Text>
        </View>

        {rows.map((row, idx) => (
          <View key={row.id} style={styles.tableRow} wrap={false}>
            <Text style={styles.cNo}>{idx + 1}</Text>
            <Text style={styles.cTicket}>{row.ticket_code}</Text>
            <Text style={styles.cName}>
              {row.applicant_type === "LEMBAGA" && row.institution_name
                ? row.institution_name
                : row.full_name}
            </Text>
            <Text style={styles.cRegency}>{row.regency_city}</Text>
            <Text style={styles.cProgram}>{row.programs?.name ?? "-"}</Text>
            <Text style={styles.cReq}>
              {formatCurrency(row.requested_amount)}
            </Text>
            <Text style={styles.cApp}>
              {row.approved_amount != null
                ? formatCurrency(row.approved_amount)
                : "-"}
            </Text>
            <Text style={styles.cStatus}>
              {APPLICATION_STATUS_CONFIG[row.status].shortLabel}
            </Text>
          </View>
        ))}

        <View style={styles.totalRow} wrap={false}>
          <Text style={{ width: "66%" }}>TOTAL REKAPITULASI</Text>
          <Text style={styles.cReq}>{formatCurrency(totalRequested)}</Text>
          <Text style={styles.cApp}>{formatCurrency(totalApproved)}</Text>
          <Text style={styles.cStatus}></Text>
        </View>

        <View style={styles.signatureBox} wrap={false}>
          <Text>Medan, {formatDateWib(new Date())}</Text>
          <Text style={{ marginTop: 2 }}>
            Mengetahui, Pimpinan BAZNAS Provinsi Sumatera Utara
          </Text>
          <Text style={styles.signatureLine}>
            ( .................................................. )
          </Text>
        </View>
      </Page>
    </Document>
  );
}
