import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { formatCurrency, formatDateTimeWib } from "@/lib/utils/format";
import { maskNik, maskWhatsapp } from "@/lib/utils/mask";
import type {
  ApplicationChecklistStatus,
  ApplicationWithProgram,
} from "@/types/database";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#0f172a",
    lineHeight: 1.4,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#0A4627",
    paddingBottom: 10,
    marginBottom: 14,
  },
  orgName: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: "#0A4627",
  },
  orgSub: {
    fontSize: 9,
    color: "#475569",
    marginTop: 2,
  },
  ticketBanner: {
    backgroundColor: "#F2F7F4",
    borderWidth: 1.5,
    borderColor: "#0A4627",
    borderRadius: 6,
    padding: 12,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ticketLabel: {
    fontSize: 8,
    color: "#0A4627",
    textTransform: "uppercase",
    fontFamily: "Helvetica-Bold",
  },
  ticketCode: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: "#0A4627",
    marginTop: 2,
  },
  metaRight: {
    textAlign: "right",
  },
  sectionTitle: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: "#0A4627",
    marginBottom: 6,
    marginTop: 6,
    textTransform: "uppercase",
  },
  infoGrid: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E2E8F0",
  },
  infoLabel: {
    width: "34%",
    fontSize: 9,
    color: "#475569",
    fontFamily: "Helvetica-Bold",
  },
  infoValue: {
    width: "66%",
    fontSize: 9.5,
    color: "#0f172a",
  },
  checklistBox: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F1F5F9",
  },
  checkboxSquare: {
    width: 11,
    height: 11,
    borderWidth: 1,
    borderColor: "#0A4627",
    marginRight: 8,
    marginTop: 1,
  },
  checkText: {
    flex: 1,
    fontSize: 9.5,
  },
  badgeMandatory: {
    fontSize: 8,
    color: "#0A4627",
    fontFamily: "Helvetica-Bold",
  },
  badgeOptional: {
    fontSize: 8,
    color: "#64748B",
  },
  footer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 4,
    fontSize: 8.5,
    color: "#78350F",
  },
});

interface TicketProofPdfProps {
  application: ApplicationWithProgram;
  checklists: ApplicationChecklistStatus[];
}

export function TicketProofPdf({
  application,
  checklists,
}: TicketProofPdfProps) {
  const mandatory = checklists.filter((c) => c.is_mandatory_snapshot);
  const optional = checklists.filter((c) => !c.is_mandatory_snapshot);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.orgName}>
            BADAN AMIL ZAKAT NASIONAL (BAZNAS) PROVINSI SUMATERA UTARA
          </Text>
          <Text style={styles.orgSub}>
            Kantor Layanan Mustahik — Kartu Bukti Pengajuan Bantuan Online & Checklist Berkas Fisik
          </Text>
        </View>

        <View style={styles.ticketBanner}>
          <View>
            <Text style={styles.ticketLabel}>KODE TIKET PENGAJUAN</Text>
            <Text style={styles.ticketCode}>{application.ticket_code}</Text>
          </View>
          <View style={styles.metaRight}>
            <Text style={styles.ticketLabel}>TANGGAL PENDAFTARAN</Text>
            <Text style={{ fontSize: 9.5, marginTop: 2 }}>
              {formatDateTimeWib(application.created_at)}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ringkasan Data Pemohon</Text>
        <View style={styles.infoGrid}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kategori Pemohon</Text>
            <Text style={styles.infoValue}>{application.applicant_type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nama Pemohon / PJ</Text>
            <Text style={styles.infoValue}>{application.full_name}</Text>
          </View>
          {application.applicant_type === "LEMBAGA" && application.institution_name && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nama Lembaga</Text>
              <Text style={styles.infoValue}>
                {application.institution_name} ({application.applicant_position || "-"})
              </Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>NIK (Disamarkan)</Text>
            <Text style={styles.infoValue}>{maskNik(application.nik)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>No. WhatsApp (Disamarkan)</Text>
            <Text style={styles.infoValue}>
              {maskWhatsapp(application.whatsapp_number)}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kabupaten / Kota</Text>
            <Text style={styles.infoValue}>
              {application.regency_city}, Kec. {application.district}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Program / Sub-Program</Text>
            <Text style={styles.infoValue}>
              {application.programs?.name ?? "-"} — {application.sub_program}
            </Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Nominal Pengajuan</Text>
            <Text style={styles.infoValue}>
              {formatCurrency(application.requested_amount)}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          Checklist Berkas Fisik yang Wajib Dibawa ke Kantor
        </Text>
        <View style={styles.checklistBox}>
          {mandatory.map((item, idx) => (
            <View key={item.id} style={styles.checkRow}>
              <View style={styles.checkboxSquare} />
              <Text style={styles.checkText}>
                {idx + 1}. {item.item_title_snapshot}{" "}
                <Text style={styles.badgeMandatory}>[WAJIB]</Text>
              </Text>
            </View>
          ))}
          {optional.map((item, idx) => (
            <View key={item.id} style={styles.checkRow}>
              <View style={styles.checkboxSquare} />
              <Text style={styles.checkText}>
                {mandatory.length + idx + 1}. {item.item_title_snapshot}{" "}
                <Text style={styles.badgeOptional}>[Pendukung / Opsional]</Text>
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={{ fontFamily: "Helvetica-Bold", marginBottom: 3 }}>
            PETUNJUK PENYERAHAN BERKAS:
          </Text>
          <Text>
            1. Cetak atau tunjukkan kartu bukti ini bersama seluruh berkas fisik yang tertera di atas ke loket pelayanan BAZNAS Provinsi Sumatera Utara.
          </Text>
          <Text>
            2. Simpan Kode Tiket ({application.ticket_code}) untuk mengecek progres pengajuan secara online di menu Cek Status menggunakan Kode Tiket + 4 digit terakhir NIK Anda.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
