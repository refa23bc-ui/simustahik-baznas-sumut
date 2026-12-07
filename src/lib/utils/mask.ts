/**
 * Masks middle digits of 16-digit NIK for public proofs: 1271********0004.
 */
export function maskNik(nik: string): string {
  const clean = nik.trim();
  if (clean.length < 8) return "****";
  return `${clean.slice(0, 4)}${"*".repeat(clean.length - 8)}${clean.slice(-4)}`;
}

/**
 * Masks middle digits of WhatsApp number for public proofs: 0812****7890.
 */
export function maskWhatsapp(phone: string): string {
  const clean = phone.trim();
  if (clean.length < 8) return "****";
  return `${clean.slice(0, 4)}${"*".repeat(clean.length - 8)}${clean.slice(-4)}`;
}

/**
 * Normalizes Indonesian WhatsApp number to 628xxxxxxxxxx for wa.me links.
 */
export function toWaMeNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}
