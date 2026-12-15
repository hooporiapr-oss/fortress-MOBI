-- NOT APPROVED · DO NOT EXECUTE. Executive decision 15 Dec 2026: the pledge challenges are preserved.
-- Kept only as a record of the finding. The open edit rules stay as they are.
-- OPTIONAL · apply ONLY if the Cada Punto pledge-challenge program is retired.
-- Today anyone holding the public key can EDIT any row of campaign_tryouts and
-- challenge_practice (update using true). The challenge pages (004-replay.html in
-- challenge mode ?c=, the-fortress-challenge, cash-rack, true-bounce pages) write
-- these rows directly, so while challenges run, removing this breaks them.
-- Rows are kept; reading and adding stay as they are.
begin;
drop policy if exists "edit tryouts" on public.campaign_tryouts;
drop policy if exists "edit practice" on public.challenge_practice;
commit;
-- ROLLBACK:
-- create policy "edit tryouts" on public.campaign_tryouts for update to anon, authenticated using (true) with check (true);
-- create policy "edit practice" on public.challenge_practice for update to anon, authenticated using (true) with check (true);
