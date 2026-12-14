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
};
