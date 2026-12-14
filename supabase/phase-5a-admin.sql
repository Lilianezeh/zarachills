-- Phase 5a (accounts + admin). Run once in the Supabase SQL editor BEFORE deploying this phase.
-- Safe to re-run.

-- Inbox: newsletter subscribers get a "handled" flag like wholesale and contact messages.
alter table newsletter_subscribers add column if not exists handled boolean not null default false;

-- "Out of stock" toggle for bundles (products already have `stock`: 0 = out of stock, null = not tracked).
alter table bundles add column if not exists stock integer;

-- Image uploads: 5 MB, PNG / JPEG / WebP only.
update storage.buckets
  set file_size_limit = 5242880,
      allowed_mime_types = array['image/png','image/jpeg','image/webp']
  where id = 'product-images';
