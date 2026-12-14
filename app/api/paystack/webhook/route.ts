import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { type PaystackTransaction, settlePaystackTransaction } from "@/lib/server/payments";

export const dynamic = "force-dynamic";

function validSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Paystack webhook. The x-paystack-signature header must equal HMAC-SHA512(raw body, secret key).
 * charge.success marks the order paid, idempotently (Paystack retries; only the first call
 * changes the order and sends emails).
 */
export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const rawBody = await request.text(); // raw text: the signature covers the exact bytes
  if (!validSignature(rawBody, request.headers.get("x-paystack-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string; data?: PaystackTransaction };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data) {
    try {
      const result = await settlePaystackTransaction(createAdminClient(), event.data);
      if (!result.ok) console.warn("paystack webhook: not settled:", result.reason, event.data.reference);
    } catch (e) {
      console.error("paystack webhook:", e);
      return NextResponse.json({ error: "Processing failed" }, { status: 500 }); // Paystack will retry
    }
  }
  return NextResponse.json({ received: true });
}
