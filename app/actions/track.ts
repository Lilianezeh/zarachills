"use server";

import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { type OrderStatus, normalizeOrderNumber } from "@/lib/order-status";
import { samePhone } from "@/lib/phone";
import { allowAttempt } from "@/lib/server/rate-limit";
import { TOO_MANY_ATTEMPTS } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

// One message for every mismatch, so the form cannot be used to discover order numbers or phones.
const NOT_FOUND = "Order not found. Check your order number and phone number and try again.";

const schema = z.object({ order_number: z.string().trim().min(1).max(30), phone: z.string().trim().min(7).max(25) });

export type TrackedOrder = { order_number: string; status: OrderStatus };

/** Returns only the number and status: no names, addresses or items. */
export async function trackOrder(input: z.input<typeof schema>): Promise<ActionResult<TrackedOrder>> {
  if (!(await allowAttempt("track"))) return fail(TOO_MANY_ATTEMPTS);
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail(NOT_FOUND);

  const { data, error } = await createAdminClient()
    .from("orders")
    .select("order_number, status, customer_phone")
    .eq("order_number", normalizeOrderNumber(parsed.data.order_number))
    .maybeSingle();
  if (error) {
    console.error("trackOrder:", error.message);
    return fail("Something went wrong. Please try again.");
  }
  if (!data || !samePhone(data.customer_phone, parsed.data.phone)) return fail(NOT_FOUND);
  return ok({ order_number: data.order_number, status: data.status as OrderStatus });
}
