import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BundleForm, { type BundleFormValues } from "@/components/admin/BundleForm";
import { requireAdminPage } from "@/lib/server/admin-auth";
import { customBadge } from "@/lib/discount";
import { loadPrices } from "@/lib/admin/price-fields";

export const metadata: Metadata = { title: "Edit bundle" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditBundlePage({ params }: PageProps<"/admin/bundles/[id]">) {
  const { db } = await requireAdminPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [{ data: b, error }, { data: items }, { data: products }] = await Promise.all([
    db.from("bundles").select("*").eq("id", id).maybeSingle(),
    db.from("bundle_items").select("product_id, quantity").eq("bundle_id", id),
    db.from("products").select("id, name").order("sort_order"),
  ]);
  if (error) throw new Error(`bundle: ${error.message}`);
  if (!b) notFound();

  const initial: BundleFormValues = {
    id: b.id,
    name: b.name,
    slug: b.slug,
    description: b.description ?? "",
    badge: customBadge(b.badge) ?? "",
    prices: loadPrices(b.price, b.compare_at_price),
    image_url: b.image_url ?? "",
    is_active: b.is_active,
    out_of_stock: b.stock === 0,
    stock: b.stock ?? null,
    sort_order: String(b.sort_order ?? 0),
    items: items ?? [],
  };
  return <BundleForm initial={initial} products={products ?? []} />;
}
