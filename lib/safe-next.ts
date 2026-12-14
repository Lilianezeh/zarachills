/**
 * The `next` parameter on the auth callback must be a same-site path. Rejects absolute URLs,
 * protocol-relative URLs ("//evil.com") and backslash tricks, so the callback cannot be used as an open redirect.
 */
export function safeNextPath(raw: string | null | undefined, fallback = "/account"): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || /[\r\n]/.test(raw)) return fallback;
  return raw;
}
