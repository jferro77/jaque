-- Jaque — amigos (Diversión, Fase 7). Ejecutar después de 0007_harden_functions.sql
-- (SQL Editor → pegar → Run). Va en una transacción: si falla, no cambia nada.
--
-- Cada jugador que quiere jugar con amigos publica una tarjeta (`friend_cards`) con un alias y las cifras de su
-- semana, y comparte su código de 6 caracteres. Añadir a alguien con su código crea la amistad en los dos sentidos
-- (`add_friend`); cada uno ve solo su tarjeta y las de sus amigos. Nada de correos ni nombres reales.
-- Comprobación: select * from public.friend_cards; (como administrador ves todas) y, desde la app, el código y la
-- clasificación de la semana en Progreso › Amigos.

begin;

create table if not exists public.friend_cards (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$'),
  name text not null check (char_length(btrim(name)) between 2 and 24),
  week date not null,
  xp integer not null default 0 check (xp between 0 and 100000),
  days smallint not null default 0 check (days between 0 and 7),
  lessons smallint not null default 0 check (lessons between 0 and 1000),
  puzzles integer not null default 0 check (puzzles between 0 and 10000),
  level smallint not null default 1 check (level between 1 and 1000),
  frame text not null default 'none' check (char_length(frame) <= 16),
  updated_at timestamptz not null default now()
);

create table if not exists public.friendships (
  user_id uuid not null references auth.users (id) on delete cascade,
  friend_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

alter table public.friend_cards enable row level security;
alter table public.friendships enable row level security;

drop policy if exists "friend_cards: leer la propia y las de amigos" on public.friend_cards;
create policy "friend_cards: leer la propia y las de amigos" on public.friend_cards
  for select to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.friendships f where f.user_id = (select auth.uid()) and f.friend_id = friend_cards.user_id)
  );
drop policy if exists "friend_cards: crear la propia" on public.friend_cards;
create policy "friend_cards: crear la propia" on public.friend_cards
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "friend_cards: editar la propia" on public.friend_cards;
create policy "friend_cards: editar la propia" on public.friend_cards
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "friend_cards: borrar la propia" on public.friend_cards;
create policy "friend_cards: borrar la propia" on public.friend_cards
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Las amistades solo se leen; se crean y se borran con las funciones de abajo (en los dos sentidos a la vez).
drop policy if exists "friendships: leer las propias" on public.friendships;
create policy "friendships: leer las propias" on public.friendships
  for select to authenticated using ((select auth.uid()) = user_id);

-- La hora de la tarjeta la pone el servidor.
drop trigger if exists friend_cards_touch on public.friend_cards;
create trigger friend_cards_touch
  before insert or update on public.friend_cards
  for each row execute function public.touch_updated_at();

-- Añadir amigo por código. Hace falta tener tarjeta propia (si no, el otro no vería a quién tiene). Tope: 50.
create or replace function public.add_friend(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  other uuid;
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  if not exists (select 1 from public.friend_cards c where c.user_id = me) then
    raise exception 'Primero comparte tu semana' using errcode = 'P0001', hint = 'no_card';
  end if;
  select c.user_id into other from public.friend_cards c where c.code = upper(btrim(p_code));
  if other is null then
    raise exception 'Código no encontrado' using errcode = 'P0002', hint = 'not_found';
  end if;
  if other = me then
    raise exception 'Es tu propio código' using errcode = 'P0001', hint = 'self';
  end if;
  if (select count(*) from public.friendships f where f.user_id = me) >= 50 then
    raise exception 'Límite de amigos alcanzado' using errcode = 'P0001', hint = 'limit';
  end if;
  insert into public.friendships (user_id, friend_id) values (me, other), (other, me) on conflict do nothing;
  return other;
end $$;

create or replace function public.remove_friend(p_friend uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  delete from public.friendships f
  where (f.user_id = me and f.friend_id = p_friend) or (f.user_id = p_friend and f.friend_id = me);
end $$;

-- Dejar de jugar con amigos: borra la tarjeta y todas las amistades (en los dos sentidos).
create or replace function public.leave_friends()
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  delete from public.friendships f where f.user_id = me or f.friend_id = me;
  delete from public.friend_cards c where c.user_id = me;
end $$;

revoke execute on function public.add_friend(text) from public, anon;
revoke execute on function public.remove_friend(uuid) from public, anon;
revoke execute on function public.leave_friends() from public, anon;
grant execute on function public.add_friend(text) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.leave_friends() to authenticated;

commit;
