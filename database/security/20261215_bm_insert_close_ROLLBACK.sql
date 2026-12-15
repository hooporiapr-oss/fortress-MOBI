-- ROLLBACK for 20261215_bm_insert_close.sql: restores the two rules exactly as they were.
begin;
create policy "Public insert access" on public.bm_offers for insert to public with check (true);
create policy "Public insert access" on public.bm_coupon_states for insert to public with check (true);
commit;
