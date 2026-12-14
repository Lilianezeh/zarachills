import type { Metadata } from "next";
import ReviewsList, { type ReviewRow } from "@/components/admin/ReviewsList";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  const { db } = await requireAdminPage();
  const { data, error } = await db
    .from("reviews")
    .select("id, name, location, rating, body, approved, created_at, products(name)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`reviews: ${error.message}`);
  type Row = Omit<ReviewRow, "product"> & { products: { name: string } | { name: string }[] | null };
  const reviews: ReviewRow[] = ((data ?? []) as unknown as Row[]).map(({ products, ...r }) => ({
    ...r,
    product: (Array.isArray(products) ? products[0] : products)?.name ?? "a deleted product",
  }));
  return <ReviewsList reviews={reviews} />;
}
