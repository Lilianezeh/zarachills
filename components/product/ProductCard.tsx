"use client";

import SiteImage from "@/components/SiteImage";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HeartIcon, PlusIcon, ShoppingBagIcon } from "@/components/icons";
import RatingStars from "@/components/product/RatingStars";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { isOutOfStock } from "@/lib/stock";
import type { Product } from "@/lib/types";

/** `eager`: for cards visible without scrolling, so their image is not lazy loaded. */
export default function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { addItem, toggleWishlist, isWishlisted } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const wishlisted = isWishlisted(product.id);
  const soldOut = isOutOfStock(product);
  // `> 0` so a missing/zero compare price never renders a stray "0".
  const original = product.compare_at_price && product.compare_at_price > 0 ? product.compare_at_price : null;

  const onAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soldOut) return;
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image_url: product.image_url,
      type: "product",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const onWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      onClick={() => router.push(`/product/${product.slug}`)}
      className="card card-hover cursor-pointer group overflow-hidden flex flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50">
        <SiteImage
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          loading={eager ? "eager" : "lazy"}
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {soldOut && (
          <span className="absolute bottom-3 left-3 badge bg-dark-600 text-white">Out of Stock</span>
        )}
        {product.badge && (
          <span className="absolute top-3 left-3 badge bg-secondary-500 text-dark-600 dark:text-dark-100">
            {product.badge}
          </span>
        )}
        <button
          onClick={onWishlist}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-all"
          aria-label={`${wishlisted ? "Remove" : "Add"} ${product.name} ${wishlisted ? "from" : "to"} wishlist`}
          aria-pressed={wishlisted}
        >
          <HeartIcon
            className={`h-4 w-4 transition-colors ${wishlisted ? "fill-accent-500 text-accent-500" : "text-dark-400"}`}
          />
        </button>
        {original && (
          <span className="absolute bottom-3 left-3 badge bg-accent-500 text-white">
            -{Math.round((1 - product.price / original) * 100)}%
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        {product.rating && (
          <div className="flex items-center gap-1 mb-1">
            <RatingStars rating={product.rating} starClass="h-3 w-3">
              <span className="text-xs text-dark-200 dark:text-dark-300 ml-1">
                {product.rating.average.toFixed(1)} ({product.rating.count})
              </span>
            </RatingStars>
          </div>
        )}
        <h3 className="font-heading font-semibold text-dark-600 dark:text-white group-hover:text-primary-600 transition-colors">
          <Link href={`/product/${product.slug}`} onClick={(e) => e.stopPropagation()}>
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-dark-200 dark:text-white mb-3">{product.tagline}</p>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-lg text-primary-600">{formatNaira(product.price)}</span>
            {original && (
              <span className="text-sm text-dark-200 dark:text-white line-through">{formatNaira(original)}</span>
            )}
          </div>
          <button
            onClick={onAdd}
            disabled={soldOut}
            className={`p-2.5 rounded-full transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${
              added
                ? "bg-primary-500 text-white scale-110"
                : "bg-primary-50 text-primary-600 hover:bg-primary-500 hover:text-white"
            }`}
            aria-label={soldOut ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
          >
            {added ? <ShoppingBagIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
