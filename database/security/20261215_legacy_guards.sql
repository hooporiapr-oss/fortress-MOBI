-- ═══════════════════════════════════════════════════════════════════════
-- SECURITY MIGRATION · 15 Dec 2026 · legacy admin functions and open reads
-- Project: sdaphocueugzfvjovuxd (HOOPORIA / "reactific-licenses")
--
-- WHAT IT DOES
--  1. Adds public.require_admin(): raises "not authorized" (42501) unless the
--     caller is signed in with an email listed in app_admins (the existing
--     is_admin() rule, unchanged).
--  2. Ten legacy admin functions that ran for anyone holding the public key
--     now call require_admin() first. Their bodies are otherwise IDENTICAL to
--     production. Execute is removed from the public key (anon) and kept for
--     signed-in users and the server.
--  3. Removes three open read rules on retired data. Admin access stays.
--
-- WHAT IT DOES NOT DO
--  No table, column, row or record is deleted. No other function or rule
--  changes. THE FOUR, Coach View, licences, the gym board, marcadorpr's
--  public pages (bw_request_states stays open) are untouched.
--
-- CALLERS VERIFIED (GitHub code search, all hooporiapr-oss repos)
--  bw_* admin functions, cancel_game: only admin-coach-PLATFORM (signs in
--  with Supabase Auth and sends the session; the owner account is in
--  app_admins). billing_queue: no caller. payouts: admin-coach-PLATFORM
--  (signed in) and the payments server (service key, not affected).
--  bm_offers / bm_coupon_states: no live caller (Basketball Money retired).
-- ═══════════════════════════════════════════════════════════════════════
begin;

create or replace function public.require_admin() returns void
 language plpgsql stable security definer set search_path to 'public'
as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end; $$;
revoke all on function public.require_admin() from public, anon;
grant execute on function public.require_admin() to authenticated, service_role;

-- ── 1. billing_queue ──
create or replace function public.billing_queue()
 returns table(campaign uuid, name text, status text, promesas bigint, al_programa numeric, nuestro numeric, listo boolean)
 language sql stable security definer set search_path to 'public'
as $function$
  select public.require_admin();
  select c.id, c.name, c.stripe_status,
         count(p.id),
         coalesce(sum(p.amount), 0),
         coalesce(sum(p.platform_amount), 0),
         (c.stripe_status = 'ready' and c.stripe_account is not null)
    from campaigns c
    left join game_pledges p
      on p.campaign_id = c.id
     and p.invoice_status = 'open'
     and p.points is not null
   group by c.id, c.name, c.stripe_status
  having count(p.id) > 0
   order by c.name;
$function$;

-- ── 2. bw_code_off ──
create or replace function public.bw_code_off(p_id uuid)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
begin
  perform public.require_admin();
  update bw_codes set active = false where id = p_id;
  return json_build_object('ok', true);
end; $function$;

-- ── 3. bw_codes_list ──
create or replace function public.bw_codes_list()
 returns json language sql stable security definer set search_path to 'public'
as $function$
  select public.require_admin();
  select coalesce((
    select json_agg(json_build_object(
             'id', c.id, 'label', c.label, 'active', c.active,
             'made', c.made_at, 'used', c.used_at,
             'campaign_id', c.campaign_id,
             'campaign', (select name from campaigns k where k.id = c.campaign_id),
             'build', c.can_add_games
           ) order by c.made_at)
      from bw_codes c
  ), '[]'::json);
$function$;

-- ── 4. bw_entry_drop ──
create or replace function public.bw_entry_drop(p_id uuid)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
begin
  perform public.require_admin();
  update bw_entries set status = 'out' where id = p_id;
  return json_build_object('ok', true);
end; $function$;

-- ── 5. bw_entry_list (returns coach email and phone) ──
create or replace function public.bw_entry_list(p_tourney text)
 returns json language sql stable security definer set search_path to 'public'
as $function$
  select public.require_admin();
  select coalesce((
    select json_agg(json_build_object(
             'id', id, 'team', team, 'category', category,
             'coach', coach, 'email', email, 'phone', phone,
             'note', note, 'made', made_at
           ) order by category, team)
      from bw_entries
     where tourney = btrim(p_tourney) and status = 'in'
  ), '[]'::json);
$function$;

-- ── 6. bw_link_team ──
create or replace function public.bw_link_team(p_name text, p_campaign uuid)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
begin
  perform public.require_admin();
  if p_name is null or btrim(p_name) = '' then
    return json_build_object('ok', false, 'reason', 'name');
  end if;
  if not exists (select 1 from campaigns where id = p_campaign) then
    return json_build_object('ok', false, 'reason', 'nocampaign');
  end if;

  insert into bw_teams (name, campaign_id, claimed_at)
  values (btrim(p_name), p_campaign, now())
  on conflict (name) do update
     set campaign_id = excluded.campaign_id, claimed_at = now();

  return json_build_object('ok', true);
end; $function$;

-- ── 7. bw_links ──
create or replace function public.bw_links()
 returns json language sql stable security definer set search_path to 'public'
as $function$
  select public.require_admin();
  select coalesce((
    select json_agg(json_build_object(
             'name',     t.name,
             'campaign', t.campaign_id,
             'program',  c.name,
             'since',    t.claimed_at
           ) order by c.name, t.name)
      from bw_teams t
      join campaigns c on c.id = t.campaign_id
     where t.campaign_id is not null
  ), '[]'::json);
$function$;

-- ── 8. bw_requests_pending (returns coach email and phone) ──
create or replace function public.bw_requests_pending()
 returns setof bw_requests language sql stable security definer set search_path to 'public'
as $function$
  select public.require_admin();
  select * from bw_requests where status = 'pending' order by asked_at;
$function$;

-- ── 9. bw_unlink_team ──
create or replace function public.bw_unlink_team(p_name text)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
begin
  perform public.require_admin();
  delete from bw_teams where lower(name) = lower(btrim(p_name));
  return json_build_object('ok', true);
end; $function$;

-- ── 10. cancel_game ──
create or replace function public.cancel_game(p_game uuid)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
declare g record; nxt uuid; n int := 0;
begin
  perform public.require_admin();
  select * into g from games where id = p_game;
  if not found then return json_build_object('ok', false, 'reason', 'nogame'); end if;

  select id into nxt from games
   where campaign_id = g.campaign_id
     and status = 'scheduled'
     and id <> p_game
   order by plays_on nulls last, created_at
   limit 1;

  update games set status = 'cancelled' where id = p_game;

  if nxt is not null then
    update game_pledges
       set game_id = nxt, moved_from = p_game
     where game_id = p_game and invoice_status = 'open';
    get diagnostics n = row_count;
  end if;

  return json_build_object('ok', true, 'moved', n, 'to', nxt);
end; $function$;

-- Execute: not for the public key; signed-in users (then checked by require_admin) and the server.
do $$
declare f text;
begin
  foreach f in array array[
    'public.billing_queue()', 'public.bw_code_off(uuid)', 'public.bw_codes_list()',
    'public.bw_entry_drop(uuid)', 'public.bw_entry_list(text)', 'public.bw_link_team(text, uuid)',
    'public.bw_links()', 'public.bw_requests_pending()', 'public.bw_unlink_team(text)', 'public.cancel_game(uuid)']
  loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

-- ── Open reads on retired data (admin rules stay) ──
drop policy if exists "read payouts" on public.payouts;              -- "admin payouts" (is_admin) remains
drop policy if exists "Public read access" on public.bm_coupon_states; -- Basketball Money retired
drop policy if exists "Public read access" on public.bm_offers;        -- "admin delete" remains

commit;
