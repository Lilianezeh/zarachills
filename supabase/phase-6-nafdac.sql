-- Phase 6: optional NAFDAC registration number per product.
-- Run once in the Supabase SQL editor. Safe to run again.
-- The number is shown on the product page only when it is filled in (Admin → Products → edit).
alter table products add column if not exists nafdac_number text;
notify pgrst, 'reload schema';
