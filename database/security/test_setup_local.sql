
create extension if not exists pgcrypto;
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
create schema auth; grant usage on schema auth to anon, authenticated, service_role;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true),''),'{}')::jsonb $$;
create table app_admins(email text not null, added_at timestamptz default now());
create table campaigns(id uuid primary key default gen_random_uuid(), name text not null, admin_code text not null default 'x', stripe_account text, stripe_status text default 'none');
create table bw_codes(id uuid primary key default gen_random_uuid(), label text not null, code_hash text not null default 'h', active boolean default true, made_at timestamptz default now(), used_at timestamptz, campaign_id uuid, can_add_games boolean default false);
create table bw_teams(name text not null unique, campaign_id uuid, claimed_at timestamptz);
create table bw_entries(id uuid primary key default gen_random_uuid(), tourney text not null, team text not null, category text not null, coach text not null, email text not null, phone text, note text, status text default 'in', made_at timestamptz default now());
create table bw_requests(id uuid primary key default gen_random_uuid(), team_name text not null, program text not null, coach_name text not null, coach_email text not null, phone text, note text, status text default 'pending', campaign_id uuid, asked_at timestamptz default now());
create table games(id uuid primary key default gen_random_uuid(), campaign_id uuid not null, opponent text not null, plays_on date, status text default 'scheduled', created_at timestamptz default now());
create table game_pledges(id uuid primary key default gen_random_uuid(), game_id uuid not null, campaign_id uuid not null, padrino_name text not null default 'p', padrino_email text not null default 'p@x', rate numeric not null default 1, points integer, amount numeric, platform_amount numeric, invoice_status text default 'open', moved_from uuid);
create table payouts(id uuid primary key default gen_random_uuid(), campaign_id uuid not null, amount numeric not null);
create table bm_coupon_states(id bigint primary key, card_id bigint not null, position integer not null);
create table bm_offers(id bigint primary key, campaign_id bigint not null, business text not null, offer_description text not null, coupon_count integer not null);
grant all on all tables in schema public to anon, authenticated, service_role;
create or replace function public.is_admin() returns boolean language sql stable security definer as $function$ select exists ( select 1 from app_admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) ); $function$;
alter table payouts enable row level security; alter table bm_coupon_states enable row level security; alter table bm_offers enable row level security;
create policy "admin payouts" on payouts for all to authenticated using (is_admin()) with check (is_admin());
create policy "read payouts" on payouts for select to anon, authenticated using (true);
create policy "Public insert access" on bm_coupon_states for insert to public with check (true);
create policy "Public read access" on bm_coupon_states for select to public using (true);
create policy "Public insert access" on bm_offers for insert to public with check (true);
create policy "Public read access" on bm_offers for select to public using (true);
create policy "admin delete" on bm_offers for delete to authenticated using (coalesce(is_admin(), false));
-- production originals (verbatim bodies)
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



insert into app_admins(email) values ('owner@example.test');
insert into campaigns(id,name,stripe_status,stripe_account) values ('11111111-1111-1111-1111-111111111111','Club A','ready','acct_x');
insert into bw_codes(id,label,campaign_id) values ('22222222-2222-2222-2222-222222222222','Code A','11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222223','Code B',null);
insert into bw_teams values ('Team A','11111111-1111-1111-1111-111111111111',now());
insert into bw_entries(id,tourney,team,category,coach,email,phone) values ('33333333-3333-3333-3333-333333333333','cup','Team A','U18','Coach','c@x.test','555');
insert into bw_requests(team_name,program,coach_name,coach_email,phone) values ('Team R','Prog','Coach R','r@x.test','556');
insert into games(id,campaign_id,opponent,plays_on) values ('44444444-4444-4444-4444-444444444444','11111111-1111-1111-1111-111111111111','Rival',current_date),('44444444-4444-4444-4444-444444444445','11111111-1111-1111-1111-111111111111','Rival 2',current_date+7);
insert into game_pledges(game_id,campaign_id,points,amount,platform_amount) values ('44444444-4444-4444-4444-444444444444','11111111-1111-1111-1111-111111111111',10,20,2);
insert into payouts(campaign_id,amount) values ('11111111-1111-1111-1111-111111111111',100);
insert into bm_coupon_states values (1,1,1); insert into bm_offers values (1,1,'Biz','Offer',5);
