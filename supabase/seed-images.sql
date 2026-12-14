-- Run in Supabase SQL editor. Safe to re-run.
-- Match old-site product names, then point image columns at files in the product-images bucket.

update products set slug = 'donuts', name = 'Donuts' where slug = 'oat-honey-energy-bites';
update products set name = 'Mixed NUTS' where slug = 'mixed-nuts';

-- products
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/slim-rush.png' where slug = 'slim-rush';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/mass-up.png' where slug = 'mass-up';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/voltactive.png' where slug = 'voltactive';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/revive-plus.png' where slug = 'revive-plus';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/aquafuel.png' where slug = 'aquafuel';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/vivaskin.png' where slug = 'vivaskin';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/mixed-nuts.jpg' where slug = 'mixed-nuts';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/greek-yogurt-parfait.jpg' where slug = 'greek-yogurt-parfait';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/protein-wrap.jpg' where slug = 'protein-wrap';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/chicken-avocado-sandwich.jpg' where slug = 'chicken-avocado-sandwich';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/fresh-fruit-cup.jpg' where slug = 'fresh-fruit-cup';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/donuts.jpg' where slug = 'donuts';
update products set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/products/protein-smoothie.jpg' where slug = 'protein-smoothie';

-- bundles
update bundles set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/bundles/weight-loss-pack.png' where slug = 'weight-loss-pack';
update bundles set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/bundles/wellness-pack.png' where slug = 'wellness-pack';
update bundles set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/bundles/muscle-gain-pack.png' where slug = 'muscle-gain-pack';
update bundles set image_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/bundles/athlete-pack.png' where slug = 'athlete-pack';

-- blog_posts
update blog_posts set cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/science-behind-fat-burning-fruit-blends.jpg' where slug = 'science-behind-fat-burning-fruit-blends';
update blog_posts set cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/hydration-101-why-water-alone-isnt-enough.jpg' where slug = 'hydration-101-why-water-alone-isnt-enough';
update blog_posts set cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/building-muscle-natural-way-nigerian-athlete.jpg' where slug = 'building-muscle-natural-way-nigerian-athlete';
update blog_posts set cover_url = 'https://pyvaqoxpunzkgobdpfhi.supabase.co/storage/v1/object/public/product-images/blog/5-reasons-organic-juice-outperforms-sports-drinks.jpg' where slug = '5-reasons-organic-juice-outperforms-sports-drinks';

