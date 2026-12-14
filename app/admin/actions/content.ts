"use server";

import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { adminAction } from "@/lib/server/admin-auth";
import { revalidateBlog, revalidateSite } from "@/lib/server/revalidate";

const uuid = z.string().uuid();
const firstIssue = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form.";

// ---------- Blog ----------
const nullable = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const postSchema = z.object({
  id: uuid.nullable(),
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes only"),
  excerpt: nullable(500),
  body: nullable(100_000),
  cover_url: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https?:\/\//i.test(v) || v.startsWith("/"), "Cover must be a URL or start with /")
    .transform((v) => v || null),
  category: z.enum(["Fitness", "Wellness", "Nutrition"]).nullable(),
  author: z.string().trim().min(1, "Author is required").max(120),
  read_minutes: z.number().int().min(1).max(240).nullable(),
  featured: z.boolean(),
  /** ISO timestamp, or null to keep it as a draft. */
  published_at: z
    .string()
    .nullable()
    .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Invalid publish date")
    .transform((v) => (v ? new Date(v).toISOString() : null)),
});
export type PostInput = z.input<typeof postSchema>;

export async function savePost(input: PostInput): Promise<ActionResult<{ id: string }>> {
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, ...row } = parsed.data;
  return adminAction(async (db) => {
    const dup = (e: { code?: string; message: string }) =>
      e.code === "23505" ? "That slug is already used by another post." : e.message;
    if (id) {
      const { data: before } = await db.from("blog_posts").select("slug").eq("id", id).maybeSingle();
      const { data, error } = await db.from("blog_posts").update(row).eq("id", id).select("id");
      if (error) return fail(dup(error));
      if (!data?.length) return fail("Post not found.");
      revalidateBlog(before?.slug);
      revalidateBlog(row.slug);
      return ok({ id });
    }
    const { data, error } = await db.from("blog_posts").insert(row).select("id").single();
    if (error) return fail(dup(error));
    revalidateBlog(row.slug);
    return ok({ id: data.id as string });
  });
}

export async function deletePost(postId: string): Promise<ActionResult> {
  if (!uuid.safeParse(postId).success) return fail("Invalid post.");
  return adminAction(async (db) => {
    const { data, error } = await db.from("blog_posts").delete().eq("id", postId).select("slug");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Post not found.");
    revalidateBlog(data[0].slug);
    return ok();
  });
}

// ---------- Promo codes ----------
const promoSchema = z
  .object({
    id: uuid.nullable(),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "Code: 3–30 letters, numbers, dashes or underscores"),
    kind: z.enum(["percent", "amount"]),
    value: z.number().min(0),
    min_order: z.number().int().min(0).nullable(),
    max_uses: z.number().int().min(1).nullable(),
    expires_at: z
      .string()
      .nullable()
      .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Invalid expiry date")
      .transform((v) => (v ? new Date(v).toISOString() : null)),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.kind === "percent" && (v.value <= 0 || v.value > 100)) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "Percent must be between 1 and 100" });
    }
    if (v.kind === "amount" && (!Number.isInteger(v.value) || v.value <= 0)) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "Amount must be a whole number of naira" });
    }
  });
export type PromoInput = z.input<typeof promoSchema>;

export async function savePromo(input: PromoInput): Promise<ActionResult> {
  const parsed = promoSchema.safeParse(input);
  if (!parsed.success) return fail(firstIssue(parsed.error));
  const { id, kind, value, ...rest } = parsed.data;
  const row = {
    ...rest,
    discount_percent: kind === "percent" ? value : null,
    discount_amount: kind === "amount" ? value : null,
  };
  return adminAction(async (db) => {
    const dup = (e: { code?: string; message: string }) => (e.code === "23505" ? "That code already exists." : e.message);
    if (id) {
      const { data, error } = await db.from("promo_codes").update(row).eq("id", id).select("id");
      if (error) return fail(dup(error));
      if (!data?.length) return fail("Promo code not found.");
    } else {
      const { error } = await db.from("promo_codes").insert(row);
      if (error) return fail(dup(error));
    }
    return ok();
  });
}

export async function setPromoActive(promoId: string, active: boolean): Promise<ActionResult> {
  if (!uuid.safeParse(promoId).success) return fail("Invalid promo code.");
  return adminAction(async (db) => {
    const { error } = await db.from("promo_codes").update({ active: !!active }).eq("id", promoId);
    return error ? fail(error.message) : ok();
  });
}

export async function deletePromo(promoId: string): Promise<ActionResult> {
  if (!uuid.safeParse(promoId).success) return fail("Invalid promo code.");
  return adminAction(async (db) => {
    const { data, error } = await db.from("promo_codes").delete().eq("id", promoId).select("id");
    if (error) return fail(error.message);
    return data?.length ? ok() : fail("Promo code not found.");
  });
}

// ---------- Reviews ----------
export async function setReviewApproved(reviewId: string, approved: boolean): Promise<ActionResult> {
  if (!uuid.safeParse(reviewId).success) return fail("Invalid review.");
  return adminAction(async (db) => {
    const { data, error } = await db.from("reviews").update({ approved: !!approved }).eq("id", reviewId).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Review not found.");
    revalidateSite();
    return ok();
  });
}

export async function deleteReview(reviewId: string): Promise<ActionResult> {
  if (!uuid.safeParse(reviewId).success) return fail("Invalid review.");
  return adminAction(async (db) => {
    const { data, error } = await db.from("reviews").delete().eq("id", reviewId).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("Review not found.");
    revalidateSite();
    return ok();
  });
}
