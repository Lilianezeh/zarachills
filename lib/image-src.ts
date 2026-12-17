/**
 * Whether next/image may resize this URL (pure, unit-tested). Must agree with images.remotePatterns
 * in next.config.ts. Admins can paste any image URL, and next/image throws on unlisted hosts.
 */
export function canOptimizeImage(src: string, supabaseUrl: string | undefined): boolean {
  if (src.startsWith("//") || src.includes("?")) return false;
  if (src.startsWith("/")) return true;
  return !!supabaseUrl && src.startsWith(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/`);
}
