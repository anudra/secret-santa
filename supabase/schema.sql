-- Run once in your Supabase project's SQL Editor.
create table public.exchanges (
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

create table public.players (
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

create table public.assignments (
  exchange_id uuid not null references public.exchanges(id),
  giver_id uuid not null,
  recipient_id uuid not null,
  primary key (exchange_id, giver_id),
  unique (exchange_id, recipient_id),
  foreign key (exchange_id, giver_id) references public.players(exchange_id, id),
  foreign key (exchange_id, recipient_id) references public.players(exchange_id, id),
  check (giver_id <> recipient_id)
);

alter table public.exchanges enable row level security;
alter table public.players enable row level security;
alter table public.assignments enable row level security;
-- No direct table access: even organizers cannot inspect other people's assignments.
revoke all on public.exchanges, public.players, public.assignments from anon, authenticated;

create function public.exchange_details(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; me public.players; result jsonb;
begin
  select * into g from public.exchanges where id = p_id;
  select * into me from public.players where exchange_id = p_id and user_id = auth.uid();
  if me.id is null then raise exception 'You are not a member of this exchange.'; end if;
  select jsonb_build_object(
    'id', g.id, 'title', g.title, 'budget', g.budget, 'date', g.exchange_date,
    'note', g.note, 'started', g.started, 'organizer', g.organizer_id = auth.uid(),
    'invite', case when g.organizer_id = auth.uid() then g.invite_token else null end,
    'wishlist', me.wishlist, 'revealed', me.revealed,
    'players', (select jsonb_agg(jsonb_build_object(
      'id', p.id, 'name', p.name, 'joined', p.user_id is not null,
      'email', case when g.organizer_id = auth.uid() then p.email else null end,
      'revealed', p.revealed, 'me', p.id = me.id
    ) order by p.name) from public.players p where p.exchange_id = g.id),
    'recipient', case when me.revealed then (
      select jsonb_build_object('name', p.name, 'email', p.email, 'wishlist', p.wishlist)
      from public.assignments a join public.players p on p.id = a.recipient_id
      where a.exchange_id = g.id and a.giver_id = me.id
    ) else null end
  ) into result;
  return result;
end $$;

create function public.exchange_list()
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(public.exchange_details(g.id) order by g.created_at desc), '[]'::jsonb)
  from public.exchanges g join public.players p on p.exchange_id = g.id where p.user_id = auth.uid();
$$;

create function public.create_exchange(p_title text, p_budget text, p_date date, p_note text, p_players jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; u auth.users; p jsonb; v_email text; v_name text;
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null then raise exception 'Please log in to create an exchange.'; end if;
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
    values(u.id, trim(p_title), trim(p_budget), p_date, trim(p_note)) returning id into v_id;
  insert into public.players(exchange_id, user_id, name, email)
    values(v_id, u.id, left(coalesce(nullif(trim(u.raw_user_meta_data->>'name'), ''), split_part(u.email, '@', 1)), 60), lower(u.email));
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
  return public.exchange_details(v_id);
end $$;

create function public.invitation_details(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  select jsonb_build_object('title', title, 'date', exchange_date, 'budget', budget, 'started', started)
    into result from public.exchanges where invite_token = p_token;
  if result is null then raise exception 'Invitation not found. Please check the link with your organizer.'; end if;
  return result;
end $$;

create function public.join_exchange(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; u auth.users; me public.players;
begin
  select * into u from auth.users where id = auth.uid();
  if u.id is null then raise exception 'Please log in to join.'; end if;
  select * into g from public.exchanges where invite_token = p_token for update;
  if g.id is null then raise exception 'Invitation not found.'; end if;
  select * into me from public.players where exchange_id = g.id and email = lower(u.email);
  if me.id is null then raise exception 'This email is not on the guest list. Use your invited email or contact the organizer.'; end if;
  if g.started and me.user_id is null then raise exception 'This guest list is already locked.'; end if;
  update public.players set user_id = u.id where id = me.id;
  return public.exchange_details(g.id);
end $$;

create function public.start_exchange(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.exchanges; ids uuid[]; recipients uuid[]; n integer;
begin
  -- The row lock serializes simultaneous starts; all assignments commit together.
  select * into g from public.exchanges where id = p_id for update;
  if auth.uid() is null or g.organizer_id is distinct from auth.uid() then
    raise exception 'Only the organizer can start this draw.';
  end if;
  if g.started then raise exception 'The draw is already locked. Assignments cannot change.'; end if;
  select array_agg(id order by id), count(*) into ids, n from public.players where exchange_id = p_id;
  if n < 3 or exists(select 1 from public.players where exchange_id = p_id and user_id is null) then
    raise exception 'At least 3 players are required, and everyone must join before starting.';
  end if;
  loop
    select array_agg(id order by gen_random_uuid()) into recipients from public.players where exchange_id = p_id;
    exit when not exists(select 1 from generate_subscripts(ids, 1) i where ids[i] = recipients[i]);
  end loop;
  insert into public.assignments(exchange_id, giver_id, recipient_id)
    select p_id, ids[i], recipients[i] from generate_subscripts(ids, 1) i;
  update public.exchanges set started = true where id = p_id;
  return public.exchange_details(p_id);
end $$;

create function public.reveal_recipient(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.exchanges where id = p_id and started;
  if not found then raise exception 'Your organizer has not opened the draw yet.'; end if;
  update public.players set revealed = true where exchange_id = p_id and user_id = auth.uid();
  if not found then raise exception 'You are not a member of this exchange.'; end if;
  return public.exchange_details(p_id);
end $$;

create function public.save_wishlist(p_id uuid, p_wishlist text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_wishlist is null or char_length(p_wishlist) > 1000 then raise exception 'Keep your wishlist under 1,000 characters.'; end if;
  update public.players set wishlist = trim(p_wishlist) where exchange_id = p_id and user_id = auth.uid();
  if not found then raise exception 'You are not a member of this exchange.'; end if;
  return public.exchange_details(p_id);
end $$;

revoke all on function public.exchange_details(uuid), public.exchange_list(),
  public.create_exchange(text,text,date,text,jsonb), public.invitation_details(text),
  public.join_exchange(text), public.start_exchange(uuid), public.reveal_recipient(uuid),
  public.save_wishlist(uuid,text) from public, anon, authenticated;
grant execute on function public.invitation_details(text) to anon, authenticated;
grant execute on function public.exchange_details(uuid), public.exchange_list(),
  public.create_exchange(text,text,date,text,jsonb), public.join_exchange(text),
  public.start_exchange(uuid), public.reveal_recipient(uuid), public.save_wishlist(uuid,text) to authenticated;
