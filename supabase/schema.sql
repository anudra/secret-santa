-- Run in Supabase SQL Editor for a fresh project or to upgrade an existing game.
begin;

create table if not exists public.exchanges (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references auth.users(id),
  title text not null check (char_length(title) between 1 and 80),
  budget text not null check (char_length(budget) between 1 and 40),
  exchange_date date not null,
  note text not null default '' check (char_length(note) <= 1000),
  invite_token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  started boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  exchange_id uuid not null references public.exchanges(id) on delete cascade,
  user_id uuid references auth.users(id),
  name text not null check (char_length(name) between 1 and 60),
  email text not null,
  wishlist text not null default '' check (char_length(wishlist) <= 1000),
  revealed boolean not null default false,
  unique (exchange_id, email),
  unique (exchange_id, user_id),
  unique (exchange_id, id)
);

create table if not exists public.assignments (
  exchange_id uuid not null references public.exchanges(id),
  giver_id uuid not null,
  recipient_id uuid not null,
  primary key (exchange_id, giver_id),
  unique (exchange_id, recipient_id),
  foreign key (exchange_id, giver_id) references public.players(exchange_id, id),
  foreign key (exchange_id, recipient_id) references public.players(exchange_id, id),
  check (giver_id <> recipient_id)
);

create table if not exists public.player_sessions (
  exchange_id uuid not null references public.exchanges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  player_id uuid not null,
  primary key (exchange_id, user_id),
  foreign key (exchange_id, player_id) references public.players(exchange_id, id) on delete cascade
);
create index if not exists player_sessions_player_idx on public.player_sessions(player_id);

-- Preserve access for accounts that joined before the email-only upgrade.
insert into public.player_sessions(exchange_id, user_id, player_id)
  select exchange_id, user_id, id from public.players where user_id is not null
  on conflict (exchange_id, user_id) do nothing;

-- Revoke memberships claimed by anonymous sessions or by entering another account's email.
delete from public.player_sessions s using public.players p, auth.users u
  where s.player_id = p.id and s.user_id = u.id
  and (coalesce(u.is_anonymous, false) or u.email is null or lower(trim(u.email)) <> p.email);

alter table public.exchanges enable row level security;
alter table public.players enable row level security;
alter table public.assignments enable row level security;
alter table public.player_sessions enable row level security;
revoke all on public.exchanges, public.players, public.assignments, public.player_sessions from anon, authenticated;

create or replace function public.account_player(p_id uuid)
returns public.players language plpgsql security definer set search_path = '' as $$
declare u auth.users; me public.players;
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null or coalesce(u.is_anonymous, false) or u.email is null then
    raise exception 'Please sign up or log in with your invited email.';
  end if;
  select p.* into me from public.players p join public.player_sessions s on s.player_id = p.id
    where s.exchange_id = p_id and s.user_id = u.id and p.email = lower(trim(u.email));
  if me.id is null then raise exception 'Your account is not a member of this exchange. Open the invitation with your invited email.'; end if;
  return me;
end $$;

create or replace function public.exchange_details(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; me public.players; result jsonb;
begin
  select * into g from public.exchanges where id = p_id;
  me := public.account_player(p_id);
  select jsonb_build_object(
    'id', g.id, 'title', g.title, 'budget', g.budget, 'date', g.exchange_date,
    'note', g.note, 'started', g.started, 'organizer', g.organizer_id = auth.uid(),
    'invite', case when g.organizer_id = auth.uid() then g.invite_token else null end,
    'me', jsonb_build_object('name', me.name, 'email', me.email),
    'wishlist', me.wishlist, 'revealed', me.revealed,
    'players', case when g.organizer_id = auth.uid() then (select jsonb_agg(jsonb_build_object(
      'id', p.id, 'name', p.name,
      'joined', exists(select 1 from public.player_sessions s where s.player_id = p.id),
      'email', p.email,
      'revealed', p.revealed, 'me', p.id = me.id
    ) order by p.name) from public.players p where p.exchange_id = g.id) else '[]'::jsonb end,
    'recipient', case when me.revealed then (
      select jsonb_build_object('name', p.name, 'email', p.email, 'wishlist', p.wishlist)
      from public.assignments a join public.players p on p.id = a.recipient_id
      where a.exchange_id = g.id and a.giver_id = me.id
    ) else null end
  ) into result;
  return result;
end $$;

create or replace function public.exchange_list()
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.exchange_details(g.id) order by g.created_at desc), '[]'::jsonb)
  from public.exchanges g join public.player_sessions s on s.exchange_id = g.id
    join public.players p on p.id = s.player_id join auth.users u on u.id = s.user_id
    where u.id = auth.uid() and not coalesce(u.is_anonymous, false)
    and p.email = lower(trim(u.email));
$$;

-- Private helper: called only after the caller has passed membership checks.
create or replace function public.assign_exchange(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; ids uuid[]; recipients uuid[]; n integer;
begin
  select * into g from public.exchanges where id = p_id for update;
  if g.id is null then raise exception 'Exchange not found.'; end if;
  if g.started then return; end if;
  select array_agg(id order by id), count(*) into ids, n from public.players where exchange_id = p_id;
  if n < 3 then raise exception 'At least 3 players are required.'; end if;
  loop
    select array_agg(id order by gen_random_uuid()) into recipients from public.players where exchange_id = p_id;
    exit when not exists(select 1 from generate_subscripts(ids, 1) i where ids[i] = recipients[i]);
  end loop;
  insert into public.assignments(exchange_id, giver_id, recipient_id)
    select p_id, ids[i], recipients[i] from generate_subscripts(ids, 1) i;
  update public.exchanges set started = true where id = p_id;
end $$;

drop function if exists public.create_exchange(text,text,date,text,jsonb,text,text);
drop function if exists public.join_exchange(text,text);
drop function if exists public.start_exchange(uuid);

create or replace function public.create_exchange(
  p_title text, p_budget text, p_date date, p_note text, p_players jsonb
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_player_id uuid; p jsonb; v_email text; v_name text; u auth.users; organizer_name text;
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null or coalesce(u.is_anonymous, false) or u.email is null then
    raise exception 'Please sign up or log in to the portal to create an exchange.';
  end if;
  organizer_name := left(coalesce(nullif(trim(u.raw_user_meta_data->>'name'), ''), split_part(u.email, '@', 1)), 60);
  if p_title is null or char_length(trim(p_title)) not between 1 and 80
    or p_budget is null or char_length(trim(p_budget)) not between 1 and 40
    or p_note is null or char_length(p_note) > 1000
    or p_date is null or p_date < current_date then
    raise exception 'Add a title, budget, and a valid exchange date today or later.';
  end if;
  if p_players is null or jsonb_typeof(p_players) <> 'array' then
    raise exception 'Add your teammates as a guest list.';
  end if;
  if jsonb_array_length(p_players) not between 2 and 99 then
    raise exception 'Add 2-99 teammates. You are included automatically.';
  end if;
  insert into public.exchanges(organizer_id, title, budget, exchange_date, note)
    values(auth.uid(), trim(p_title), trim(p_budget), p_date, trim(p_note)) returning id into v_id;
  insert into public.players(exchange_id, user_id, name, email)
    values(v_id, auth.uid(), organizer_name, lower(u.email)) returning id into v_player_id;
  insert into public.player_sessions(exchange_id, user_id, player_id)
    values(v_id, auth.uid(), v_player_id);
  for p in select value from jsonb_array_elements(p_players) loop
    v_email := lower(trim(p->>'email'));
    v_name := trim(p->>'name');
    if v_name is null or char_length(v_name) not between 1 and 60 or
      v_email is null or char_length(v_email) > 254 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
      raise exception 'Every teammate needs a name and a valid email.';
    end if;
    if exists(select 1 from public.players where exchange_id = v_id and email = v_email) then
      raise exception 'Each email must be unique. You are already included!';
    end if;
    insert into public.players(exchange_id, name, email) values(v_id, v_name, v_email);
  end loop;
  -- Reserve the whole permutation atomically; each teammate reveals independently.
  perform public.assign_exchange(v_id);
  return public.exchange_details(v_id);
end $$;

create or replace function public.invitation_details(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  select jsonb_build_object('title', title, 'date', exchange_date, 'budget', budget, 'started', started)
    into result from public.exchanges where invite_token = p_token;
  if result is null then raise exception 'Invitation not found. Please check the link with your organizer.'; end if;
  return result;
end $$;

create or replace function public.join_exchange(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; me public.players; u auth.users;
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null or coalesce(u.is_anonymous, false) or u.email is null then
    raise exception 'Please sign up or log in with your invited email.';
  end if;
  select * into g from public.exchanges where invite_token = p_token for update;
  if g.id is null then raise exception 'Invitation not found.'; end if;
  select * into me from public.players where exchange_id = g.id and email = lower(trim(u.email));
  if me.id is null then raise exception 'Your account email is not on the guest list. Log in with your invited email or contact the organizer.'; end if;
  insert into public.player_sessions(exchange_id, user_id, player_id)
    values(g.id, auth.uid(), me.id)
    on conflict (exchange_id, user_id) do update set player_id = excluded.player_id;
  perform public.assign_exchange(g.id);
  return public.exchange_details(g.id);
end $$;

create or replace function public.reveal_recipient(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me public.players;
begin
  me := public.account_player(p_id);
  perform public.assign_exchange(p_id);
  update public.players set revealed = true where id = me.id;
  return public.exchange_details(p_id);
end $$;

create or replace function public.save_wishlist(p_id uuid, p_wishlist text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare me public.players;
begin
  me := public.account_player(p_id);
  if p_wishlist is null or char_length(p_wishlist) > 1000 then raise exception 'Keep your wishlist under 1,000 characters.'; end if;
  update public.players set wishlist = trim(p_wishlist) where id = me.id;
  return public.exchange_details(p_id);
end $$;

create or replace function public.delete_exchange(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.exchanges
    where id = p_id and organizer_id = auth.uid() for update;
  if not found then raise exception 'Exchange not found or you are not its organizer.'; end if;
  perform public.account_player(p_id);
  delete from public.assignments where exchange_id = p_id;
  delete from public.exchanges where id = p_id;
end $$;

revoke all on function public.exchange_details(uuid), public.exchange_list(),
  public.account_player(uuid), public.assign_exchange(uuid), public.create_exchange(text,text,date,text,jsonb),
  public.invitation_details(text), public.join_exchange(text), public.reveal_recipient(uuid),
  public.save_wishlist(uuid,text), public.delete_exchange(uuid) from public, anon, authenticated;
grant execute on function public.invitation_details(text) to anon, authenticated;
grant execute on function public.exchange_details(uuid), public.exchange_list(),
  public.create_exchange(text,text,date,text,jsonb), public.join_exchange(text),
  public.reveal_recipient(uuid), public.save_wishlist(uuid,text), public.delete_exchange(uuid) to authenticated;

commit;
