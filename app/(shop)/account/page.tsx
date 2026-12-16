import type { Metadata } from "next";
import AccountView, { type AccountOrder } from "@/components/account/AccountView";
import { getSettings } from "@/lib/data";
import { linkGuestOrders } from "@/lib/server/guest-orders";
import { orderConfirmationPath } from "@/lib/server/order-token";
import { createClient } from "@/lib/supabase/server";

// Reads the signed-in customer's session and orders: never prerendered or shared.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "My Account | Zarachills" },
  description: "View your orders, track deliveries, and manage your Zarachills account.",
  robots: { index: false, follow: false },
};

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const sp = await searchParams;
  const flag = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <AccountView user={null} orders={[]} profile={null} addresses={[]} states={[]} authError={flag("auth_error") === "1"} />;
  }

  // Guest orders placed with this (confirmed) email become this account's orders.
  if (user.email && user.email_confirmed_at) await linkGuestOrders(user.id, user.email);

  const [{ data: orderRows }, { data: profile }, { data: addresses }, settings] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, order_number, status, delivery_type, total, created_at, order_items(id, name, quantity, products(image_url), bundles(image_url))",
      )
      .eq("user_id", user.id) // explicit: admins can read every order under RLS
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("addresses").select("id, label, address, state, is_default").eq("user_id", user.id).order("is_default", { ascending: false }),
    getSettings(),
  ]);

  type Img = { image_url: string | null } | { image_url: string | null }[] | null;
  const first = (v: Img) => (Array.isArray(v) ? (v[0] ?? null) : v);
  const orders: AccountOrder[] = (orderRows ?? []).map((o) => ({
    id: o.id,
    order_number: o.order_number,
    status: o.status,
    delivery_type: o.delivery_type,
    total: o.total,
    created_at: o.created_at,
    link: orderConfirmationPath(o.id),
    items: ((o.order_items ?? []) as unknown as { id: string; name: string; quantity: number; products: Img; bundles: Img }[]).map((i) => ({
      id: i.id,
      name: i.name,
      quantity: i.quantity,
      image_url: first(i.products)?.image_url ?? first(i.bundles)?.image_url ?? null,
    })),
  }));

  return (
    <AccountView
      user={{ id: user.id, email: user.email ?? "" }}
      orders={orders}
      profile={profile ?? { full_name: null, phone: null }}
      addresses={addresses ?? []}
      states={settings?.delivery_states ?? []}
      resetMode={flag("reset") === "1"}
    />
  );
}
