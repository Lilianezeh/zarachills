"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, HeartIcon } from "@/components/icons";
import ProductCard from "@/components/product/ProductCard";
import { useCart } from "@/lib/cart";
import { summarizeRatings } from "@/lib/ratings";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";

const COLUMNS =
  "id, slug, name, tagline, description, category, badge, goals, price, compare_at_price, image_url, sort_order, stock";

/** /wishlist: product ids live in localStorage (same as the old site); products are loaded by id. */
export default function WishlistView() {
  const { wishlist, ready } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const key = wishlist.join(",");

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    (async () => {
      if (wishlist.length === 0) {
        if (alive) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      const db = createClient();
      const [{ data }, { data: reviews }] = await Promise.all([
        db.from("products").select(COLUMNS).in("id", wishlist).eq("is_active", true),
        db.from("reviews").select("product_id, rating").eq("approved", true).in("product_id", wishlist),
      ]);
      if (alive) {
        const ratings = summarizeRatings(reviews ?? []);
        setProducts(((data ?? []) as Product[]).map((p) => ({ ...p, rating: ratings.get(p.id) })));
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // `key` stands in for the list itself so the effect does not re-run on identical contents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  if (ready && wishlist.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="w-24 h-24 rounded-full bg-accent-50 flex items-center justify-center mx-auto mb-6">
            <HeartIcon className="h-12 w-12 text-accent-300" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100 mb-3">Your Wishlist is Empty</h1>
          <p className="text-dark-200 mb-6">Save your favorite blends here for later.</p>
          <Link href="/shop" className="btn-primary">
            Browse Blends <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen container-x py-12 bg-gradient-to-b from-primary-50/20 to-white dark:from-dark-600 dark:to-dark-700">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-600 dark:text-dark-100">My Wishlist</h1>
        <span className="text-dark-200">{wishlist.length} items</span>
      </div>
      {!ready || loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="aspect-square rounded-3xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
