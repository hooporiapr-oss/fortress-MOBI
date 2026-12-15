-- ═══════════════════════════════════════════════════════════════════════
-- SECURITY CORRECTION · 15 Dec 2026 · retired Basketball Money tables
-- Project: sdaphocueugzfvjovuxd (HOOPORIA)
-- Removes the two rules that let ANYONE holding the public key add rows to
-- bm_offers and bm_coupon_states. Basketball Money is permanently retired.
-- No row is deleted. "admin delete" on bm_offers stays. The server (service
-- role) is not affected by these rules.
-- Dependencies checked 15 Dec 2026: no database function or trigger uses
-- these tables; no live code inserts into them.
-- ═══════════════════════════════════════════════════════════════════════
begin;

do $$
begin
  if (select count(*) from pg_policies where schemaname = 'public' and policyname = 'Public insert access'
        and tablename in ('bm_offers', 'bm_coupon_states') and cmd = 'INSERT' and with_check = 'true') <> 2 then
    raise exception 'PRE-FLIGHT: the two open insert rules are not as reviewed. Nothing changed.';
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace and n.nspname = 'public'
              where p.prosrc ~ 'bm_offers|bm_coupon_states') then
    raise exception 'PRE-FLIGHT: a database function now uses these tables. Nothing changed.';
  end if;
  raise notice 'PRE-FLIGHT OK: 2 open insert rules found, no dependent functions';
end $$;

drop policy "Public insert access" on public.bm_offers;
drop policy "Public insert access" on public.bm_coupon_states;

commit;
