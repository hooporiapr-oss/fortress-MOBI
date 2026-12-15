-- ═══════════════════════════════════════════════════════════════════════
-- ROLLBACK for 20261215_legacy_guards.sql
-- Restores the ten functions exactly as they were in production on
-- 15 Dec 2026 (bodies read from the database), their open execute permission,
-- and the three read rules. Then removes require_admin().
-- ═══════════════════════════════════════════════════════════════════════
begin;

-- ── 1. billing_queue ──
create or replace function public.billing_queue()
 returns table(campaign uuid, name text, status text, promesas bigint, al_programa numeric, nuestro numeric, listo boolean)
 language sql stable security definer set search_path to 'public'
as $function$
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
  update bw_codes set active = false where id = p_id;
  return json_build_object('ok', true);
end; $function$;

-- ── 3. bw_codes_list ──
create or replace function public.bw_codes_list()
 returns json language sql stable security definer set search_path to 'public'
as $function$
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
  update bw_entries set status = 'out' where id = p_id;
  return json_build_object('ok', true);
end; $function$;

-- ── 5. bw_entry_list (returns coach email and phone) ──
create or replace function public.bw_entry_list(p_tourney text)
 returns json language sql stable security definer set search_path to 'public'
as $function$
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
  select * from bw_requests where status = 'pending' order by asked_at;
$function$;

-- ── 9. bw_unlink_team ──
create or replace function public.bw_unlink_team(p_name text)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
begin
  delete from bw_teams where lower(name) = lower(btrim(p_name));
  return json_build_object('ok', true);
end; $function$;

-- ── 10. cancel_game ──
create or replace function public.cancel_game(p_game uuid)
 returns json language plpgsql security definer set search_path to 'public'
as $function$
declare g record; nxt uuid; n int := 0;
begin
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


do $$
declare f text;
begin
  foreach f in array array[
    'public.billing_queue()', 'public.bw_code_off(uuid)', 'public.bw_codes_list()',
    'public.bw_entry_drop(uuid)', 'public.bw_entry_list(text)', 'public.bw_link_team(text, uuid)',
    'public.bw_links()', 'public.bw_requests_pending()', 'public.bw_unlink_team(text)', 'public.cancel_game(uuid)']
  loop
    execute format('grant execute on function %s to public, anon, authenticated, service_role', f);
  end loop;
end $$;

create policy "read payouts" on public.payouts for select to anon, authenticated using (true);
create policy "Public read access" on public.bm_coupon_states for select to public using (true);
create policy "Public read access" on public.bm_offers for select to public using (true);

drop function if exists public.require_admin();

commit;
