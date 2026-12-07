function normalizeWaNumber(raw: string | undefined, fallback: string): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return fallback;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export const ADMIN_WA_NUMBER = normalizeWaNumber(
  process.env.NEXT_PUBLIC_ADMIN_WA_NUMBER,
  "628116123456"
);

export const ADMIN_WA_DISPLAY =
  process.env.NEXT_PUBLIC_ADMIN_WA_DISPLAY || "0811-6123-456";

export const OFFICE_ADDRESS =
  process.env.NEXT_PUBLIC_OFFICE_ADDRESS ||
  "Kantor BAZNAS Prov. Sumatera Utara, Kota Medan";

export const OFFICE_HOURS =
  process.env.NEXT_PUBLIC_OFFICE_HOURS || "Senin – Jumat, 08.30 – 16.00 WIB";

export function getAdminWaLink(customMessage?: string): string {
  const defaultMsg =
    "Assalamu'alaikum Admin BAZNAS Provinsi Sumatera Utara, saya ingin menanyakan kelengkapan berkas pengajuan bantuan mustahik.";
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${ADMIN_WA_NUMBER}?text=${text}`;
}
