-- Promo codes used by the old site. Safe to re-run. Edit the values here or in the
-- Supabase table editor (promo_codes) whenever you like; re-running resets these three.
--
--   discount_percent   percent off the subtotal (delivery is never discounted)
--   discount_amount    fixed naira off (used only when discount_percent is null)
--   min_order          minimum subtotal in naira, null = none
--   max_uses           null = unlimited
--   expires_at         null = never
insert into public.promo_codes (code, discount_percent, discount_amount, min_order, max_uses, expires_at, active)
values
  ('WELCOME10',  10, null, null, null, null, true),
  ('ZARA20',     20, null, null, null, null, true),
  ('FIRSTORDER', 15, null, null, null, null, true)
on conflict (code) do update
  set discount_percent = excluded.discount_percent,
      discount_amount  = excluded.discount_amount,
      min_order        = excluded.min_order,
      max_uses         = excluded.max_uses,
      expires_at       = excluded.expires_at,
      active           = excluded.active;
