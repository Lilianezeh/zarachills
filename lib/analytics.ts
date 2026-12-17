/**
 * Google Analytics 4 and Meta Pixel. Each is loaded only when its NEXT_PUBLIC_ id is set, and
 * never on private pages (see lib/analytics-url.ts). All functions are safe to call anywhere in
 * the browser and do nothing when analytics is off.
 */
import { safeAnalyticsPath } from "@/lib/analytics-url";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

export const analyticsEnabled = !!(GA_ID || PIXEL_ID);

export type AnalyticsItem = { id: string; name: string; price: number; quantity: number };

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  loaded?: boolean;
  version?: string;
  push?: Fbq;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

function addScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

/** The URL and referrer as they may be reported, or null on a private page. */
function reportable() {
  const path = safeAnalyticsPath(window.location.pathname, window.location.search);
  if (path === null) return null;
  let referrer = "";
  try {
    const from = new URL(document.referrer);
    const same = from.origin === window.location.origin;
    referrer = same ? from.origin + (safeAnalyticsPath(from.pathname, from.search) ?? "/") : `${from.origin}/`;
  } catch {
    /* no referrer */
  }
  return { page_location: window.location.origin + path, page_referrer: referrer };
}

/** Creates the command queues and adds the scripts, once. */
function start(page: NonNullable<ReturnType<typeof reportable>>) {
  if (GA_ID && !window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag() {
      // gtag.js requires the arguments object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    // Page views are sent by hand so that the URL is always the cleaned one.
    window.gtag("config", GA_ID, { send_page_view: false, ...page });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }
  if (PIXEL_ID && !window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    fbq.disablePushState = true;
    window.fbq = window._fbq = fbq;
    fbq("set", "autoConfig", false, PIXEL_ID); // no automatic button or page metadata events
    fbq("init", PIXEL_ID);
    addScript("https://connect.facebook.net/en_US/fbevents.js");
  }
}

/** Runs `send` if analytics is on and this page may be reported. */
function report(send: () => void) {
  if (!analyticsEnabled || typeof window === "undefined") return;
  const page = reportable();
  // Also silences Google's own automatic events while a private page is showing.
  if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = page === null;
  if (page === null) return;
  start(page);
  window.gtag?.("set", page);
  send();
}

const gaItems = (items: AnalyticsItem[]) =>
  items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity }));

const pixelData = (items: AnalyticsItem[], value: number) => ({
  currency: "NGN",
  value,
  content_type: "product",
  content_ids: items.map((i) => i.id),
  num_items: items.reduce((sum, i) => sum + i.quantity, 0),
});

export function trackPageView() {
  report(() => {
    window.gtag?.("event", "page_view");
    window.fbq?.("track", "PageView");
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  report(() => {
    const value = item.price * item.quantity;
    window.gtag?.("event", "add_to_cart", { currency: "NGN", value, items: gaItems([item]) });
    window.fbq?.("track", "AddToCart", pixelData([item], value));
  });
}

export function trackBeginCheckout(items: AnalyticsItem[], value: number) {
  report(() => {
    window.gtag?.("event", "begin_checkout", { currency: "NGN", value, items: gaItems(items) });
    window.fbq?.("track", "InitiateCheckout", pixelData(items, value));
  });
}

/** The order number lets both services drop a repeat of the same purchase. */
export function trackPurchase(orderNumber: string, items: AnalyticsItem[], value: number) {
  report(() => {
    window.gtag?.("event", "purchase", { transaction_id: orderNumber, currency: "NGN", value, items: gaItems(items) });
    window.fbq?.("track", "Purchase", pixelData(items, value), { eventID: orderNumber });
  });
}
