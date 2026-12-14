import type { Metadata } from "next";
import BundleForm, { EMPTY_BUNDLE } from "@/components/admin/BundleForm";
import { requireAdminPage } from "@/lib/server/admin-auth";

export const metadata: Metadata = { title: "New bundle" };

export default async function NewBundlePage() {
  const { db } = await requireAdminPage();
  const { data } = await db.from("products").select("id, name").order("sort_order");
  return <BundleForm initial={EMPTY_BUNDLE} products={data ?? []} />;
}
