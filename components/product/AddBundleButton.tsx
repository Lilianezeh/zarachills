"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import type { Bundle } from "@/lib/types";

export default function AddBundleButton({ bundle }: { bundle: Bundle }) {
  const { addItem } = useCart();
  const router = useRouter();

  return (
    <button
      onClick={() => {
        addItem({
          id: bundle.id,
          name: bundle.name,
          slug: bundle.slug,
          price: bundle.price,
          image_url: bundle.image_url,
          type: "bundle",
        });
        router.push("/cart");
      }}
      className="btn-primary w-full"
    >
      Add to Cart
    </button>
  );
}
