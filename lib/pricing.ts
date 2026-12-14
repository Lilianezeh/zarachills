/**
 * Order pricing. Pure functions with no imports so they can be unit tested (`npm test`).
 * The server runs these with prices loaded from the database; the browser runs the same
 * functions only to DISPLAY totals. Money is whole naira integers.
 */

export type PromoRule = {
  code: string;
  discount_percent: number | null;
  discount_amount: number | null;
  min_order: number | null;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: boolean;
};

/** What the browser needs to show a discount (no usage counters). */
export type AppliedPromo = Pick<PromoRule, "code" | "discount_percent" | "discount_amount" | "min_order">;

export type DeliveryType = "home" | "pickup";

export type PriceLine = { unit_price: number; quantity: number };

export type PromoCheck = { ok: true } | { ok: false; message: string };

export const INVALID_PROMO_MESSAGE = "Invalid promo code";

export function subtotalOf(lines: PriceLine[]): number {
  return lines.reduce((sum, l) => sum + l.unit_price * l.quantity, 0);
}

/** Is this promo usable for an order with this subtotal? */
export function checkPromo(rule: PromoRule | null, subtotal: number, now: Date = new Date()): PromoCheck {
  if (!rule || !rule.active) return { ok: false, message: INVALID_PROMO_MESSAGE };
  if (rule.expires_at && new Date(rule.expires_at).getTime() <= now.getTime()) {
    return { ok: false, message: INVALID_PROMO_MESSAGE };
  }
  if (rule.max_uses !== null && rule.used_count >= rule.max_uses) {
    return { ok: false, message: INVALID_PROMO_MESSAGE };
  }
  if (rule.min_order && subtotal < rule.min_order) {
    return { ok: false, message: `Minimum order of ₦${rule.min_order.toLocaleString("en-NG")} required` };
  }
  return { ok: true };
}

/** Discount in whole naira. Percent wins when both are set. Never more than the subtotal. */
export function promoDiscount(
  rule: Pick<PromoRule, "discount_percent" | "discount_amount">,
  subtotal: number,
): number {
  let discount = 0;
  if (rule.discount_percent && rule.discount_percent > 0) {
    discount = Math.round((subtotal * rule.discount_percent) / 100);
  } else if (rule.discount_amount && rule.discount_amount > 0) {
    discount = rule.discount_amount;
  }
  return Math.max(0, Math.min(discount, subtotal));
}

export type Totals = {
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
};

/** Cart total without delivery, as shown on the cart page. */
export function cartTotals(lines: PriceLine[], promo: AppliedPromo | null): { subtotal: number; discount: number; total: number } {
  const subtotal = subtotalOf(lines);
  const discount = promo ? promoDiscount(promo, subtotal) : 0;
  return { subtotal, discount, total: subtotal - discount };
}

/**
 * Final totals. `promo` must already have passed checkPromo. The delivery fee is charged for
 * home delivery only and is never discounted.
 */
export function computeTotals(input: {
  lines: PriceLine[];
  promo: AppliedPromo | null;
  deliveryType: DeliveryType;
  homeDeliveryFee: number;
}): Totals {
  const { subtotal, discount } = cartTotals(input.lines, input.promo);
  const delivery_fee = input.deliveryType === "home" ? input.homeDeliveryFee : 0;
  return { subtotal, discount, delivery_fee, total: subtotal - discount + delivery_fee };
}
