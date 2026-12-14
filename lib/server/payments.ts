import "server-only";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendOrderEmails } from "@/lib/server/email";

export type PaystackParams = {
  reference: string;
  /** Amount in kobo (naira x 100), computed from the stored order total. */
  amount: number;
  email: string;
  publicKey: string;
  orderNumber: string;
  /** Sent as Paystack metadata so the webhook can match a transaction to its order. */
  orderId: string;
};

type PayableOrder = { id: string; order_number: string; customer_email: string; total: number };

/** Gives the order a fresh Paystack reference (a new one per popup attempt). */
export async function initPaystackPayment(admin: SupabaseClient, order: PayableOrder): Promise<PaystackParams> {
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
  if (!publicKey) throw new Error("NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY is not set");
  const reference = `${order.order_number}-${randomBytes(5).toString("hex")}`;
  const { error } = await admin
    .from("orders")
    .update({ payment_ref: reference })
    .eq("id", order.id)
    .eq("payment_status", "awaiting_payment");
  if (error) throw new Error(`initPaystackPayment: ${error.message}`);
  return { reference, amount: order.total * 100, email: order.customer_email, publicKey,
    orderNumber: order.order_number,
    orderId: order.id,
  };
}

export type PaystackTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata?: { order_id?: string } | null;
};

/** GET https://api.paystack.co/transaction/verify/:reference, with the SECRET key (server only). */
export async function verifyPaystackTransaction(reference: string): Promise<PaystackTransaction | null> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_SECRET_KEY is not set");
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { status: boolean; data?: PaystackTransaction };
  return body.status && body.data ? body.data : null;
}

export type SettleResult =
  | { ok: true; changed: boolean; orderId: string }
  | { ok: false; reason: "not_found" | "amount_mismatch" | "not_successful" | "reference_reused" };

/**
 * Marks an order paid from a Paystack transaction that has been verified by the caller
 * (verify API or signed webhook). Idempotent: only the call that actually flips
 * awaiting_payment -> paid sends the emails; repeats return changed:false.
 */
export async function settlePaystackTransaction(
  admin: SupabaseClient,
  tx: PaystackTransaction,
): Promise<SettleResult> {
  if (tx.status !== "success" || tx.currency !== "NGN") return { ok: false, reason: "not_successful" };

  // Find the order by the reference we issued; fall back to the order id we put in metadata.
  let { data: order } = await admin
    .from("orders")
    .select("id, total, payment_status, payment_ref")
    .eq("payment_ref", tx.reference)
    .maybeSingle();
  if (!order && tx.metadata?.order_id) {
    const res = await admin
      .from("orders")
      .select("id, total, payment_status, payment_ref")
      .eq("id", tx.metadata.order_id)
      .eq("payment_method", "card")
      .maybeSingle();
    order = res.data;
  }
  if (!order) return { ok: false, reason: "not_found" };

  // The amount the customer paid must equal the total we stored (never trust the client).
  if (tx.amount !== order.total * 100) return { ok: false, reason: "amount_mismatch" };

  if (order.payment_status === "paid") return { ok: true, changed: false, orderId: order.id };

  const { data: updated, error } = await admin
    .from("orders")
    .update({ payment_status: "paid", payment_ref: tx.reference })
    .eq("id", order.id)
    .in("payment_status", ["awaiting_payment", "failed"])
    .select("id");
  if (error) {
    // 23505: another paid order already uses this reference.
    if (error.code === "23505") return { ok: false, reason: "reference_reused" };
    throw new Error(`settlePaystackTransaction: ${error.message}`);
  }
  if (!updated || updated.length === 0) return { ok: true, changed: false, orderId: order.id };

  await sendOrderEmails(admin, order.id);
  return { ok: true, changed: true, orderId: order.id };
}
