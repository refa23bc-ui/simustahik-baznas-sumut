const DANGEROUS_PREFIX_REGEX = /^[\s]*[=+\-@\t\r]/;

/**
 * Prevents Excel Formula Injection (CSV/XLSX injection) by prefixing a single quote
 * if the trimmed cell value starts with =, +, -, @, tab, or CR.
 */
export function sanitizeExcelCell(value: string | null | undefined): string {
  if (!value) return "";
  if (DANGEROUS_PREFIX_REGEX.test(value)) {
    return `'${value}`;
  }
  return value;
}
