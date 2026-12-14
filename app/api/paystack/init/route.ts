import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyOrderToken } from "@/lib/server/order-token";
import { initPaystackPayment } from "@/lib/server/payments";

export const dynamic = "force-dynamic";

const schema = z.object({ order_id: z.string().uuid(), token: z.string().min(10).max(200) });

/** Fresh Paystack reference for retrying the popup on an order that is still unpaid. */
export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !verifyOrderToken(parsed.data.order_id, parsed.data.token)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const admin = createAdminClient();
    const { data: order } = await admin
      .from("orders")
      .select("id, order_number, customer_email, total, payment_method, payment_status")
      .eq("id", parsed.data.order_id)
      .maybeSingle();
    if (!order || order.payment_method !== "card") {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (order.payment_status === "paid") {
      return NextResponse.json({ error: "This order is already paid" }, { status: 409 });
    }
    return NextResponse.json(await initPaystackPayment(admin, order));
  } catch (e) {
    console.error("POST /api/paystack/init:", e);
    return NextResponse.json({ error: "Could not start payment" }, { status: 500 });
  }
}
