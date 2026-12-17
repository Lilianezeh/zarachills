/**
 * What may be sent to Google and Meta about a URL (pure, unit-tested). Order links carry a secret
 * token and account links carry one-time codes, so those pages are never reported, and elsewhere
 * only known query parameters are kept.
 */
const PRIVATE = /^\/(order-confirmation|account|admin|auth)(\/|$)/;
const KEEP = /^(goal|q|utm_[a-z]+|gclid|fbclid)$/;

/** Path (with allowed query) to report, or null for a private page. */
export function safeAnalyticsPath(pathname: string, search: string): string | null {
  if (PRIVATE.test(pathname)) return null;
  const kept = new URLSearchParams([...new URLSearchParams(search)].filter(([key]) => KEEP.test(key))).toString();
  return kept ? `${pathname}?${kept}` : pathname;
}
