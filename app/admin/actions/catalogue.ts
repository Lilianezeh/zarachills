"use server";

import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { compareAtFor, customBadge, priceError } from "@/lib/discount";
import { adminAction } from "@/lib/server/admin-auth";
import { revalidateSite } from "@/lib/server/revalidate";

const GOAL_IDS = ["fat-loss", "weight-gain", "energy", "recovery", "hydration", "wellness"] as const;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);
const list = z.array(z.string().trim().min(1).max(200)).max(40);
const money = z
  .number()
  .int("Prices must be in whole naira.")
  .min(0, "Prices cannot be negative.")
  .max(100_000_000, "That price is too high.");
// An uploaded image (https URL) or a file served from /public.
const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v) || v.startsWith("/"), "Image must be a URL or start with /")
  .transform((v) => v || null);

const base = {
  id: z.string().uuid().nullable(),
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().toLowerCase().min(1, "Slug is required").max(80).regex(SLUG, "Slug: lowercase letters, numbers and dashes only"),
  price: money,
  /** Equal to `price` when there is no discount. */
  original_price: money,
  image_url: imageUrl,
  is_active: z.boolean(),
  out_of_stock: z.boolean(),
  /** Current stock value, kept as is while the product is not out of stock. */
  stock: z.number().int().min(0).nullable(),
  sort_order: z.number().int().min(0).max(10_000),
};

const checkPrices = (v: { price: number; original_price: number }, ctx: z.RefinementCtx) => {
  const error = priceError(v.original_price, v.price);
  if (error) ctx.addIssue({ code: "custom", message: error.message });
};

const productSchema = z.object({
  ...base,
  tagline: text(200),
  description: text(4000),
  category: z.enum(["blend", "snack"]),
  badge: z.enum(["Best Seller", "Popular", "New", "Trending"]).nullable(),
  goals: z.array(z.enum(GOAL_IDS)),
  ingredients: list,
  nutrition: z.array(z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(60) })).max(30),
  benefits: list,
  how_to_use: text(2000),
  barcode: z
    .string()
    .trim()
    .max(14)
    .regex(/^(\d{8,14})?$/, "Barcode must be 8–14 digits (EAN or UPC)")
    .transform((v) => v || null),
  nafdac_number: text(40),
}).superRefine(checkPrices);

const bundleSchema = z.object({
  ...base,
  description: text(2000),
  /** Blank, or a typed percentage, is stored as null: the shop then works out "Save X%". */
  badge: z.string().max(40).transform(customBadge),
  items: z
    .array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Add at least one product to the bundle")
    .max(20),
}).superRefine(checkPrices);

export type ProductInput = z.input<typeof productSchema>;
export type BundleInput = z.input<typeof bundleSchema>;

const stockValue = (v: { out_of_stock: boolean; stock: number | null }) =>
  v.out_of_stock ? 0 : v.stock === 0 ? null : v.stock;

const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form.";
const dbMessage = (e: { code?: string; message: string }) =>
  e.code === "23505" ? "That slug is already used by another item. Pick a different one." : e.message;

export async function saveProduct(input: ProductInput): Promise<ActionResult<{ id: string }>> {
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, out_of_stock, stock, original_price, ...rest } = parsed.data;
  void out_of_stock;
  void stock;
  const row = {
    ...rest,
    compare_at_price: compareAtFor(original_price, rest.price),
    stock: stockValue(parsed.data),
    updated_at: new Date().toISOString(),
  };

  return adminAction(async (db) => {
    const write = async (values: Partial<typeof row>) => {
      if (id) {
        const { data, error } = await db.from("products").update(values).eq("id", id).select("id");
        return { error, id: data?.length ? id : null };
      }
      const { data, error } = await db.from("products").insert(values).select("id").single();
      return { error, id: (data?.id as string | undefined) ?? null };
    };

    let result = await write(row);
    // Before supabase/phase-6-nafdac.sql is run the column does not exist: saving must still work.
    if (result.error?.message.includes("nafdac_number")) {
      if (row.nafdac_number) return fail("Run supabase/phase-6-nafdac.sql in Supabase before adding a NAFDAC number.");
      const { nafdac_number, ...rest } = row;
      void nafdac_number;
      result = await write(rest);
    }
    if (result.error) return fail(dbMessage(result.error));
    if (!result.id) return fail("Product not found.");
    revalidateSite();
    return ok({ id: result.id });
  });
}

/** Quick toggles from the list: hide/show and out of stock. */
export async function setProductFlags(
  productId: string,
  flags: { is_active?: boolean; out_of_stock?: boolean },
): Promise<ActionResult> {
  const parsed = z
    .object({ id: z.string().uuid(), flags: z.object({ is_active: z.boolean().optional(), out_of_stock: z.boolean().optional() }) })
    .safeParse({ id: productId, flags });
  if (!parsed.success) return fail("Invalid request.");
  return adminAction(async (db) => {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (parsed.data.flags.is_active !== undefined) patch.is_active = parsed.data.flags.is_active;
    if (parsed.data.flags.out_of_stock !== undefined) patch.stock = parsed.data.flags.out_of_stock ? 0 : null;
    const { data, error } = await db.from("products").update(patch).eq("id", parsed.data.id).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Product not found.");
    revalidateSite();
    return ok();
  });
}

export async function saveBundle(input: BundleInput): Promise<ActionResult<{ id: string }>> {
  const parsed = bundleSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, items, out_of_stock, stock, original_price, ...rest } = parsed.data;
  void out_of_stock;
  void stock;
  const row = { ...rest, compare_at_price: compareAtFor(original_price, rest.price), stock: stockValue(parsed.data) };
  // The same product twice would break the (bundle_id, product_id) key: merge quantities.
  const merged = new Map<string, number>();
  for (const it of items) merged.set(it.product_id, (merged.get(it.product_id) ?? 0) + it.quantity);

  return adminAction(async (db) => {
    let bundleId = id;
    if (bundleId) {
      const { data, error } = await db.from("bundles").update(row).eq("id", bundleId).select("id");
      if (error) return fail(dbMessage(error));
      if (!data?.length) return fail("Bundle not found.");
    } else {
      const { data, error } = await db.from("bundles").insert(row).select("id").single();
      if (error) return fail(dbMessage(error));
      bundleId = data.id as string;
    }
    const { error: delError } = await db.from("bundle_items").delete().eq("bundle_id", bundleId);
    if (delError) return fail(delError.message);
    const { error: itemsError } = await db
      .from("bundle_items")
      .insert([...merged].map(([product_id, quantity]) => ({ bundle_id: bundleId, product_id, quantity })));
    if (itemsError) return fail(`Bundle saved, but its products were not: ${itemsError.message}`);
    revalidateSite();
    return ok({ id: bundleId });
  });
}

export async function setBundleFlags(
  bundleId: string,
  flags: { is_active?: boolean; out_of_stock?: boolean },
): Promise<ActionResult> {
  const parsed = z
    .object({ id: z.string().uuid(), flags: z.object({ is_active: z.boolean().optional(), out_of_stock: z.boolean().optional() }) })
    .safeParse({ id: bundleId, flags });
  if (!parsed.success) return fail("Invalid request.");
  return adminAction(async (db) => {
    const patch: Record<string, unknown> = {};
    if (parsed.data.flags.is_active !== undefined) patch.is_active = parsed.data.flags.is_active;
    if (parsed.data.flags.out_of_stock !== undefined) patch.stock = parsed.data.flags.out_of_stock ? 0 : null;
    const { data, error } = await db.from("bundles").update(patch).eq("id", parsed.data.id).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Bundle not found.");
    revalidateSite();
    return ok();
  });
}
