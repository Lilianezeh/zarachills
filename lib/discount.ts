/**
 * Original price, selling price and discount for products and bundles. The database keeps the
 * selling price in `price` and the original in `compare_at_price` (null without a discount).
 * Money is whole naira.
 */
import { formatNaira } from "./format.ts";

export const MAX_DISCOUNT_PERCENT = 90;

export const priceFromPercent = (original: number, percent: number) => Math.round((original * (100 - percent)) / 100);

/** To one decimal, for the admin form. */
export const percentOff = (original: number, price: number) => Math.round(((original - price) * 1000) / original) / 10;

/** What the shop shows for a discounted item; null when the saved prices are not a discount. */
export function discountInfo(price: number, compareAt: number | null | undefined) {
  if (!compareAt || price <= 0 || compareAt <= price) return null;
  const saving = compareAt - price;
  return { original: compareAt, saving, percent: Math.round((saving * 100) / compareAt) };
}

/** What to store in `compare_at_price`. */
export const compareAtFor = (original: number, price: number) => (original > price ? original : null);

/** "Save 25%", "25% off", "-25%": typed percentages go stale when a price changes. */
const TYPED_PERCENT = /^(save( up to)?\s*\d+(\.\d+)?\s*%(\s*off)?|\d+(\.\d+)?\s*%\s*off|-\s*\d+(\.\d+)?\s*%)$/i;

/** The bundle label an admin chose ("Popular"); null when the badge should come from the prices. */
export function customBadge(typed: string | null | undefined) {
  const text = typed?.trim();
  return text && !TYPED_PERCENT.test(text) ? text : null;
}

/** The badge to show on a bundle. */
export function bundleBadge(typed: string | null | undefined, price: number, compareAt: number | null | undefined) {
  const percent = discountInfo(price, compareAt)?.percent;
  return customBadge(typed) ?? (percent ? `Save ${percent}%` : null);
}

export type PriceError = { field: "original" | "price"; message: string };

const isNaira = (n: number) => Number.isInteger(n) && n > 0;

/** The one rule set for the admin form and the server. `price === original` means no discount. */
export function priceError(original: number, price: number): PriceError | null {
  if (!isNaira(original)) return { field: "original", message: "Enter the original price in whole naira, more than ₦0." };
  if (!isNaira(price)) return { field: "price", message: "Selling price must be more than ₦0, in whole naira." };
  if (price > original) return { field: "price", message: "Selling price cannot be higher than the original price." };
  const lowest = priceFromPercent(original, MAX_DISCOUNT_PERCENT);
  if (price < lowest) {
    return {
      field: "price",
      message: `Discount cannot be more than ${MAX_DISCOUNT_PERCENT}%: sell for at least ${formatNaira(lowest)}.`,
    };
  }
  return null;
}
