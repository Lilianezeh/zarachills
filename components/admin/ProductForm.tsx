"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { saveProduct } from "@/app/admin/actions/catalogue";
import ImageUpload from "@/components/admin/ImageUpload";
import { type NutritionRow, NutritionEditor, StringListEditor } from "@/components/admin/ListEditors";
import QrCodePanel from "@/components/admin/QrCodePanel";
import { btnGhost, btnPrimary, card, inputCls } from "@/components/admin/styles";
import { Field, Spinner, Switch, useRun } from "@/components/admin/ui";
import { slugify } from "@/lib/admin/text";
import { GOALS } from "@/lib/site";

export type ProductFormValues = {
  id: string | null;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: "blend" | "snack";
  badge: string;
  goals: string[];
  price: string;
  compare_at_price: string;
  image_url: string;
  barcode: string;
  nafdac_number: string;
  ingredients: string[];
  how_to_use: string;
  nutrition: NutritionRow[];
  benefits: string[];
  is_active: boolean;
  out_of_stock: boolean;
  stock: number | null;
  sort_order: string;
};

export const EMPTY_PRODUCT: ProductFormValues = {
  id: null,
  name: "",
  slug: "",
  tagline: "",
  description: "",
  category: "blend",
  badge: "",
  goals: [],
  price: "",
  compare_at_price: "",
  image_url: "",
  barcode: "",
  nafdac_number: "",
  ingredients: [],
  how_to_use: "",
  nutrition: [],
  benefits: [],
  is_active: true,
  out_of_stock: false,
  stock: null,
  sort_order: "0",
};

const BADGES = ["Best Seller", "Popular", "New", "Trending"];
const num = (v: string) => (v.trim() === "" ? null : Number(v));

export default function ProductForm({ initial, siteUrl }: { initial: ProductFormValues; siteUrl: string }) {
  const router = useRouter();
  const { pending, run } = useRun();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () =>
        saveProduct({
          id: v.id,
          name: v.name,
          slug: v.slug,
          tagline: v.tagline,
          description: v.description,
          category: v.category,
          badge: (v.badge || null) as "Best Seller" | "Popular" | "New" | "Trending" | null,
          goals: v.goals as never,
          price: Number(v.price),
          compare_at_price: num(v.compare_at_price),
          image_url: v.image_url,
          barcode: v.barcode,
          nafdac_number: v.nafdac_number,
          ingredients: v.ingredients.map((s) => s.trim()).filter(Boolean),
          how_to_use: v.how_to_use,
          nutrition: v.nutrition.filter((r) => r.label.trim() || r.value.trim()),
          benefits: v.benefits.map((s) => s.trim()).filter(Boolean),
          is_active: v.is_active,
          out_of_stock: v.out_of_stock,
          stock: v.stock,
          sort_order: Number(v.sort_order) || 0,
        }),
      {
        success: "Product saved",
        then: () => {
          router.push("/admin/products");
          router.refresh();
        },
      },
    );
  };

  const productUrl = `${siteUrl}/product/${v.slug || "your-slug"}`;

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
          <Field label="Slug *" hint="Used in the product URL.">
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
          <Field label="Tagline" className="sm:col-span-2">
            <input value={v.tagline} maxLength={200} onChange={(e) => set("tagline", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea rows={4} value={v.description} maxLength={4000} onChange={(e) => set("description", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Category">
            <select value={v.category} onChange={(e) => set("category", e.target.value as "blend" | "snack")} className={inputCls}>
              <option value="blend">Blend</option>
              <option value="snack">Snack</option>
            </select>
          </Field>
          <Field label="Badge">
            <select value={v.badge} onChange={(e) => set("badge", e.target.value)} className={inputCls}>
              <option value="">— None —</option>
              {BADGES.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Field>
        </div>
        <fieldset>
          <legend className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-2">Goals</legend>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((g) => {
              const on = v.goals.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("goals", on ? v.goals.filter((x) => x !== g.id) : [...v.goals, g.id])}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    on ? "bg-primary-500 text-white border-primary-500" : "bg-white dark:bg-dark-600 text-stone-600 dark:text-dark-100 border-stone-200 hover:border-primary-300"
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>

      <section className={`${card} p-5 space-y-4`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Price and stock</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Price (₦) *">
            <input required type="number" min={0} step={1} inputMode="numeric" value={v.price} onChange={(e) => set("price", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Compare-at price (₦)" hint="Shown struck through.">
            <input type="number" min={0} step={1} inputMode="numeric" value={v.compare_at_price} onChange={(e) => set("compare_at_price", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Sort order">
            <input type="number" min={0} step={1} value={v.sort_order} onChange={(e) => set("sort_order", e.target.value)} className={inputCls} />
          </Field>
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
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Image, barcode, NAFDAC and QR code</h2>
        <ImageUpload kind="products" value={v.image_url} onChange={(u) => set("image_url", u)} />
        <Field label="Barcode (EAN / UPC)" hint="8–14 digits.">
          <input value={v.barcode} inputMode="numeric" maxLength={14} onChange={(e) => set("barcode", e.target.value.replace(/\D/g, ""))} className={`${inputCls} max-w-xs font-mono`} />
        </Field>
        <Field label="NAFDAC registration number" hint="Optional. Shown on the product page only when filled in.">
          <input value={v.nafdac_number} maxLength={40} onChange={(e) => set("nafdac_number", e.target.value)} className={`${inputCls} max-w-xs font-mono`} />
        </Field>
        <div>
          <span className="block text-xs font-medium text-stone-500 dark:text-dark-100 mb-2">QR code to the product page</span>
          <QrCodePanel url={productUrl} filename={v.slug || "product"} />
        </div>
      </section>

      <section className={`${card} p-5 space-y-5`}>
        <h2 className="font-heading font-semibold text-stone-700 dark:text-dark-100">Product details</h2>
        <StringListEditor label="Ingredients" items={v.ingredients} onChange={(x) => set("ingredients", x)} placeholder="e.g. Pineapple" />
        <NutritionEditor rows={v.nutrition} onChange={(x) => set("nutrition", x)} />
        <StringListEditor label="Benefits" items={v.benefits} onChange={(x) => set("benefits", x)} placeholder="e.g. Boosts metabolism" />
        <Field label="How to use">
          <textarea rows={3} value={v.how_to_use} maxLength={2000} onChange={(e) => set("how_to_use", e.target.value)} className={inputCls} />
        </Field>
      </section>

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Save className="h-4 w-4" />} Save product
        </button>
        <Link href="/admin/products" className={btnGhost}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
