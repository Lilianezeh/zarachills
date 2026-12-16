import type { Metadata } from "next";
import PromoManager from "@/components/admin/PromoManager";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Promo codes" };

export default async function PromosPage() {
  const { db } = await requireAdminPage();
  const { data, error } = await db
    .from("promo_codes")
    .select("id, code, discount_percent, discount_amount, min_order, max_uses, used_count, expires_at, active")
    .order("code");
  if (error) throw new Error(`promo_codes: ${error.message}`);
  return <PromoManager promos={data ?? []} />;
}
