"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Save, X } from "lucide-react";
import { saveBundle } from "@/app/admin/actions/catalogue";
import ImageUpload from "@/components/admin/ImageUpload";
import PriceFields from "@/components/admin/PriceFields";
import { btnGhost, btnPrimary, card, inputCls } from "@/components/admin/styles";
import { Field, Spinner, Switch, useRun } from "@/components/admin/ui";
import { type PriceFields as Prices, loadPrices, savedPrices } from "@/lib/admin/price-fields";
import { slugify } from "@/lib/admin/text";
import { customBadge, discountInfo } from "@/lib/discount";

export type BundleFormValues = {
  id: string | null;
  name: string;
  slug: string;
  description: string;
  badge: string;
  prices: Prices;
  image_url: string;
  is_active: boolean;
  out_of_stock: boolean;
  stock: number | null;
  sort_order: string;
  items: { product_id: string; quantity: number }[];
};

export const EMPTY_BUNDLE: BundleFormValues = {
  id: null,
  name: "",
  slug: "",
  description: "",
  badge: "",
  prices: loadPrices(null, null),
  image_url: "",
  is_active: true,
  out_of_stock: false,
  stock: null,
  sort_order: "0",
  items: [],
};

export default function BundleForm({
  initial,
  products,
}: {
  initial: BundleFormValues;
  products: { id: string; name: string }[];
}) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const set = <K extends keyof BundleFormValues>(k: K, val: BundleFormValues[K]) => setV((p) => ({ ...p, [k]: val }));
  const chosen = new Set(v.items.map((i) => i.product_id));
  const available = products.filter((p) => !chosen.has(p.id));
  const percent = discountInfo(Number(v.prices.price), Number(v.prices.original))?.percent;
  const badgeHint =
    v.badge.trim() && !customBadge(v.badge)
      ? "Typed percentages are not used: the shop works it out from the prices."
      : percent
        ? `Leave blank to show "Save ${percent}%" from the prices, or type e.g. "Popular".`
        : 'e.g. "Popular". With a discount, blank shows "Save X%".';
  const nameOf = (id: string) => products.find((p) => p.id === id)?.name ?? "Unknown product";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () =>
        saveBundle({
          id: v.id,
          name: v.name,
          slug: v.slug,
          description: v.description,
          badge: v.badge,
          ...savedPrices(v.prices),
          image_url: v.image_url,
          is_active: v.is_active,
          out_of_stock: v.out_of_stock,
          stock: v.stock,
          sort_order: Number(v.sort_order) || 0,
          items: v.items,
        }),
      {
        success: "Bundle saved",
        then: () => {
          router.push("/admin/bundles");
          router.refresh();
        },
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-6 max-w-4xl">
      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Basics</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name *">
            <input
              required
              value={v.name}
              maxLength={120}
              onChange={(e) => {
                set("name", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              className={inputCls}
            />
          </Field>
          <Field label="Slug *">
            <input
              required
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value);
              }}
              className={inputCls}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea rows={3} value={v.description} maxLength={2000} onChange={(e) => set("description", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Badge" hint={badgeHint}>
            <input value={v.badge} maxLength={40} onChange={(e) => set("badge", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Sort order">
            <input type="number" min={0} step={1} value={v.sort_order} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
          </Field>
          <PriceFields value={v.prices} onChange={(x) => set("prices", x)} className="sm:col-span-2" />
        </div>
        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-3 text-sm text-stone-600 dark:text-dark-100">
            <Switch checked={v.is_active} onChange={(x) => set("is_active", x)} label="Visible in the shop" />
            {v.is_active ? "Visible in the shop" : "Hidden from the shop"}
          </label>
          <label className="flex items-center gap-3 text-sm text-stone-600 dark:text-dark-100">
            <Switch checked={v.out_of_stock} onChange={(x) => set("out_of_stock", x)} label="Out of stock" />
            Out of stock
          </label>
        </div>
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Included products</h2>
        <ul className="space-y-2">
          {v.items.map((it) => (
            <li key={it.product_id} className="flex items-center gap-3">
              <span className="flex-1 text-sm text-stone-700 dark:text-dark-100">{nameOf(it.product_id)}</span>
              <input
                type="number"
                min={1}
                max={20}
                value={it.quantity}
                aria-label={`Quantity of ${nameOf(it.product_id)}`}
                onChange={(e) => set("items", v.items.map((x) => (x.product_id === it.product_id ? { ...x, quantity: Math.max(1, Number(e.target.value) || 1) } : x)))}
                className={`${inputCls} !w-20`}
              />
              <button
                type="button"
                onClick={() => set("items", v.items.filter((x) => x.product_id !== it.product_id))}
                className="px-2.5 py-2 rounded-xl border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-300"
                aria-label={`Remove ${nameOf(it.product_id)}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {available.length > 0 && (
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary-600" />
            <select
              aria-label="Add a product to the bundle"
              value=""
              onChange={(e) => e.target.value && set("items", [...v.items, { product_id: e.target.value, quantity: 1 }])}
              className={`${inputCls} max-w-xs`}
            >
              <option value="">Add a product…</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      <section className={`${card} p-5`}>
        <ImageUpload kind="bundles" value={v.image_url} onChange={(u) => set("image_url", u)} />
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Save className="h-4 w-4" />} Save bundle
        </button>
        <Link href="/admin/bundles" className={btnGhost}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
