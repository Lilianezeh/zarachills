import type { Metadata } from "next";
import CatalogueList from "@/components/admin/CatalogueList";
import { bundleBadge } from "@/lib/discount";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Bundles" };

export default async function BundlesPage() {
  const { db } = await requireAdminPage();
  const { data, error } = await db
    .from("bundles")
    .select("id, slug, name, badge, price, compare_at_price, image_url, is_active, stock, sort_order, bundle_items(quantity, products(name))")
    .order("sort_order");
  if (error) throw new Error(`bundles: ${error.message}`);

  type Item = { quantity: number; products: { name: string } | { name: string }[] | null };
  return (
    <CatalogueList
      kind="bundle"
      rows={(data ?? []).map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        image_url: b.image_url,
        price: b.price,
        compare_at_price: b.compare_at_price,
        badge: bundleBadge(b.badge, b.price, b.compare_at_price),
        detail: ((b.bundle_items ?? []) as unknown as Item[])
          .map((i) => {
            const name = (Array.isArray(i.products) ? i.products[0] : i.products)?.name ?? "?";
            return i.quantity > 1 ? `${i.quantity}x ${name}` : name;
          })
          .join(", "),
        is_active: b.is_active,
        out_of_stock: b.stock === 0,
      }))}
    />
  );
}
