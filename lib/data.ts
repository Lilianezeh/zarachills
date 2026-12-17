// Data errors throw on purpose: during ISR a failed refresh keeps the last good page, and a failed
// build stops instead of prerendering an empty shop or a cached "not found".
import { cache } from "react";
import { summarizeRatings } from "@/lib/ratings";
import { fetchAll } from "@/lib/server/fetch-all";
import { createPublicClient } from "@/lib/supabase/public";
import type { BlogPost, Bundle, BundleWithItems, Product, ProductDetail, Review, Settings } from "@/lib/types";
import { bundleBadge } from "@/lib/discount";

const PRODUCT_COLUMNS =
  "id, slug, name, tagline, description, category, badge, goals, price, compare_at_price, image_url, sort_order, stock";
const BUNDLE_COLUMNS =
  "id, slug, name, description, badge, price, compare_at_price, image_url, sort_order";

const withBadge = <T extends Pick<Bundle, "badge" | "price" | "compare_at_price">>(b: T): T => ({
  ...b,
  badge: bundleBadge(b.badge, b.price, b.compare_at_price),
});

/**
 * Adds `stock` to bundles (0 = out of stock). Read separately and forgiving on purpose: if
 * supabase/phase-5a-admin.sql has not been run yet the column does not exist, and the shop must
 * keep working (no bundle is then shown as out of stock).
 */
async function withBundleStock<T extends { id: string }>(bundles: T[]): Promise<(T & { stock: number | null })[]> {
  if (bundles.length === 0) return [];
  const { data, error } = await createPublicClient().from("bundles").select("id, stock");
  if (error) {
    console.warn(`bundle stock not available (run supabase/phase-5a-admin.sql): ${error.message}`);
    return bundles.map((b) => ({ ...b, stock: null }));
  }
  const stock = new Map((data ?? []).map((r) => [r.id as string, (r.stock ?? null) as number | null]));
  return bundles.map((b) => ({ ...b, stock: stock.get(b.id) ?? null }));
}

/** Average and count of approved reviews per product. */
const getRatings = cache(async () => {
  const db = createPublicClient();
  const rows = await fetchAll<{ product_id: string; rating: number }>((from, to) =>
    db.from("reviews").select("product_id, rating").eq("approved", true).order("id").range(from, to),
  );
  return summarizeRatings(rows);
});

async function withRatings<T extends { id: string }>(products: T[]) {
  const ratings = await getRatings();
  return products.map((p) => ({ ...p, rating: ratings.get(p.id) }));
}

/** One product's approved reviews, newest first. */
export const getProductReviews = cache(async (productId: string): Promise<Review[]> => {
  const db = createPublicClient();
  return fetchAll<Review>((from, to) =>
    db
      .from("reviews")
      .select("id, name, location, rating, body, created_at")
      .eq("product_id", productId)
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to),
  );
});

/** Single-row settings table (WhatsApp number, phone, email, homepage stats...). */
export const getSettings = cache(async (): Promise<Settings | null> => {
  const { data, error } = await createPublicClient()
    .from("settings")
    .select("whatsapp_number, phone, email, stats, delivery_states")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`getSettings: ${error.message}`);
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
  if (error) throw new Error(`getFeaturedBlends: ${error.message}`);
  return withRatings(data ?? []);
});

export const getBundles = cache(async (limit?: number): Promise<Bundle[]> => {
  let query = createPublicClient()
    .from("bundles")
    .select(BUNDLE_COLUMNS)
    .eq("is_active", true)
    .order("sort_order");
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw new Error(`getBundles: ${error.message}`);
  return withBundleStock((data ?? []).map(withBadge));
});

/** All active products (blends and snacks) in display order, for /shop. */
export const getAllProducts = cache(async (): Promise<Product[]> => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getAllProducts: ${error.message}`);
  return withRatings(data ?? []);
});

/** The six blends (used by the quiz to resolve recommended slugs). */
export const getBlends = cache(async (): Promise<Product[]> => {
  const all = await getAllProducts();
  return all.filter((p) => p.category === "blend");
});

export const getProductSlugs = async (): Promise<string[]> => {
  const { data, error } = await createPublicClient().from("products").select("slug").eq("is_active", true);
  if (error) throw new Error(`getProductSlugs: ${error.message}`);
  return (data ?? []).map((p) => p.slug);
};

/** Read on its own so product pages keep working before supabase/phase-6-nafdac.sql is run. */
async function getNafdacNumber(productId: string): Promise<string | null> {
  const { data, error } = await createPublicClient().from("products").select("nafdac_number").eq("id", productId).maybeSingle();
  if (error) {
    console.warn(`NAFDAC number not available (run supabase/phase-6-nafdac.sql): ${error.message}`);
    return null;
  }
  return (data?.nafdac_number as string | null | undefined) ?? null;
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(`${PRODUCT_COLUMNS}, ingredients, nutrition, benefits`)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`getProductBySlug: ${error.message}`);
  if (!data) return null;
  const product = { ...(data as ProductDetail), nafdac_number: await getNafdacNumber(data.id) };
  return (await withRatings([product]))[0];
});

/** "You May Also Like": the first 4 other products, as on the old site. */
export const getRelatedProducts = cache(async (productId: string): Promise<Product[]> => {
  const all = await getAllProducts();
  return all.filter((p) => p.id !== productId).slice(0, 4);
});

/** Bundles with their "Includes" product names from bundle_items. */
export const getBundlesWithItems = cache(async (): Promise<BundleWithItems[]> => {
  const { data, error } = await createPublicClient()
    .from("bundles")
    .select(`${BUNDLE_COLUMNS}, bundle_items(quantity, product:products(name, sort_order))`)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getBundlesWithItems: ${error.message}`);
  type Row = Bundle & {
    bundle_items: { quantity: number; product: { name: string; sort_order: number } | null }[];
  };
  const rows = ((data ?? []) as unknown as Row[]).map(({ bundle_items, ...bundle }) => ({
    ...bundle,
    includes: [...bundle_items]
      .filter((i) => i.product)
      .sort((a, b) => a.product!.sort_order - b.product!.sort_order)
      .map((i) => (i.quantity > 1 ? `${i.quantity}x ${i.product!.name}` : i.product!.name)),
  }));
  return withBundleStock(rows.map(withBadge));
});

const BLOG_COLUMNS = "id, slug, title, excerpt, body, cover_url, category, author, read_minutes, published_at";

/** Published posts (published_at set and not in the future), newest first. Drafts have no date. */
export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  const { data, error } = await createPublicClient()
    .from("blog_posts")
    .select(BLOG_COLUMNS)
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
  if (error) throw new Error(`getBlogPosts: ${error.message}`);
  return (data ?? []) as BlogPost[];
});

export const getBlogPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const { data, error } = await createPublicClient()
    .from("blog_posts")
    .select(BLOG_COLUMNS)
    .eq("slug", slug)
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error(`getBlogPostBySlug: ${error.message}`);
  return data as BlogPost | null;
});

/** Delivery fee and pickup address, for the shipping page. */
export const getShippingSettings = cache(async () => {
  const { data, error } = await createPublicClient()
    .from("settings")
    .select("home_delivery_fee, pickup_address")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`getShippingSettings: ${error.message}`);
  return data as { home_delivery_fee: number; pickup_address: string | null } | null;
});
