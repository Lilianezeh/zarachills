import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import type { Bundle, Product, Settings } from "@/lib/types";

const PRODUCT_COLUMNS =
  "id, slug, name, tagline, description, category, badge, goals, price, compare_at_price, image_url, sort_order";
const BUNDLE_COLUMNS =
  "id, slug, name, description, badge, price, compare_at_price, image_url, sort_order";

/** Single-row settings table (WhatsApp number, phone, email, homepage stats...). */
export const getSettings = cache(async (): Promise<Settings | null> => {
  const { data, error } = await createPublicClient()
    .from("settings")
    .select("whatsapp_number, phone, email, stats")
    .eq("id", 1)
    .maybeSingle();
  if (error) console.error("getSettings:", error.message);
  return data;
});

/**
 * Signature blends for the home page. The old site's "featured" set was the four blends that
 * carry a badge (Best Seller, Popular, New, Trending); `products` has no `featured` column,
 * so a badge is used as the marker. Up to 6, same cap as the old site.
 */
export const getFeaturedBlends = cache(async (): Promise<Product[]> => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("category", "blend")
    .eq("is_active", true)
    .not("badge", "is", null)
    .order("sort_order")
    .limit(6);
  if (error) console.error("getFeaturedBlends:", error.message);
  return data ?? [];
});

export const getBundles = cache(async (limit?: number): Promise<Bundle[]> => {
  let query = createPublicClient()
    .from("bundles")
    .select(BUNDLE_COLUMNS)
    .eq("is_active", true)
    .order("sort_order");
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) console.error("getBundles:", error.message);
  return data ?? [];
});
