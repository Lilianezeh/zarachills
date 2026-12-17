"use server";

import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { allowAttempt } from "@/lib/server/rate-limit";
import { TOO_MANY_ATTEMPTS } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

const ERROR = "Something went wrong. Please try again.";

const schema = z.object({
  product_id: z.string().uuid(),
  name: z.string().trim().min(1, "Enter your name").max(80),
  location: z.string().trim().max(80).transform((v) => v || null),
  rating: z.number().int().min(1, "Choose a star rating").max(5),
  body: z.string().trim().min(1, "Write a comment").max(2000),
  website: z.string().max(500), // honeypot
});

/** Saves a review as unapproved; it counts only after an admin approves it. */
export async function submitReview(input: z.input<typeof schema>): Promise<ActionResult> {
  if (!(await allowAttempt("review"))) return fail(TOO_MANY_ATTEMPTS);
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? ERROR);
  const { website, ...review } = parsed.data;
  if (website) return ok();

  const db = createAdminClient();
  const { data: product } = await db.from("products").select("id").eq("id", review.product_id).eq("is_active", true).maybeSingle();
  if (!product) return fail(ERROR);
  const { error } = await db.from("reviews").insert({ ...review, approved: false });
  if (error) {
    console.error("submitReview:", error.message);
    return fail(ERROR);
  }
  return ok();
}
