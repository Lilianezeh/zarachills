"use client";

import SiteImage from "@/components/SiteImage";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckIcon,
  ChevronRightIcon,
  HeartIcon,
  LeafIcon,
  MinusIcon,
  PlusIcon,
  Share2Icon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "@/components/icons";
import ProductCard from "@/components/product/ProductCard";
import ProductReviews from "@/components/product/ProductReviews";
import RatingStars from "@/components/product/RatingStars";
import ReviewForm from "@/components/product/ReviewForm";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { isOutOfStock } from "@/lib/stock";
import type { Product, ProductDetail as ProductDetailType, Review } from "@/lib/types";

const TABS = ["description", "ingredients", "nutrition", "benefits"] as const;
type Tab = (typeof TABS)[number];

const TRUST = [
  { icon: LeafIcon, label: "100% Organic" },
  { icon: ShieldCheckIcon, label: "Lab-Tested" },
  { icon: TruckIcon, label: "Fast Delivery" },
];

export default function ProductDetail({
  product,
  related,
  reviews,
}: {
  product: ProductDetailType;
  related: Product[];
  reviews: Review[];
}) {
  const { addItem, toggleWishlist, isWishlisted, addRecentlyViewed } = useCart();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>("description");
  const [added, setAdded] = useState(false);
  const [shareNote, setShareNote] = useState(false);
  const wishlisted = isWishlisted(product.id);
  // `> 0` so a missing or zero compare price never renders a stray "0".
  const original = product.compare_at_price && product.compare_at_price > 0 ? product.compare_at_price : null;

  useEffect(() => {
    addRecentlyViewed(product.id);
  }, [product.id, addRecentlyViewed]);

  const soldOut = isOutOfStock(product);

  const onAdd = () => {
    if (soldOut) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image_url: product.image_url,
        type: "product",
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.tagline ?? undefined, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote(true);
      setTimeout(() => setShareNote(false), 2000);
    } catch {
      /* share dialog dismissed */
    }
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="container-x py-4">
        <div className="flex items-center gap-2 text-sm text-dark-200 dark:text-white">
          <Link href="/" className="hover:text-primary-600">
            Home
          </Link>
          <ChevronRightIcon className="h-3 w-3" />
          <Link href="/shop" className="hover:text-primary-600">
            Shop
          </Link>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="text-dark-600 dark:text-white font-medium">{product.name}</span>
        </div>
      </div>

      <section className="container-x pb-12">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          <div className="relative">
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50">
              <SiteImage
                src={product.image_url}
                alt={product.name}
                fill
                sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
                loading="eager"
                fetchPriority="high"
                className="object-cover"
              />
            </div>
            {product.badge && (
              <span className="absolute top-4 left-4 badge bg-secondary-500 text-dark-600 dark:text-black">
                {product.badge}
              </span>
            )}
            {original && (
              <span className="absolute top-4 right-4 badge bg-accent-500 text-white">
                Save {formatNaira(original - product.price)}
              </span>
            )}
          </div>

          <div className="flex flex-col">
            {product.rating && (
              <div className="flex items-center gap-1 mb-2">
                <RatingStars rating={product.rating} starClass="h-4 w-4">
                  <span className="text-sm text-dark-200 dark:text-white ml-2">
                    {product.rating.average.toFixed(1)} ({product.rating.count} {product.rating.count === 1 ? "review" : "reviews"})
                  </span>
                </RatingStars>
              </div>
            )}
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 dark:text-white mb-2">
              {product.name}
            </h1>
            <p className="text-lg text-dark-200 dark:text-white mb-4">{product.tagline}</p>
            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-heading text-3xl font-bold text-primary-600">{formatNaira(product.price)}</span>
              {original && (
                <span className="text-lg text-dark-200 dark:text-white line-through">{formatNaira(original)}</span>
              )}
            </div>
            <p className="text-dark-600 dark:text-white leading-relaxed mb-6">{product.description}</p>
            {product.nafdac_number && (
              <p className="text-sm text-dark-200 dark:text-dark-100 -mt-3 mb-6">
                NAFDAC Reg. No: <span className="font-semibold">{product.nafdac_number}</span>
              </p>
            )}

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border-2 border-gray-200 rounded-full">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-3 hover:text-primary-600 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="px-4 font-semibold w-12 text-center">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="p-3 hover:text-primary-600 transition-colors"
                  aria-label="Increase quantity"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={onAdd}
                disabled={soldOut}
                className={`flex-1 btn-primary disabled:opacity-60 disabled:cursor-not-allowed ${added ? "!bg-primary-600" : ""}`}
              >
                {soldOut ? (
                  "Out of Stock"
                ) : added ? (
                  <>
                    <CheckIcon className="h-5 w-5" /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBagIcon className="h-5 w-5" /> Add to Cart
                  </>
                )}
              </button>
            </div>

            <div className="flex gap-3 mb-8">
              <button
                onClick={() => toggleWishlist(product.id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 hover:border-accent-300 transition-colors text-sm font-medium"
              >
                <HeartIcon className={`h-4 w-4 ${wishlisted ? "fill-accent-500 text-accent-500" : ""}`} />
                {wishlisted ? "Wishlisted" : "Wishlist"}
              </button>
              <button
                onClick={onShare}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-gray-200 hover:border-primary-300 transition-colors text-sm font-medium"
              >
                <Share2Icon className="h-4 w-4" /> {shareNote ? "Link copied" : "Share"}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 py-6 border-y border-gray-100">
              {TRUST.map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center text-center gap-2">
                  <Icon className="h-6 w-6 text-primary-500" />
                  <span className="text-xs text-dark-200 dark:text-white font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x pb-16">
        <div className="flex gap-2 mb-8 border-b border-gray-100 overflow-x-auto scrollbar-hide">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`px-6 py-3 font-medium capitalize whitespace-nowrap border-b-2 transition-colors ${
                tab === t
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-dark-200 dark:text-white hover:text-primary-600"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="max-w-3xl">
          {tab === "description" && (
            <p className="text-dark-600 dark:text-white leading-relaxed text-lg">{product.description}</p>
          )}
          {tab === "ingredients" && (
            <div className="flex flex-wrap gap-3">
              {product.ingredients.map((item) => (
                <span key={item} className="badge bg-primary-50 text-primary-700 px-4 py-2 text-sm">
                  <LeafIcon className="h-3 w-3 mr-1.5 inline" />
                  {item}
                </span>
              ))}
            </div>
          )}
          {tab === "nutrition" && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {product.nutrition.map((fact) => (
                <div key={fact.label} className="card p-4 text-center">
                  <p className="text-2xl font-heading font-bold text-primary-600">{fact.value}</p>
                  <p className="text-sm text-dark-200 dark:text-white capitalize">{fact.label}</p>
                </div>
              ))}
            </div>
          )}
          {tab === "benefits" && (
            <ul className="space-y-3">
              {product.benefits.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckIcon className="h-4 w-4 text-primary-600" />
                  </div>
                  <span className="text-dark-600 dark:text-white">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ProductReviews key={product.id} reviews={reviews} />

      <section className="container-x pb-16">
        <ReviewForm key={product.id} productId={product.id} />
      </section>

      {related.length > 0 && (
        <section className="container-x pb-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-dark-600 dark:text-white mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
