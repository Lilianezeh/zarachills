"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { type ActionResult, fail, ok } from "@/lib/admin/result";
import { adminAction } from "@/lib/server/admin-auth";
import { sendStatusEmail } from "@/lib/server/email";

const id = z.string().uuid();
const STATUSES = ["pending", "processing", "delivered", "cancelled"] as const;
const PAYMENT_STATUSES = ["awaiting_payment", "paid", "failed", "refunded"] as const;

export async function updateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  const parsed = z.object({ id, status: z.enum(STATUSES) }).safeParse({ id: orderId, status });
  if (!parsed.success) return fail("Invalid status.");
  return adminAction(async (db) => {
    const { data, error } = await db
      .from("orders")
      .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
      .eq("id", parsed.data.id)
      .neq("status", parsed.data.status) // only a real change emails the customer
      .select("id");
    if (error) return fail(error.message);
    if (data?.length) await sendStatusEmail(db, parsed.data.id);
    else {
      const { data: exists } = await db.from("orders").select("id").eq("id", parsed.data.id).maybeSingle();
      if (!exists) return fail("Order not found.");
    }
    revalidatePath("/admin", "layout");
    return ok();
  });
}

export async function updatePaymentStatus(orderId: string, paymentStatus: string): Promise<ActionResult> {
  const parsed = z.object({ id, payment_status: z.enum(PAYMENT_STATUSES) }).safeParse({
    id: orderId,
    payment_status: paymentStatus,
  });
  if (!parsed.success) return fail("Invalid payment status.");
  return adminAction(async (db) => {
    const { data: order } = await db.from("orders").select("payment_method").eq("id", parsed.data.id).maybeSingle();
    if (!order) return fail("Order not found.");
    // Card orders become "paid" only through Paystack verification or its webhook, never by hand.
    if (order.payment_method === "card" && parsed.data.payment_status === "paid") {
      return fail("Card orders are marked paid automatically once Paystack confirms the payment.");
    }
    const { error } = await db
      .from("orders")
      .update({ payment_status: parsed.data.payment_status, updated_at: new Date().toISOString() })
      .eq("id", parsed.data.id);
    if (error) return fail(error.message);
    revalidatePath("/admin", "layout");
    return ok();
  });
}

export async function deleteOrder(orderId: string): Promise<ActionResult> {
  const parsed = id.safeParse(orderId);
  if (!parsed.success) return fail("Invalid order.");
  return adminAction(async (db) => {
    const { data, error } = await db.from("orders").delete().eq("id", parsed.data).select("id");
    if (error) return fail(error.message);
    if (!data?.length) return fail("This order could not be deleted. Refresh and try again.");
    revalidatePath("/admin", "layout");
    return ok();
  });
}

/** Short-lived signed link to a bank-transfer screenshot (the payment-proofs bucket is private). */
export async function getPaymentProofUrl(orderId: string): Promise<ActionResult<string>> {
  const parsed = id.safeParse(orderId);
  if (!parsed.success) return fail("Invalid order.");
  return adminAction(async (db) => {
    const { data: order } = await db.from("orders").select("proof_path").eq("id", parsed.data).maybeSingle();
    if (!order?.proof_path) return fail("No payment proof was uploaded for this order.");
    const { data, error } = await db.storage.from("payment-proofs").createSignedUrl(order.proof_path, 300);
    if (error || !data) return fail(error?.message ?? "Could not open the payment proof.");
    return ok(data.signedUrl);
  });
}
