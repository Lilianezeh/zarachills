import { dateParam, dayRange } from "@/lib/admin/order-filters";
import { searchTerm, toCsv } from "@/lib/admin/text";
import { getAdminState } from "@/lib/server/admin-auth";
import { fetchAll } from "@/lib/server/fetch-all";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Row = {
  order_number: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_type: string;
  delivery_address: string | null;
  subtotal: number;
  discount: number;
  total: number;
  promo_code: string | null;
  payment_method: string;
  status: string;
  notes: string | null;
  delivery_fee: number;
  payment_status: string;
  order_items: { name: string; quantity: number }[];
};

/** GET /admin/orders/export?status=&from=&to=&q= : orders as CSV. Admins only. */
export async function GET(request: Request) {
  const state = await getAdminState();
  if (state.status !== "admin") {
    return new Response("Forbidden", { status: state.status === "anon" ? 401 : 403, headers: { "Cache-Control": "no-store" } });
  }

  const params = new URL(request.url).searchParams;
  const status = ["pending", "processing", "delivered", "cancelled"].find((s) => s === params.get("status"));
  const q = searchTerm(params.get("q"));
  const from = dateParam(params.get("from"));
  const to = dateParam(params.get("to"));
  const { gte, lt } = dayRange(from, to);

  const db = await createClient();
  const rows = await fetchAll<Row>((start, end) => {
    let query = db
      .from("orders")
      .select(
        "order_number, created_at, customer_name, customer_email, customer_phone, delivery_type, delivery_address, subtotal, discount, total, promo_code, payment_method, status, notes, delivery_fee, payment_status, order_items(name, quantity)",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, end);
    if (status) query = query.eq("status", status);
    if (gte) query = query.gte("created_at", gte);
    if (lt) query = query.lt("created_at", lt);
    if (q) query = query.or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_email.ilike.%${q}%`);
    return query;
  });

  // Same columns, in the same order, as the old admin's export; delivery fee and payment status added at the end.
  const csv = toCsv(
    ["Order Number", "Date", "Customer Name", "Email", "Phone", "Delivery Type", "Address", "Items", "Subtotal", "Discount", "Total", "Promo Code", "Payment Method", "Status", "Notes", "Delivery Fee", "Payment Status"],
    rows.map((o) => [
      o.order_number,
      new Date(o.created_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }),
      o.customer_name,
      o.customer_email,
      o.customer_phone,
      o.delivery_type,
      o.delivery_address,
      o.order_items.map((i) => `${i.name} x${i.quantity}`).join(" | "),
      o.subtotal,
      o.discount,
      o.total,
      o.promo_code,
      o.payment_method,
      o.status,
      o.notes,
      o.delivery_fee,
      o.payment_status,
    ]),
  );
  const range = from || to ? `${from ?? "start"}-to-${to ?? "today"}` : "all";
  return new Response(`\ufeff${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${range}${status ? `-${status}` : ""}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
