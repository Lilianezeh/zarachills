"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { type AppliedPromo, INVALID_PROMO_MESSAGE, checkPromo, promoDiscount, subtotalOf } from "@/lib/pricing";
import { UnavailableItemsError, loadPricedLines } from "@/lib/server/priced-lines";
import { fetchPromo } from "@/lib/server/promo";

const schema = z.object({
  code: z.string().trim().min(1).max(40),
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        type: z.enum(["product", "bundle"]),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(30),
});

export type PromoResult =
  | { ok: true; promo: AppliedPromo; discount: number }
  | { ok: false; message: string };

/**
 * Checks a promo code against promo_codes. The cart subtotal is recomputed here from database
 * prices (for the minimum-order rule); the browser's prices are not trusted.
 */
export async function applyPromoCode(input: z.input<typeof schema>): Promise<PromoResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: INVALID_PROMO_MESSAGE };

  try {
    const admin = createAdminClient();
    const [rule, lines] = await Promise.all([
      fetchPromo(admin, parsed.data.code),
      loadPricedLines(admin, parsed.data.items),
    ]);
    const subtotal = subtotalOf(lines);
    const check = checkPromo(rule, subtotal);
    if (!check.ok || !rule) return { ok: false, message: check.ok ? INVALID_PROMO_MESSAGE : check.message };
    const promo: AppliedPromo = {
      code: rule.code,
      discount_percent: rule.discount_percent,
      discount_amount: rule.discount_amount,
      min_order: rule.min_order,
    };
    return { ok: true, promo, discount: promoDiscount(promo, subtotal) };
  } catch (e) {
    if (e instanceof UnavailableItemsError) return { ok: false, message: e.message };
    console.error("applyPromoCode:", e);
    return { ok: false, message: "Could not check the promo code. Please try again." };
  }
}
