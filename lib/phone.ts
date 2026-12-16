/**
 * Phone helpers (pure, unit-tested). Customers type numbers many ways; wa.me needs the full
 * international number without "+", e.g. 2348031234567.
 */

/** Returns the international form, or null when the input is not a usable number. */
export function toIntlPhone(raw: string): string | null {
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, "");
  const international = trimmed.startsWith("+") || digits.startsWith("00");
  if (digits.startsWith("00")) digits = digits.slice(2);
  // "+234 (0) 803..." keeps the local 0 by mistake.
  if (digits.startsWith("2340")) digits = `234${digits.slice(4)}`;
  if (digits.startsWith("234") && digits.length === 13) return digits;
  if (international) return digits.length >= 8 && digits.length <= 15 ? digits : null;
  if (digits.length === 11 && digits.startsWith("0")) return `234${digits.slice(1)}`;
  if (digits.length === 10 && /^[789]/.test(digits)) return `234${digits}`;
  return null;
}

export function samePhone(a: string, b: string): boolean {
  const key = (v: string) => toIntlPhone(v) ?? v.replace(/\D/g, "");
  return key(a) !== "" && key(a) === key(b);
}
