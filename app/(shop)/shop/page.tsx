import type { Metadata } from "next";
import { Suspense } from "react";
import ShopContent, { ShopFallback } from "@/components/shop/ShopContent";
import { getAllProducts } from "@/lib/data";

export const revalidate = 300;

const description =
  "Browse all Zarachills organic fruit blends for fat burn, weight gain, energy, recovery, hydration, and wellness.";

export const metadata: Metadata = {
  title: { absolute: "Shop Organic Blends | Zarachills" },
  description,
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop Organic Blends | Zarachills",
    description,
    images: ["/images/og-image.png"],
  },
};

export default async function ShopPage() {
  const products = await getAllProducts();
  return (
    <Suspense fallback={<ShopFallback products={products} />}>
      <ShopContent products={products} />
    </Suspense>
  );
}
