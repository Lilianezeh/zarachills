import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isOutOfStock } from "@/lib/stock";

export type CartInput = { id: string; type: "product" | "bundle"; quantity: number };

export type PricedLine = {
  id: string;
  type: "product" | "bundle";
  product_id: string | null;
  bundle_id: string | null;
  name: string;
  unit_price: number;
  quantity: number;
};

export class UnavailableItemsError extends Error {
  constructor() {
    super("Some items in your cart are no longer available. Please review your cart.");
  }
}

/**
 * Loads current prices and names from the database for the cart's ids. Whatever prices the
 * browser sent are ignored. Throws UnavailableItemsError if an id is missing, inactive or marked out of stock.
 */
export async function loadPricedLines(admin: SupabaseClient, items: CartInput[]): Promise<PricedLine[]> {
  // Merge duplicate ids so the same product twice is one line.
  const merged = new Map<string, CartInput>();
  for (const it of items) {
    const key = `${it.type}:${it.id}`;
    const prev = merged.get(key);
    merged.set(key, prev ? { ...prev, quantity: prev.quantity + it.quantity } : { ...it });
  }
  const list = [...merged.values()];
  const productIds = list.filter((i) => i.type === "product").map((i) => i.id);
  const bundleIds = list.filter((i) => i.type === "bundle").map((i) => i.id);

  const [products, bundles] = await Promise.all([
    productIds.length
      ? admin.from("products").select("id, name, price, stock").in("id", productIds).eq("is_active", true)
      : Promise.resolve({ data: [], error: null }),
    bundleIds.length
      ? admin.from("bundles").select("id, name, price").in("id", bundleIds).eq("is_active", true)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (products.error) throw new Error(`products: ${products.error.message}`);
  if (bundles.error) throw new Error(`bundles: ${bundles.error.message}`);

  // Bundle stock is read on its own and forgivingly: the column only exists once
  // supabase/phase-5a-admin.sql has been run, and orders must keep working until then.
  const bundleStock = new Map<string, number | null>();
  if (bundleIds.length) {
    const { data, error } = await admin.from("bundles").select("id, stock").in("id", bundleIds);
    if (!error) for (const r of data ?? []) bundleStock.set(r.id as string, (r.stock ?? null) as number | null);
  }

  const productMap = new Map((products.data ?? []).map((p) => [p.id as string, p]));
  const bundleMap = new Map((bundles.data ?? []).map((b) => [b.id as string, b]));

  return list.map((it) => {
    const row = it.type === "product" ? productMap.get(it.id) : bundleMap.get(it.id);
    const stock = it.type === "product" ? (row as { stock?: number | null } | undefined)?.stock : bundleStock.get(it.id);
    if (!row || isOutOfStock({ stock })) throw new UnavailableItemsError();
    return {
      id: it.id,
      type: it.type,
      product_id: it.type === "product" ? it.id : null,
      bundle_id: it.type === "bundle" ? it.id : null,
      name: row.name as string,
      unit_price: row.price as number,
      quantity: it.quantity,
    };
  });
}
