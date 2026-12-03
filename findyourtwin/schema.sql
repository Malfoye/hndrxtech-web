-- Gemelo Musical — Supabase schema
-- Paste this whole file into Supabase > SQL Editor > Run.

create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;

create table if not exists public.cards (
  id          uuid primary key default gen_random_uuid(),
  token       uuid not null default gen_random_uuid() unique,   -- private "check back" key
  created_at  timestamptz not null default now(),
  lang        text default 'es',
  -- YOUR card (about you)
  me_age      int  not null check (me_age between 18 and 120),
  me_sign     text not null,
  me_country  text,
  me_city     text not null,
  me_since    int,
  me_time     text,
  -- Your TWIN's card (what Wrapped showed you)
  tw_age      int  not null check (tw_age between 18 and 120),
  tw_sign     text not null,
  tw_country  text,
  tw_city     text not null,
  tw_since    int,
  tw_time     text,
  instagram   text not null,
  -- Pikko waitlist (separate, optional consent)
  pikko_optin boolean not null default false,
  email       text,
  matched_with uuid references public.cards(id)
);

-- Nobody can read or write the table directly. Everything goes through the two functions below.
alter table public.cards enable row level security;
revoke all on public.cards from anon, authenticated;

create or replace function public.norm(t text) returns text
language sql immutable as $$
  select nullif(regexp_replace(lower(extensions.unaccent(coalesce(t,''))), '[^a-z0-9]', '', 'g'), '')
$$;

-- Optional fields only have to agree when BOTH sides filled them in.
create or replace function public.soft_eq_int(a int, b int) returns boolean
language sql immutable as $$ select a is null or b is null or a = b $$;
create or replace function public.soft_eq_txt(a text, b text) returns boolean
language sql immutable as $$ select public.norm(a) is null or public.norm(b) is null or public.norm(a) = public.norm(b) $$;

-- Does card X's twin description fit card Y's own stats?
create or replace function public.fits(x public.cards, y public.cards) returns boolean
language sql immutable as $$
  select x.tw_age = y.me_age
     and public.norm(x.tw_sign) = public.norm(y.me_sign)
     and public.norm(x.tw_city) = public.norm(y.me_city)
     and public.soft_eq_txt(x.tw_country, y.me_country)
     and public.soft_eq_int(x.tw_since, y.me_since)
     and public.soft_eq_txt(x.tw_time, y.me_time)
$$;

create or replace function public.find_match(c public.cards) returns public.cards
language sql stable security definer set search_path = public as $$
  select o.* from public.cards o
  where o.id <> c.id
    and public.fits(c, o) and public.fits(o, c)
  order by o.created_at
  limit 1
$$;

create or replace function public.submit_card(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  c public.cards;
  m public.cards;
  recent int;
begin
  -- crude flood protection: max 300 new cards per minute site-wide
  select count(*) into recent from public.cards where created_at > now() - interval '1 minute';
  if recent > 300 then raise exception 'busy'; end if;

  insert into public.cards (lang, me_age, me_sign, me_country, me_city, me_since, me_time,
                            tw_age, tw_sign, tw_country, tw_city, tw_since, tw_time, instagram,
                            pikko_optin, email)
  values (coalesce(p->>'lang','es'),
          (p->>'me_age')::int, p->>'me_sign', nullif(p->>'me_country',''), p->>'me_city',
          nullif(p->>'me_since','')::int, nullif(p->>'me_time',''),
          (p->>'tw_age')::int, p->>'tw_sign', nullif(p->>'tw_country',''), p->>'tw_city',
          nullif(p->>'tw_since','')::int, nullif(p->>'tw_time',''),
          left(regexp_replace(p->>'instagram', '[^A-Za-z0-9._]', '', 'g'), 30),
          coalesce((p->>'pikko_optin')::boolean, false),
          case when coalesce((p->>'pikko_optin')::boolean, false) then left(nullif(p->>'email',''), 200) end)
  returning * into c;

  m := public.find_match(c);
  if m.id is not null then
    update public.cards set matched_with = m.id where id = c.id;
    update public.cards set matched_with = c.id where id = m.id;
    return jsonb_build_object('token', c.token, 'match',
      jsonb_build_object('instagram', m.instagram, 'city', m.me_city, 'country', m.me_country));
  end if;
  return jsonb_build_object('token', c.token, 'match', null);
end $$;

create or replace function public.check_card(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c public.cards; m public.cards;
begin
  select * into c from public.cards where token = p_token;
  if c.id is null then return jsonb_build_object('error','not_found'); end if;
  if c.matched_with is null then
    m := public.find_match(c);
    if m.id is not null then
      update public.cards set matched_with = m.id where id = c.id;
      update public.cards set matched_with = c.id where id = m.id;
    end if;
  else
    select * into m from public.cards where id = c.matched_with;
  end if;
  if m.id is null then return jsonb_build_object('match', null); end if;
  return jsonb_build_object('match',
    jsonb_build_object('instagram', m.instagram, 'city', m.me_city, 'country', m.me_country));
end $$;

-- Public counter for the homepage ("12,345 people looking")
create or replace function public.card_count() returns bigint
language sql stable security definer set search_path = public as $$ select count(*) from public.cards $$;

-- Export the Pikko waitlist any time (run in SQL Editor):
--   select email, me_city, me_country, me_age, created_at from public.cards where pikko_optin and email is not null;

grant execute on function public.submit_card(jsonb), public.check_card(uuid), public.card_count() to anon;
