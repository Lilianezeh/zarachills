-- Zarachills Organic Blends — Supabase / Postgres schema
-- Run in the Supabase SQL editor on a fresh project.
-- Prices are stored in naira as integers.

create extension if not exists "pgcrypto";

-- ---------- Roles ----------
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- Catalogue ----------
create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text,
  description text,
  category text not null default 'blend' check (category in ('blend','snack')),
  badge text check (badge in ('Best Seller','Popular','New','Trending')),
  goals text[] not null default '{}',          -- fat-loss, weight-gain, energy, recovery, hydration, wellness
  price integer not null check (price >= 0),
  compare_at_price integer check (compare_at_price >= 0),
  image_url text,
  ingredients text[] not null default '{}',
  nutrition jsonb not null default '[]',       -- [{"label":"Calories","value":"65"}, ...]
  benefits text[] not null default '{}',
  how_to_use text,
  barcode text,
  nafdac_number text,
  stock integer,                               -- null = not tracked
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table bundles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  badge text,
  price integer not null check (price >= 0),
  compare_at_price integer,
  image_url text,
  stock integer,                               -- 0 = out of stock, null = not tracked
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table bundle_items (
  bundle_id uuid references bundles on delete cascade,
  product_id uuid references products on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  primary key (bundle_id, product_id)
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  name text not null,
  location text,
  rating integer not null check (rating between 1 and 5),
  body text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  body text,                                   -- markdown
  cover_url text,
  category text check (category in ('Fitness','Wellness','Nutrition')),
  author text not null default 'Zarachills Team',
  read_minutes integer,
  featured boolean not null default false,
  published_at timestamptz,                    -- null = draft
  created_at timestamptz not null default now()
);

-- ---------- Commerce ----------
create table promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,                   -- stored uppercase
  discount_percent numeric check (discount_percent between 0 and 100),
  discount_amount integer check (discount_amount >= 0),
  min_order integer,
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  check (discount_percent is not null or discount_amount is not null)
);

create sequence order_number_seq start 1001;

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default ('ZC-' || nextval('order_number_seq')),
  user_id uuid references auth.users on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_type text not null check (delivery_type in ('home','pickup')),
  delivery_address text,
  delivery_state text,
  preferred_date date,
  preferred_time text,
  payment_method text not null check (payment_method in ('card','bank','cod')),
  payment_status text not null default 'awaiting_payment'
    check (payment_status in ('awaiting_payment','paid','failed','refunded')),
  payment_ref text,                            -- Paystack reference or transfer reference
  proof_path text,                             -- path in payment-proofs bucket
  promo_code text,
  subtotal integer not null,
  discount integer not null default 0,
  delivery_fee integer not null default 0,
  total integer not null,
  status text not null default 'pending'
    check (status in ('pending','processing','delivered','cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  product_id uuid references products on delete set null,
  bundle_id uuid references bundles on delete set null,
  name text not null,                          -- snapshot at time of order
  unit_price integer not null,
  quantity integer not null check (quantity > 0)
);

create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  label text,
  address text not null,
  state text,
  is_default boolean not null default false
);

-- ---------- Leads ----------
create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table wholesale_inquiries (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  business_type text check (business_type in ('Gym','Supermarket','Café','Hotel','Distributor','Other')),
  location text,
  message text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Settings (single row) ----------
create table settings (
  id integer primary key default 1 check (id = 1),
  home_delivery_fee integer not null default 1500,
  pickup_address text,
  bank_name text default 'Globus Bank',
  bank_account_number text default '2007444377',
  bank_account_name text default 'Zarachills Organic Blends',
  whatsapp_number text default '2347065927859',
  phone text default '07065927859',
  email text default 'zarachillsorganicblends@gmail.com',
  delivery_states text[] default array['Enugu','Anambra','Imo','Abia','Ebonyi','Rivers','Delta',
    'Akwa Ibom','Cross River','Edo','Lagos','FCT Abuja'],
  stats jsonb default '{"customers":"15,000+","blends":6,"organic":"100%","delivery_hours":24}'
);
insert into settings (id) values (1);

-- ---------- Row-level security ----------
alter table profiles enable row level security;
alter table products enable row level security;
alter table bundles enable row level security;
alter table bundle_items enable row level security;
alter table reviews enable row level security;
alter table blog_posts enable row level security;
alter table promo_codes enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table addresses enable row level security;
alter table newsletter_subscribers enable row level security;
alter table wholesale_inquiries enable row level security;
alter table contact_messages enable row level security;
alter table settings enable row level security;

-- Public read of the shop
create policy "public read products" on products for select using (is_active or is_admin());
create policy "public read bundles" on bundles for select using (is_active or is_admin());
create policy "public read bundle items" on bundle_items for select using (true);
create policy "public read approved reviews" on reviews for select using (approved or is_admin());
create policy "public read published posts" on blog_posts for select
  using ((published_at is not null and published_at <= now()) or is_admin());
create policy "public read settings" on settings for select using (true);

-- Forms and reviews are saved by server code with the service role (rate limited), so there are
-- deliberately no public insert policies. See also phase-5b-extras.sql (rate_limits).

-- Customers see their own data
create policy "own profile" on profiles for select using (id = auth.uid() or is_admin());
create policy "update own profile" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and is_admin = (select is_admin from profiles where id = auth.uid()));
create policy "own orders" on orders for select using (user_id = auth.uid() or is_admin());
create policy "own order items" on order_items for select
  using (exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or is_admin())));
create policy "own addresses" on addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Admin manages everything
create policy "admin products" on products for all using (is_admin()) with check (is_admin());
create policy "admin bundles" on bundles for all using (is_admin()) with check (is_admin());
create policy "admin bundle items" on bundle_items for all using (is_admin()) with check (is_admin());
create policy "admin reviews" on reviews for all using (is_admin()) with check (is_admin());
create policy "admin posts" on blog_posts for all using (is_admin()) with check (is_admin());
create policy "admin promos" on promo_codes for all using (is_admin()) with check (is_admin());
create policy "admin orders" on orders for all using (is_admin()) with check (is_admin());
create policy "admin order items" on order_items for all using (is_admin()) with check (is_admin());
create policy "admin newsletter" on newsletter_subscribers for all using (is_admin()) with check (is_admin());
create policy "admin wholesale" on wholesale_inquiries for all using (is_admin()) with check (is_admin());
create policy "admin contact" on contact_messages for all using (is_admin()) with check (is_admin());
create policy "admin settings" on settings for update using (is_admin()) with check (is_admin());

-- Orders and promo checks are created by a server route / edge function using the
-- service-role key, which recomputes prices from the products table. Customers never
-- insert orders or read promo_codes directly.

-- ---------- Rate limiting ----------
-- One row per counted attempt. `key` is "<form>:<hashed IP>"; raw IP addresses are not stored.
create table if not exists rate_limits (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_limits_key_created on rate_limits (key, created_at);
create index if not exists rate_limits_created on rate_limits (created_at);
alter table rate_limits enable row level security; -- no policies: server only

-- Records an attempt and returns true, or returns false when the key is already at its limit.
-- The advisory lock stops parallel requests from all slipping under the limit.
create or replace function hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));
  delete from rate_limits where created_at < now() - interval '1 day';
  if (select count(*) from rate_limits
        where key = p_key and created_at > now() - make_interval(secs => p_window_seconds)) >= p_limit then
    return false;
  end if;
  insert into rate_limits (key) values (p_key);
  return true;
end; $$;

revoke all on function hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function hit_rate_limit(text, integer, integer) to service_role;

-- ---------- Storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('product-images', 'product-images', true, 5242880, array['image/png','image/jpeg','image/webp'])
  on conflict do nothing;
insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', false)
  on conflict do nothing;

create policy "public read product images" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "admin write product images" on storage.objects for all
  using (bucket_id = 'product-images' and is_admin()) with check (bucket_id = 'product-images' and is_admin());
create policy "anyone uploads a proof" on storage.objects for insert
  with check (bucket_id = 'payment-proofs');
create policy "admin reads proofs" on storage.objects for select
  using (bucket_id = 'payment-proofs' and is_admin());

-- ---------- Seed data ----------
insert into products (slug, name, tagline, description, badge, goals, price, compare_at_price,
  ingredients, nutrition, benefits, sort_order) values
('slim-rush','Slim Rush','Fat Burn Formula',
 'A powerful blend of fat-burning fruits and natural metabolism boosters designed to support your weight loss journey without compromising energy levels.',
 'Best Seller', '{fat-loss}', 3500, 4500,
 '{Pineapple,Grapefruit,Lemon,Ginger,Cayenne,"Green Apple"}',
 '[{"label":"Calories","value":"65"},{"label":"Carbs","value":"15g"},{"label":"Fiber","value":"2g"},{"label":"Sugar","value":"11g"},{"label":"Protein","value":"1g"},{"label":"Vitamin C","value":"120%"}]',
 '{"Boosts metabolism","Suppresses appetite naturally","Enhances fat oxidation","Detoxifies the body","Increases energy levels"}', 1),
('mass-up','Mass Up','Weight Gain Blend',
 'A nutrient-dense fruit blend formulated to support healthy weight gain and muscle recovery. Packed with natural calories and growth-supporting nutrients.',
 'Popular', '{weight-gain}', 3500, 4500,
 '{Banana,Mango,Dates,Avocado,"Coconut Water",Honey}',
 '[{"label":"Calories","value":"220"},{"label":"Carbs","value":"48g"},{"label":"Fiber","value":"5g"},{"label":"Sugar","value":"38g"},{"label":"Protein","value":"4g"},{"label":"Potassium","value":"18%"}]',
 '{"Supports muscle growth","Provides sustained energy","Natural caloric density","Rich in potassium","Promotes recovery"}', 2),
('voltactive','VoltActive','Energy Surge Blend',
 'A vibrant citrus and tropical fusion that delivers a clean, sustained energy boost — no caffeine crash, no artificial additives. Pure fruit power.',
 'New', '{energy}', 3500, 4500,
 '{Orange,"Passion Fruit",Guava,Lime,Ginger,Turmeric}',
 '[{"label":"Calories","value":"95"},{"label":"Carbs","value":"22g"},{"label":"Fiber","value":"3g"},{"label":"Sugar","value":"18g"},{"label":"Protein","value":"2g"},{"label":"Vitamin C","value":"200%"}]',
 '{"Instant energy boost","Improves mental clarity","No crash or jitters","Rich in antioxidants","Enhances physical performance"}', 3),
('revive-plus','Revive+','Recovery & Repair',
 'Crafted for athletes and active individuals, Revive+ accelerates muscle recovery, reduces inflammation, and restores depleted nutrients after intense workouts.',
 null, '{recovery}', 3500, 4500,
 '{Watermelon,"Tart Cherry",Beetroot,Lemon,Ginger,Turmeric}',
 '[{"label":"Calories","value":"80"},{"label":"Carbs","value":"18g"},{"label":"Fiber","value":"2g"},{"label":"Sugar","value":"14g"},{"label":"Protein","value":"2g"},{"label":"Potassium","value":"15%"}]',
 '{"Speeds up muscle recovery","Reduces inflammation","Replenishes electrolytes","Reduces muscle soreness","Anti-inflammatory properties"}', 4),
('aquafuel','AquaFuel','Deep Hydration Blend',
 'AquaFuel is your ultimate hydration companion — a light, refreshing blend of water-rich fruits and electrolytes to keep you optimally hydrated all day.',
 null, '{hydration}', 3500, 4500,
 '{Cucumber,Watermelon,"Coconut Water",Mint,Lime,"Aloe Vera"}',
 '[{"label":"Calories","value":"45"},{"label":"Carbs","value":"10g"},{"label":"Fiber","value":"1g"},{"label":"Sugar","value":"8g"},{"label":"Protein","value":"1g"},{"label":"Sodium","value":"4%"}]',
 '{"Deep cellular hydration","Natural electrolyte replenishment","Refreshes and cools body","Supports kidney health","Clears skin"}', 5),
('vivaskin','VivaSkin','Glow & Wellness',
 'A luxurious wellness blend that nourishes from within. VivaSkin supports radiant skin, hormonal balance, and overall vitality through nature''s most potent botanicals.',
 'Trending', '{wellness}', 3500, 4500,
 '{Carrot,Papaya,Hibiscus,Rosehip,Orange,Beetroot}',
 '[{"label":"Calories","value":"70"},{"label":"Carbs","value":"16g"},{"label":"Fiber","value":"2g"},{"label":"Sugar","value":"12g"},{"label":"Protein","value":"1g"},{"label":"Vitamin A","value":"180%"}]',
 '{"Promotes radiant skin","Rich in collagen-supporting nutrients","Hormonal balance support","Powerful antioxidants","Boosts immunity"}', 6);

insert into products (slug, name, tagline, description, category, badge, price, sort_order) values
('mixed-nuts','Mixed NUTS','A crunchy blend of premium roasted nuts',
 'A wholesome mix of almonds, cashews, walnuts, and peanuts — lightly roasted and lightly salted for the perfect guilt-free snack.','snack',null,1500,7),
('greek-yogurt-parfait','Greek Yogurt Parfait','Creamy layers of Greek yogurt, granola, and berries',null,'snack','New',1800,8),
('protein-wrap','Protein Wrap','A filling wrap packed with lean protein and veggies',null,'snack','Popular',2200,9),
('chicken-avocado-sandwich','Chicken & Avocado Sandwich','Toasted sandwich with grilled chicken and creamy avocado',null,'snack',null,2500,10),
('fresh-fruit-cup','Fresh Fruit Cup','Seasonal fresh fruits, chopped and ready to enjoy',null,'snack',null,1200,11),
('donuts','Donuts','No-bake oat and honey energy bites',null,'snack','New',1500,12),
('protein-smoothie','Protein Smoothie','A blended protein-packed smoothie with banana and spinach',null,'snack','New',2000,13);

insert into bundles (slug, name, description, badge, price, compare_at_price, sort_order) values
('weight-loss-pack','Weight Loss Pack','The ultimate fat-burning combo. Slim Rush + AquaFuel work synergistically to accelerate fat loss while keeping you hydrated and energized.','Save 25%',6000,8000,1),
('wellness-pack','Wellness Pack','Your daily wellness ritual. VivaSkin + AquaFuel + VoltActive — glow from within, stay hydrated, and power through your day.','Popular',9000,12000,2),
('muscle-gain-pack','Muscle Gain Pack','Build lean muscle the natural way. Mass Up + Revive+ provides the fuel to grow and the recovery support to rebuild stronger.','Save 25%',6000,8000,3),
('athlete-pack','Athlete Pack','Complete performance nutrition. VoltActive + Revive+ + AquaFuel — everything an athlete needs to perform, recover, and dominate.','Best Value',9000,12000,4);

insert into bundle_items (bundle_id, product_id)
select b.id, p.id from bundles b join products p on
  (b.slug = 'weight-loss-pack' and p.slug in ('slim-rush','aquafuel')) or
  (b.slug = 'wellness-pack'    and p.slug in ('vivaskin','aquafuel','voltactive')) or
  (b.slug = 'muscle-gain-pack' and p.slug in ('mass-up','revive-plus')) or
  (b.slug = 'athlete-pack'     and p.slug in ('voltactive','revive-plus','aquafuel'));

insert into blog_posts (slug, title, excerpt, body, category, read_minutes, featured, published_at) values
('science-behind-fat-burning-fruit-blends','The Science Behind Fat-Burning Fruit Blends',
 'Learn how specific fruit combinations create a synergistic fat-burning effect that can accelerate your weight loss journey.',
 'Fat loss is a complex metabolic process influenced by hormones, enzymes, and nutrient intake...','Fitness',7,true,'2026-06-26T12:00:00Z'),
('hydration-101-why-water-alone-isnt-enough','Hydration 101: Why Water Alone Isn''t Enough for Athletes',
 'Understand the critical role of electrolytes and natural compounds in maintaining peak athletic performance and recovery.',
 'Proper hydration goes beyond simply drinking enough water...','Wellness',6,false,'2026-06-26T12:00:00Z'),
('building-muscle-natural-way-nigerian-athlete','Building Muscle the Natural Way: A Nigerian Athlete''s Guide',
 'From nutrition timing to the best natural muscle-building blends, here''s everything Nigerian athletes need to know about gaining lean mass naturally.',
 'Muscle building requires a combination of training stimulus, adequate protein, and sufficient calories...','Fitness',8,false,'2026-06-26T12:00:00Z'),
('5-reasons-organic-juice-outperforms-sports-drinks','5 Reasons Organic Juice Blends Outperform Sports Drinks',
 'Discover why natural fruit blends deliver superior nutrition and performance benefits compared to commercial sports drinks loaded with artificial ingredients.',
 'When it comes to fueling your workout and recovery, not all beverages are created equal...','Nutrition',5,false,'2026-06-26T12:00:00Z');

-- After creating your own account through the site, make it admin:
-- update profiles set is_admin = true where id = (select id from auth.users where email = 'you@zarachills.com');
