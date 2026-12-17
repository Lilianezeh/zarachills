-- Phase 5b (track order, rate limiting, reviews). Run once in the Supabase SQL editor BEFORE
-- deploying this phase. Safe to re-run.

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

-- ---------- Close the direct-insert path ----------
-- The website saves these forms with the service role. These policies also let anyone insert with
-- the public anon key, which would skip the rate limit and the spam checks.
drop policy if exists "submit newsletter" on newsletter_subscribers;
drop policy if exists "submit wholesale" on wholesale_inquiries;
drop policy if exists "submit contact" on contact_messages;
drop policy if exists "submit review" on reviews;
