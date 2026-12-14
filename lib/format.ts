const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

/** Whole naira integer -> "₦3,500". */
export function formatNaira(amount: number): string {
  return naira.format(amount);
}
