-- Blog posts: old-site slugs, teaser body (markdown), publish date 26 June 2026 and matching
-- cover image paths. Safe to re-run. Each update matches the old OR the new slug.
--
-- The cover image files in the product-images bucket must be named after the new slugs
-- (blog/<slug>.jpg). In the Storage UI rename:
--   blog/hydration-101-water-alone-isnt-enough.jpg       -> blog/hydration-101-why-water-alone-isnt-enough.jpg
--   blog/building-muscle-the-natural-way.jpg             -> blog/building-muscle-natural-way-nigerian-athlete.jpg
--   blog/organic-juice-blends-vs-sports-drinks.jpg       -> blog/5-reasons-organic-juice-outperforms-sports-drinks.jpg

update public.blog_posts set
  slug = 'science-behind-fat-burning-fruit-blends',
  body = 'Fat loss is a complex metabolic process influenced by hormones, enzymes, and nutrient intake...',
  published_at = '2026-06-26T12:00:00Z',
  cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/science-behind-fat-burning-fruit-blends.jpg'
where slug = 'science-behind-fat-burning-fruit-blends';

update public.blog_posts set
  slug = 'hydration-101-why-water-alone-isnt-enough',
  body = 'Proper hydration goes beyond simply drinking enough water...',
  published_at = '2026-06-26T12:00:00Z',
  cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/hydration-101-why-water-alone-isnt-enough.jpg'
where slug in ('hydration-101-water-alone-isnt-enough', 'hydration-101-why-water-alone-isnt-enough');

update public.blog_posts set
  slug = 'building-muscle-natural-way-nigerian-athlete',
  body = 'Muscle building requires a combination of training stimulus, adequate protein, and sufficient calories...',
  published_at = '2026-06-26T12:00:00Z',
  cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/building-muscle-natural-way-nigerian-athlete.jpg'
where slug in ('building-muscle-the-natural-way', 'building-muscle-natural-way-nigerian-athlete');

update public.blog_posts set
  slug = '5-reasons-organic-juice-outperforms-sports-drinks',
  body = 'When it comes to fueling your workout and recovery, not all beverages are created equal...',
  published_at = '2026-06-26T12:00:00Z',
  cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/5-reasons-organic-juice-outperforms-sports-drinks.jpg'
where slug in ('organic-juice-blends-vs-sports-drinks', '5-reasons-organic-juice-outperforms-sports-drinks');

-- Check: 4 rows, new slugs, all dated 26 June 2026, every body filled.
select slug, published_at, left(body, 40) as body_start, cover_url
from public.blog_posts order by slug;
