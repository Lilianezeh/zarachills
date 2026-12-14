import type { Metadata } from "next";
import CatalogueList from "@/components/admin/CatalogueList";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const { db } = await requireAdminPage();
  const { data, error } = await db
    .from("products")
    .select("id, slug, name, category, badge, goals, price, compare_at_price, image_url, is_active, stock, sort_order")
    .order("sort_order");
  if (error) throw new Error(`products: ${error.message}`);

  return (
    <CatalogueList
      kind="product"
      rows={(data ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        image_url: p.image_url,
        price: p.price,
        compare_at_price: p.compare_at_price,
        badge: p.badge,
        detail: [p.category, ...(p.goals ?? [])].join(", "),
        is_active: p.is_active,
        out_of_stock: p.stock === 0,
      }))}
    />
  );
}
