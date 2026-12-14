const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/** Whole naira integer -> "₦3,500". */
export function formatNaira(amount: number): string {
  return naira.format(amount);
}

/** "7 min read" from blog_posts.read_minutes. */
export const readTime = (minutes: number | null) => (minutes ? `${minutes} min read` : "");
