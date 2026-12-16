import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { OrderError, createOrder, orderInputSchema } from "@/lib/server/orders";
import { allowAttempt } from "@/lib/server/rate-limit";
import { TOO_MANY_ATTEMPTS } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * POST /api/orders: creates an order. All prices, the promo discount and the delivery fee are
 * recomputed here from the database; any price sent by the browser is ignored. The row is
 * inserted with the service-role key.
 */
export async function POST(request: Request) {
  if (!(await allowAttempt("order"))) {
    return NextResponse.json({ error: TOO_MANY_ATTEMPTS }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = orderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  try {
    const created = await createOrder(createAdminClient(), parsed.data);
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    if (e instanceof OrderError) {
      return NextResponse.json({ error: e.message, ...e.extra }, { status: e.status });
    }
    console.error("POST /api/orders:", e);
    return NextResponse.json({ error: "Failed to place order. Please try again." }, { status: 500 });
  }
}
