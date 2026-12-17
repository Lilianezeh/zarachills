"use client";

import SiteImage from "@/components/SiteImage";
import { useRouter } from "next/navigation";
import { PackageIcon, ShoppingBagIcon } from "@/components/icons";
import { useCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import { isOutOfStock } from "@/lib/stock";
import type { BundleWithItems } from "@/lib/types";

/** One card on /bundles (markup and classes from the old site). */
export default function BundleCard({ bundle, index }: { bundle: BundleWithItems; index: number }) {
  const { addItem } = useCart();
  const router = useRouter();
  const compare = bundle.compare_at_price && bundle.compare_at_price > 0 ? bundle.compare_at_price : null;
  const saving = compare ? compare - bundle.price : 0;

  const soldOut = isOutOfStock(bundle);

  const onAdd = () => {
    if (soldOut) return;
    addItem({
      id: bundle.id,
      name: bundle.name,
      slug: bundle.slug,
      price: bundle.price,
      image_url: bundle.image_url,
      type: "bundle",
    });
    router.push("/cart");
  };

  return (
    <div className="card overflow-hidden group animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
      <div className="grid sm:grid-cols-2">
        <div className="relative aspect-square sm:aspect-auto overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50">
          <SiteImage
            src={bundle.image_url}
            alt={bundle.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            loading={index === 0 ? "eager" : "lazy"}
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          {bundle.badge && (
            <span className="absolute top-4 left-4 badge bg-secondary-500 text-dark-600 dark:text-dark-100">
              {bundle.badge}
            </span>
          )}
        </div>
        <div className="p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <PackageIcon className="h-5 w-5 text-primary-500" />
            <span className="text-xs uppercase tracking-wider text-primary-600 font-semibold">Bundle Pack</span>
          </div>
          <h3 className="font-heading text-2xl font-bold text-dark-600 dark:text-dark-100 mb-2">{bundle.name}</h3>
          <p className="text-dark-200 dark:text-dark-300 text-sm mb-4">{bundle.description}</p>
          <div className="mb-4">
            <p className="text-sm font-semibold text-dark-600 dark:text-dark-100 mb-2">Includes:</p>
            <div className="flex flex-wrap gap-2">
              {bundle.includes.map((name) => (
                <span key={name} className="badge bg-primary-50 text-primary-700 text-xs">
                  {name}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-auto">
            <div className="flex items-baseline gap-3 mb-4">
              <span className="font-heading text-2xl font-bold text-primary-600">{formatNaira(bundle.price)}</span>
              {compare && (
                <>
                  <span className="text-dark-200 dark:text-dark-300 line-through">{formatNaira(compare)}</span>
                  <span className="badge bg-accent-100 text-accent-700">Save {formatNaira(saving)}</span>
                </>
              )}
            </div>
            <button onClick={onAdd} disabled={soldOut} className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed">
              {soldOut ? (
                "Out of Stock"
              ) : (
                <>
                  <ShoppingBagIcon className="h-4 w-4" /> Add Bundle to Cart
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
