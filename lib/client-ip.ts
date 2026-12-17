/**
 * The visitor's IP. Netlify sets x-nf-client-connection-ip itself; the other headers are only a
 * fallback for other hosts and local development. With none of them, everyone shares "local", so
 * the limit still applies.
 */
export function clientIp(headers: { get(name: string): string | null }): string {
  return (
    headers.get("x-nf-client-connection-ip")?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}
