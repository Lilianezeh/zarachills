import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { settlePaystackTransaction, verifyPaystackTransaction } from "@/lib/server/payments";

export const dynamic = "force-dynamic";

const schema = z.object({ reference: z.string().min(5).max(120) });

/**
 * Called by the browser after the Paystack popup reports success. The browser's word is not
 * trusted: we ask Paystack (GET /transaction/verify/:reference with the secret key) and check
 * status, currency and amount against the stored order before marking it paid.
 */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  try {
    const tx = await verifyPaystackTransaction(parsed.data.reference);
    if (!tx) return NextResponse.json({ ok: false, error: "Payment could not be verified" }, { status: 402 });
    const result = await settlePaystackTransaction(createAdminClient(), tx);
    if (!result.ok) {
      const status = result.reason === "not_found" ? 404 : 402;
      return NextResponse.json({ ok: false, error: "Payment could not be verified", reason: result.reason }, { status });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("POST /api/paystack/verify:", e);
    return NextResponse.json({ ok: false, error: "Could not verify payment" }, { status: 500 });
  }
}
