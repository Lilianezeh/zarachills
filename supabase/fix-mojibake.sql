-- Zarachills: repair mojibake in the database. Run in the Supabase SQL editor. Safe to re-run.
--
-- Cause: schema.sql was copied through the Windows clipboard, so its UTF-8 bytes were read as
-- code page 437 characters: "—" became "ΓÇö", "é" became "├⌐", "₦" became "Γéª", and so on.
-- This script reverses that for EVERY text, varchar, text[] and jsonb column in schema public
-- (products, bundles, blog_posts, settings, reviews, orders, and the rest), not just known rows.
-- Each broken sequence is mapped back to its CP437 byte values and decoded as UTF-8.
-- Sequences that do not decode to valid UTF-8 are left alone.
--
-- Step 1 drops the wholesale_inquiries.business_type check (its 'Café' may be stored broken),
-- step 2 repairs the data, step 3 recreates the check with a correct 'Café',
-- step 4 is a verification query: it must return zero rows.

-- ---------- 1. Drop the check constraint that contains 'Café' ----------
alter table wholesale_inquiries drop constraint if exists wholesale_inquiries_business_type_check;

-- ---------- 2. Repair data ----------
-- CP437 characters for bytes 0x80..0xFF, in byte order (0xFF is a no-break space).
create or replace function pg_temp.cp437_high() returns text language sql immutable as $$
  select 'Çüéâäàåçêëèïîì' || 'ÄÅ'
      || 'ÉæÆôöòûùÿÖÜ¢£¥₧ƒ'
      || 'áíóúñÑªº¿⌐¬½¼¡«»'
      || '░▒▓│┤╡╢╖╕╣║╗╝╜╛┐'
      || '└┴┬├─┼╞╟╚╔╩╦╠═╬╧'
      || '╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀'
      || 'αßΓπΣσµτΦΘΩδ∞φε∩'
      || '≡±≥≤⌠⌡÷≈°∙·√ⁿ²■' || chr(160)
$$;

-- Matches one mojibake sequence: 2-byte (C2-DF), 3-byte (E0-EF) or 4-byte (F0-F4) UTF-8 lead
-- followed by the right number of continuation bytes (80-BF).
create or replace function pg_temp.moji_pattern() returns text language sql immutable as $$
  select '[' || substr(pg_temp.cp437_high(), 67, 30) || '][' || substr(pg_temp.cp437_high(), 1, 64) || ']'
      || '|[' || substr(pg_temp.cp437_high(), 97, 16) || '][' || substr(pg_temp.cp437_high(), 1, 64) || ']{2}'
      || '|[' || substr(pg_temp.cp437_high(), 113, 5) || '][' || substr(pg_temp.cp437_high(), 1, 64) || ']{3}'
$$;

create or replace function pg_temp.fix_text(t text) returns text language plpgsql immutable as $$
declare
  m text;
  hex text;
  decoded text;
  ch text;
begin
  if t is null or t !~ pg_temp.moji_pattern() then
    return t;
  end if;
  for m in select distinct x[1] from regexp_matches(t, '(' || pg_temp.moji_pattern() || ')', 'g') as x loop
    hex := '';
    foreach ch in array regexp_split_to_array(m, '') loop
      hex := hex || lpad(to_hex(position(ch in pg_temp.cp437_high()) + 127), 2, '0');
    end loop;
    begin
      decoded := convert_from(decode(hex, 'hex'), 'UTF8');
      t := replace(t, m, decoded);
    exception when others then
      null; -- not valid UTF-8: genuine text, leave it
    end;
  end loop;
  return t;
end $$;

do $$
declare
  c record;
  n bigint;
  total bigint := 0;
  pat text := pg_temp.moji_pattern();
begin
  for c in
    select col.table_name, col.column_name, col.data_type, col.udt_name
    from information_schema.columns col
    join information_schema.tables tb
      on tb.table_schema = col.table_schema and tb.table_name = col.table_name
    where col.table_schema = 'public'
      and tb.table_type = 'BASE TABLE'
      and col.is_generated = 'NEVER'
      and (col.data_type in ('text', 'character varying', 'jsonb')
           or (col.data_type = 'ARRAY' and col.udt_name in ('_text', '_varchar')))
  loop
    if c.data_type = 'jsonb' then
      execute format(
        'update public.%1$I set %2$I = pg_temp.fix_text(%2$I::text)::jsonb where %2$I::text ~ %3$L',
        c.table_name, c.column_name, pat);
    elsif c.data_type = 'ARRAY' then
      execute format(
        'update public.%1$I set %2$I = (select array_agg(pg_temp.fix_text(e.x) order by e.i) '
        || 'from unnest(%2$I) with ordinality as e(x, i)) where array_to_string(%2$I, chr(1)) ~ %3$L',
        c.table_name, c.column_name, pat);
    else
      execute format(
        'update public.%1$I set %2$I = pg_temp.fix_text(%2$I) where %2$I ~ %3$L',
        c.table_name, c.column_name, pat);
    end if;
    get diagnostics n = row_count;
    if n > 0 then
      raise notice 'fixed % row(s) in %.%', n, c.table_name, c.column_name;
      total := total + n;
    end if;
  end loop;
  raise notice 'total rows repaired: %', total;
end $$;

-- ---------- 3. Recreate the check constraint with a correct 'Café' ----------
alter table wholesale_inquiries drop constraint if exists wholesale_inquiries_business_type_check;
alter table wholesale_inquiries add constraint wholesale_inquiries_business_type_check
  check (business_type in ('Gym', 'Supermarket', 'Café', 'Hotel', 'Distributor', 'Other'));

-- ---------- 4. Verify: this must return ZERO rows ----------
-- Lists every text / varchar / text[] / jsonb column that still has a row containing 'Γ' or '├',
-- plus any check constraint definition that still contains them.
select t.table_name, t.column_name, t.rows_left
from (
  select col.table_name, col.column_name,
    (xpath('/row/c/text()', query_to_xml(
      format('select count(*) as c from public.%I where %I::text ~ ''[Γ├]''', col.table_name, col.column_name),
      false, true, '')))[1]::text::bigint as rows_left
  from information_schema.columns col
  join information_schema.tables tb
    on tb.table_schema = col.table_schema and tb.table_name = col.table_name
  where col.table_schema = 'public'
    and tb.table_type = 'BASE TABLE'
    and (col.data_type in ('text', 'character varying', 'jsonb')
         or (col.data_type = 'ARRAY' and col.udt_name in ('_text', '_varchar')))
) t
where t.rows_left > 0
union all
select conrelid::regclass::text, conname, 1
from pg_constraint
where connamespace = 'public'::regnamespace and pg_get_constraintdef(oid) ~ '[Γ├]';
