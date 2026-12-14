import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: { absolute: "Shopping Cart | Zarachills" },
  description: "Review your selected organic blends and proceed to checkout.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartView />;
}
