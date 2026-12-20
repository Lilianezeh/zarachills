/**
 * Static site facts that are not business values in the `settings` table.
 * (Delivery fee, bank details, WhatsApp number, phone, email and homepage stats all come
 * from `settings`; see lib/data.ts.)
 */

export const SOCIAL_LINKS = [
  { label: "Instagram", url: "https://instagram.com/zarachillsorganicblends", handle: "@zarachillsorganicblends" },
  { label: "Facebook", url: "https://www.facebook.com/share/1JLLiKgchL/", handle: "zarachillsorganicblends" },
  { label: "Twitter", url: "https://twitter.com/Zarachills001", handle: "@Zarachills001" },
] as const;

export const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "Shop", path: "/shop" },
  { label: "Find Your Blend", path: "/find-blend" },
  { label: "Bundles", path: "/bundles" },
  { label: "About", path: "/about" },
  { label: "Blog", path: "/blog" },
  { label: "Wholesale", path: "/wholesale" },
  { label: "Contact", path: "/contact" },
] as const;

export const FOOTER_LINKS: Record<string, { label: string; path: string }[]> = {
  Shop: [
    { label: "All Products", path: "/shop" },
    { label: "Fat Burn", path: "/shop?goal=fat-loss" },
    { label: "Weight Gain", path: "/shop?goal=weight-gain" },
    { label: "Energy", path: "/shop?goal=energy" },
    { label: "Recovery", path: "/shop?goal=recovery" },
    { label: "Hydration", path: "/shop?goal=hydration" },
    { label: "Wellness", path: "/shop?goal=wellness" },
  ],
  Company: [
    { label: "About Us", path: "/about" },
    { label: "Find Your Blend", path: "/find-blend" },
    { label: "Fitness Bundles", path: "/bundles" },
    { label: "Blog", path: "/blog" },
    { label: "Wholesale", path: "/wholesale" },
    { label: "Contact", path: "/contact" },
  ],
  Support: [
    { label: "My Account", path: "/account" },
    { label: "Wishlist", path: "/wishlist" },
    { label: "Cart", path: "/cart" },
    { label: "Track Order", path: "/track-order" },
    { label: "Admin", path: "/admin" },
  ],
};

export const GOALS = [
  { id: "fat-loss", label: "Fat Burn" },
  { id: "weight-gain", label: "Weight Gain" },
  { id: "energy", label: "Energy" },
  { id: "recovery", label: "Recovery" },
  { id: "hydration", label: "Hydration" },
  { id: "wellness", label: "Wellness" },
] as const;

/** Preferred delivery time slots (same as the old checkout). */
export const DELIVERY_TIME_SLOTS = ["8:00 AM - 12:00 PM", "12:00 PM - 4:00 PM", "4:00 PM - 8:00 PM"] as const;

/** Business hours shown on /contact (same as the old site). */
export const BUSINESS_HOURS = [
  { days: "Monday - Friday", hours: "8:00 AM - 6:00 PM" },
  { days: "Saturday", hours: "9:00 AM - 4:00 PM" },
  { days: "Sunday", hours: "Closed" },
] as const;

/** Shown by every rate-limited form. */
export const TOO_MANY_ATTEMPTS = "Too many attempts, try again shortly.";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** When NEXT_PUBLIC_NOINDEX is "true" (e.g. a staging deploy), search engines are told to stay away. Off by default. */
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "true";
