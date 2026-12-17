import type { RatingSummary } from "@/lib/ratings";

/** Row shapes for the tables the public pages read (see supabase/schema.sql). */
export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  category: "blend" | "snack";
  badge: string | null;
  goals: string[];
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  sort_order: number;
  /** 0 = out of stock, null = not tracked. */
  stock?: number | null;
  /** From approved reviews; absent when there are none. */
  rating?: RatingSummary;
};

/** An approved review as shown on the product page. */
export type Review = {
  id: string;
  name: string;
  location: string | null;
  rating: number;
  body: string | null;
  created_at: string;
};

export type NutritionFact = { label: string; value: string };

/** Full product row for the product page. */
export type ProductDetail = Product & {
  ingredients: string[];
  nutrition: NutritionFact[];
  benefits: string[];
  /** Null until filled in in Admin (and while supabase/phase-6-nafdac.sql has not been run). */
  nafdac_number: string | null;
};

export type BundleWithItems = Bundle & {
  /** "Includes" list: product names, prefixed "2x " when quantity > 1. */
  includes: string[];
};

export type Bundle = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  badge: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  sort_order: number;
  /** 0 = out of stock, null = not tracked. */
  stock?: number | null;
};

export type SiteStats = {
  customers?: string | number;
  blends?: string | number;
  organic?: string | number;
  delivery_hours?: string | number;
};

export type Settings = {
  whatsapp_number: string | null;
  phone: string | null;
  email: string | null;
  stats: SiteStats | null;
  delivery_states: string[] | null;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_url: string | null;
  category: string | null;
  author: string;
  read_minutes: number | null;
  published_at: string;
};
