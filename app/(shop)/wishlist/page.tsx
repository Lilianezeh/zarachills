import type { Metadata } from "next";
import WishlistView from "@/components/product/WishlistView";

export const metadata: Metadata = {
  title: { absolute: "My Wishlist | Zarachills" },
  description: "Your saved organic blends for later purchase.",
  robots: { index: false, follow: true },
};

export default function WishlistPage() {
  return <WishlistView />;
}
