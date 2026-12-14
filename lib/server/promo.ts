import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PromoRule } from "@/lib/pricing";

export async function fetchPromo(admin: SupabaseClient, rawCode: string): Promise<PromoRule | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const { data, error } = await admin
    .from("promo_codes")
    .select("code, discount_percent, discount_amount, min_order, max_uses, used_count, expires_at, active")
    .eq("code", code)
    .maybeSingle();
  if (error) throw new Error(`promo_codes: ${error.message}`);
  return data as PromoRule | null;
}

/** Counts one use. Compare-and-swap on used_count so two orders cannot both take the last use. */
export async function redeemPromo(admin: SupabaseClient, code: string, usedBefore: number): Promise<void> {
  const { error } = await admin
    .from("promo_codes")
    .update({ used_count: usedBefore + 1 })
    .eq("code", code)
    .eq("used_count", usedBefore);
  if (error) console.error("redeemPromo:", error.message);
}
