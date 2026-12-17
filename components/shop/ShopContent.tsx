"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "@/components/icons";
import ProductCard from "@/components/product/ProductCard";
import { GOALS } from "@/lib/site";
import { useOverlay } from "@/lib/use-overlay";
import type { Product } from "@/lib/types";

type Sort = "featured" | "price-low" | "price-high" | "name";

function filterProducts(products: Product[], goal: string | null, q: string, sort: Sort) {
  let list = [...products];
  if (goal) list = list.filter((p) => p.goals.includes(goal));
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.tagline?.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.description?.toLowerCase().includes(needle),
    );
  }
  switch (sort) {
    case "price-low":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      list.sort((a, b) => b.price - a.price);
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }
  return list;
}

/** Markup of the old /shop page. Goal and search come from the URL; sort and drawer are local. */
function ShopView({
  products,
  goal,
  initialQ,
  onGoal,
}: {
  products: Product[];
  goal: string | null;
  initialQ: string;
  onGoal: (goal: string | null) => void;
}) {
  const [q, setQ] = useState(initialQ);
  const [sort, setSort] = useState<Sort>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const list = filterProducts(products, goal, q, sort);
  const drawerRef = useOverlay<HTMLDivElement>(filtersOpen, () => setFiltersOpen(false));

  return (
    <div className="pt-20 min-h-screen">
      <section className="bg-gradient-to-br from-primary-500 to-primary-700 py-16">
        <div className="container-x text-center">
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-4">Shop Blends</h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Find your perfect blend. Filter by your fitness goal and discover functional nutrition crafted just for
            you.
          </p>
        </div>
      </section>

      <section className="sticky top-16 z-30 bg-white/90 backdrop-blur-lg border-b border-gray-100 py-4">
        <div className="container-x">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => onGoal(null)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                goal ? "bg-gray-100 text-dark-600 hover:bg-gray-200" : "bg-primary-500 text-white"
              }`}
            >
              All Blends
            </button>
            {GOALS.map((g) => (
              <button
                key={g.id}
                onClick={() => onGoal(g.id)}
                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  goal === g.id ? "bg-primary-500 text-white" : "bg-gray-100 text-dark-600 hover:bg-gray-200"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="flex items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 hover:border-primary-300 transition-colors"
            >
              <SlidersHorizontalIcon className="h-4 w-4" />
              <span className="text-sm font-medium">Filters</span>
            </button>
            <span className="text-sm text-dark-200 hidden sm:block">{list.length} products</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search..."
                aria-label="Search products"
                className="pl-9 pr-4 py-2 rounded-full border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sort products"
              className="px-4 py-2 rounded-full border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 bg-white"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="relative mb-6 md:hidden">
          <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full pl-9 pr-4 py-2.5 rounded-full border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40"
          />
        </div>

        {/* For screen readers: keeps the heading order h1, h2, then the product names (h3). */}
        <h2 className="sr-only">Products</h2>

        {list.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-dark-200 text-lg">No products found. Try a different filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {list.map((product, i) => (
              <ProductCard key={product.id} product={product} eager={i < 2} />
            ))}
          </div>
        )}
      </section>

      {filtersOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-dark-600/50 backdrop-blur-sm" onClick={() => setFiltersOpen(false)} />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-2xl animate-slide-in-left p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-xl font-bold">Filters</h3>
              <button onClick={() => setFiltersOpen(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close filters">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-6">
              <h4 className="font-semibold mb-3 text-dark-600">Fitness Goal</h4>
              <div className="space-y-2">
                <button
                  onClick={() => onGoal(null)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    goal ? "hover:bg-gray-50" : "bg-primary-50 text-primary-600"
                  }`}
                >
                  All Blends
                </button>
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => onGoal(g.id)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      goal === g.id ? "bg-primary-50 text-primary-600" : "hover:bg-gray-50"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Reads ?goal= and ?q= and keeps ?goal= in sync when a tab is clicked. */
export default function ShopContent({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const goal = params.get("goal");
  const q = params.get("q") ?? "";

  const setGoal = (next: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (next) sp.set("goal", next);
    else sp.delete("goal");
    const qs = sp.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  // key: a new ?q= from the header search resets the search box.
  return <ShopView key={q} products={products} goal={goal} initialQ={q} onGoal={setGoal} />;
}

/** Server-rendered fallback (all products) so the static HTML already contains the grid. */
export function ShopFallback({ products }: { products: Product[] }) {
  return <ShopView products={products} goal={null} initialQ="" onGoal={() => {}} />;
}
