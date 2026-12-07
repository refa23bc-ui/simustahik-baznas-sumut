import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SiMustahik — BAZNAS Provinsi Sumatera Utara";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F7F9F5",
          padding: "64px 72px",
          borderTop: "14px solid #0A4627",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#0A4627",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            SM
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "24px", fontWeight: 700, color: "#0F172A" }}>
              SiMustahik
            </span>
            <span style={{ fontSize: "18px", color: "#475569" }}>
              BAZNAS Provinsi Sumatera Utara
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#0F172A",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <span>Ajukan bantuan dengan</span>
            <span style={{ color: "#65A30D" }}>berkas yang pasti lengkap</span>
          </div>
          <div style={{ fontSize: "26px", color: "#334155", lineHeight: 1.45 }}>
            Isi formulir permohonan dari rumah, dapatkan Kode Tiket dan Kartu Bukti PDF berisi daftar berkas fisik sebelum berangkat ke loket.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #D4DDD0",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#0A4627",
            fontWeight: 600,
          }}
        >
          <span>Melayani 33 Kabupaten/Kota se-Sumatera Utara</span>
          <span>simustahik-baznas-sumut.vercel.app</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
