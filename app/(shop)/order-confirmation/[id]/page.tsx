import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderConfirmationView, { type ConfirmedOrder } from "@/components/checkout/OrderConfirmationView";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyOrderToken } from "@/lib/server/order-token";

// Reads one buyer's order: never prerendered or shared between visitors.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Order Confirmed | Zarachills" },
  description: "Your Zarachills order has been confirmed. Thank you for choosing functional nutrition.",
  robots: { index: false, follow: false },
  // Keeps the token in this page's address out of the referrer of wherever the buyer goes next.
  referrer: "strict-origin",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const [{ id }, { t }] = await Promise.all([params, searchParams]);
  const token = Array.isArray(t) ? t[0] : t;

  // Only the buyer has the signed link. A wrong or missing token looks the same as no such order.
  if (!UUID.test(id) || !verifyOrderToken(id, token)) notFound();

  const admin = createAdminClient();
  const [{ data: order }, { data: items }] = await Promise.all([
    admin
      .from("orders")
      .select(
        "id, order_number, delivery_type, delivery_address, preferred_time, payment_method, payment_status, subtotal, discount, total, status",
      )
      .eq("id", id)
      .maybeSingle(),
    admin
      .from("order_items")
      .select("name, unit_price, quantity, products(image_url), bundles(image_url)")
      .eq("order_id", id),
  ]);
  if (!order) notFound();

  const confirmed: ConfirmedOrder = {
    ...order,
    items: (items ?? []).map((i) => {
      const product = i.products as unknown as { image_url: string | null } | null;
      const bundle = i.bundles as unknown as { image_url: string | null } | null;
      return {
        name: i.name,
        price: i.unit_price,
        quantity: i.quantity,
        image_url: product?.image_url ?? bundle?.image_url ?? null,
      };
    }),
  };

  return <OrderConfirmationView order={confirmed} />;
}
