/** Pure text helpers for the admin (no server or browser APIs, so they are unit-tested). */

/** "Slim Rush!" -> "slim-rush". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** One CSV cell. Quotes when needed and defuses spreadsheet formulas (=, +, -, @). */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/**
 * Makes a search term safe to put inside a PostgREST `or(...)` filter: removes the characters
 * that carry meaning there (comma, parentheses, quotes, backslash, wildcards).
 */
export function searchTerm(raw: string | undefined | null): string {
  return (raw ?? "").replace(/[,()"'\\%*_:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

/** "a, b\nc" -> ["a","b","c"] (trimmed, empty and duplicate entries dropped). */
export function splitList(raw: string): string[] {
  return [...new Set(raw.split(/[,\n]/).map((s) => s.trim()).filter(Boolean))];
}

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as const;

/** Returns an error message, or null when the file may be uploaded. */
export function imageProblem(file: { type: string; size: number }): string | null {
  if (!(file.type in IMAGE_TYPES)) return "Use a PNG, JPG or WebP image.";
  if (file.size > MAX_IMAGE_BYTES) return "Image is larger than 5 MB.";
  if (file.size === 0) return "That file is empty.";
  return null;
}
