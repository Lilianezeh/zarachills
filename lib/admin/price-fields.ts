/**
 * The three linked price inputs of the admin product and bundle forms, as typed strings.
 * `anchor` is what the admin last set, so that changing the original price keeps it.
 */
import { MAX_DISCOUNT_PERCENT, percentOff, priceError, priceFromPercent } from "../discount.ts";

export type PriceFields = {
  original: string;
  percent: string;
  price: string;
  anchor: "none" | "percent" | "price";
};

export type PriceFieldErrors = Partial<Record<"original" | "percent" | "price", string>>;

const inRange = (percent: number) => percent >= 0 && percent <= MAX_DISCOUNT_PERCENT;

/** The % to show for two typed prices; blank when the selling price is not below the original. */
function derivedPercent(original: string, price: string) {
  const o = Number(original);
  const p = Number(price);
  return o > 0 && p > 0 && p < o ? String(percentOff(o, p)) : "";
}

/** The selling price for a typed %, or `fallback` while the inputs can't give one. */
function derivedPrice(original: string, percent: string, fallback: string) {
  const o = Number(original);
  const pct = Number(percent);
  return o > 0 && inRange(pct) ? String(priceFromPercent(o, pct)) : fallback;
}

export function loadPrices(price: number | null, compareAt: number | null): PriceFields {
  if (price === null) return { original: "", percent: "", price: "", anchor: "none" };
  const original = String(compareAt || price);
  return {
    original,
    percent: derivedPercent(original, String(price)),
    price: String(price),
    anchor: compareAt && compareAt !== price ? "price" : "none",
  };
}

export function editPrices(s: PriceFields, field: "original" | "percent" | "price", value: string): PriceFields {
  if (field === "price") return { ...s, price: value, percent: derivedPercent(s.original, value), anchor: "price" };
  if (field === "percent") {
    // Clearing the discount goes back to selling at the original price.
    if (value.trim() === "") return { ...s, percent: "", price: s.original, anchor: "none" };
    return { ...s, percent: value, price: derivedPrice(s.original, value, s.price), anchor: "percent" };
  }
  if (s.anchor === "percent") return { ...s, original: value, price: derivedPrice(value, s.percent, s.price) };
  if (s.anchor === "price") return { ...s, original: value, percent: derivedPercent(value, s.price) };
  return { ...s, original: value, price: value };
}

export const savedPrices = (s: PriceFields) => ({ price: Number(s.price), original_price: Number(s.original) });

export function priceFieldErrors(s: PriceFields): PriceFieldErrors {
  const errors: PriceFieldErrors = {};
  const percent = s.percent.trim() === "" ? 0 : Number(s.percent);
  if (!inRange(percent)) errors.percent = `Discount must be between 0% and ${MAX_DISCOUNT_PERCENT}%.`;

  const { price, original_price } = savedPrices(s);
  const error = priceError(original_price, price);
  if (error) errors[error.field] = error.message;
  else if (inRange(percent) && percent > 0 && price >= original_price) {
    errors.price = "With a discount, the selling price must be lower than the original price.";
  }
  return errors;
}
