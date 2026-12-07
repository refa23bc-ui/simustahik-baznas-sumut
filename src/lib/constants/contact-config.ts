/**
 * Nomor WhatsApp Layanan Mustahik BAZNAS Provinsi Sumatera Utara.
 * Dapat diubah melalui environment variable NEXT_PUBLIC_ADMIN_WA_NUMBER (format 628xxxxxxxxxx).
 */
export const ADMIN_WA_NUMBER =
  process.env.NEXT_PUBLIC_ADMIN_WA_NUMBER?.replace(/\D/g, "") ||
  "628116123456";

export const ADMIN_WA_DISPLAY = process.env.NEXT_PUBLIC_ADMIN_WA_DISPLAY || "0811-6123-456";

export function getAdminWaLink(customMessage?: string): string {
  const defaultMsg =
    "Assalamu'alaikum Admin BAZNAS Provinsi Sumatera Utara, saya ingin menanyakan kelengkapan berkas pengajuan bantuan mustahik.";
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${ADMIN_WA_NUMBER}?text=${text}`;
}
