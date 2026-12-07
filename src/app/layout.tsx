import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://simustahik-baznas-sumut.vercel.app"
  ),
  title: "SiMustahik — BAZNAS Provinsi Sumatera Utara",
  description:
    "Sistem pengajuan bantuan mustahik, panduan checklist berkas fisik, dan pelacakan status pengajuan untuk BAZNAS Provinsi Sumatera Utara.",
  openGraph: {
    title: "SiMustahik — BAZNAS Provinsi Sumatera Utara",
    description:
      "Ajukan bantuan dengan berkas yang pasti lengkap. Dapatkan Kode Tiket, Kartu Bukti PDF, dan lacak status pengajuan.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "SiMustahik — BAZNAS Provinsi Sumatera Utara",
    description:
      "Ajukan bantuan dengan berkas yang pasti lengkap. Dapatkan Kode Tiket dan Kartu Bukti PDF.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F9F5] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
