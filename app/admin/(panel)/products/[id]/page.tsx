import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductForm, { type ProductFormValues } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/server/admin-auth";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Edit product" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { db } = await requireAdminPage();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { data: p, error } = await db.from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`product: ${error.message}`);
  if (!p) notFound();

  const initial: ProductFormValues = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    tagline: p.tagline ?? "",
    description: p.description ?? "",
    category: p.category,
    badge: p.badge ?? "",
    goals: p.goals ?? [],
    price: String(p.price),
    compare_at_price: p.compare_at_price == null ? "" : String(p.compare_at_price),
    image_url: p.image_url ?? "",
    barcode: p.barcode ?? "",
    nafdac_number: p.nafdac_number ?? "",
    ingredients: p.ingredients ?? [],
    how_to_use: p.how_to_use ?? "",
    nutrition: Array.isArray(p.nutrition) ? p.nutrition : [],
    benefits: p.benefits ?? [],
    is_active: p.is_active,
    out_of_stock: p.stock === 0,
    stock: p.stock,
    sort_order: String(p.sort_order ?? 0),
  };
  return <ProductForm initial={initial} siteUrl={SITE_URL} />;
}
