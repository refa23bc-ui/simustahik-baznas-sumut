import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SiMustahik — BAZNAS Provinsi Sumatera Utara",
  description:
    "SiMustahik adalah sistem pengajuan bantuan online, panduan checklist berkas fisik, pelacakan status pengajuan, dan rekapitulasi mustahik di bawah naungan BAZNAS Provinsi Sumatera Utara.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F9F5] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
