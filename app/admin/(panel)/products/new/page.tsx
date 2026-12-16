import type { Metadata } from "next";
import ProductForm, { EMPTY_PRODUCT } from "@/components/admin/ProductForm";
import { SITE_URL } from "@/lib/site";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireAdminPage();
  return <ProductForm initial={EMPTY_PRODUCT} siteUrl={SITE_URL} />;
}
