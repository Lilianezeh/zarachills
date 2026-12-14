-- Run in the Supabase SQL editor. Safe to re-run.
-- Some seed text was saved with the wrong encoding: "—" (em dash) shows up as "ΓÇö".
-- Affects bundles.description and products.description today (wellness-pack, athlete-pack,
-- voltactive, aquafuel, mixed-nuts). This repairs every text column that can hold copy.

create or replace function pg_temp.fix_text(t text) returns text language sql immutable as $$
  select replace(replace(replace(replace(replace(t,
    'ΓÇö', '—'), 'ΓÇô', '–'), 'ΓÇÖ', '’'), 'ΓÇ£', '“'), 'ΓÇ¥', '”')
$$;

update products set
  name = pg_temp.fix_text(name),
  tagline = pg_temp.fix_text(tagline),
  description = pg_temp.fix_text(description);

update bundles set
  name = pg_temp.fix_text(name),
  description = pg_temp.fix_text(description);

update blog_posts set
  title = pg_temp.fix_text(title),
  excerpt = pg_temp.fix_text(excerpt),
  body = pg_temp.fix_text(body);
