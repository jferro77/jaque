-- Jaque — Elo y jugadas brillantes entre amigos. Ejecutar después de 0008_friends.sql
-- (SQL Editor → pegar → Run). Va en una transacción: si falla, no cambia nada. Solo añade: la app anterior sigue
-- funcionando.
--
-- Quien quiere (`friend_cards.share_games`, apagado por defecto) enseña a sus amigos su Elo estimado y sus jugadas
-- brillantes (`friend_brilliants`: la posición y la jugada; ni rival, ni enlace a la partida). Los análisis viven en
-- cada dispositivo, así que el total lo lleva el servidor con un trigger.

begin;

alter table public.friend_cards
  add column if not exists share_games boolean not null default false,
  add column if not exists elo smallint check (elo between 100 and 3500),
  add column if not exists brilliants integer not null default 0 check (brilliants >= 0);

create table if not exists public.friend_brilliants (
  user_id uuid not null default auth.uid() references public.friend_cards (user_id) on delete cascade,
  -- Resumen (hash) de partida y jugada: evita repetidas sin decir de qué partida es.
  key text not null check (key ~ '^[0-9a-f]{32}$'),
  fen text not null check (char_length(fen) <= 100 and fen ~ '^[pnbrqkPNBRQK1-8/]+ [wb] '),
  uci text not null check (uci ~ '^[a-h][1-8][a-h][1-8][qrbn]?$'),
  played_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);
create index if not exists friend_brilliants_created on public.friend_brilliants (created_at);
create index if not exists friend_brilliants_played on public.friend_brilliants (user_id, played_at desc);

alter table public.friend_brilliants enable row level security;
revoke all on public.friend_brilliants from anon, authenticated;
grant select, insert, delete on public.friend_brilliants to authenticated;

drop policy if exists "friend_brilliants: leer las propias y las de amigos" on public.friend_brilliants;
create policy "friend_brilliants: leer las propias y las de amigos" on public.friend_brilliants
  for select to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.friendships f where f.user_id = (select auth.uid()) and f.friend_id = friend_brilliants.user_id)
  );
drop policy if exists "friend_brilliants: publicar las propias" on public.friend_brilliants;
create policy "friend_brilliants: publicar las propias" on public.friend_brilliants
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.friend_cards c where c.user_id = (select auth.uid()) and c.share_games)
  );
drop policy if exists "friend_brilliants: borrar las propias" on public.friend_brilliants;
create policy "friend_brilliants: borrar las propias" on public.friend_brilliants
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Las fechas las vigila el servidor y nadie guarda más de 1000.
create or replace function public.check_friend_brilliant()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.friend_brilliants b where b.user_id = new.user_id) >= 1000 then
    return null;
  end if;
  new.created_at := now();
  new.played_at := least(new.played_at, now());
  return new;
end $$;
drop trigger if exists friend_brilliants_check on public.friend_brilliants;
create trigger friend_brilliants_check
  before insert on public.friend_brilliants
  for each row execute function public.check_friend_brilliant();

create or replace function public.count_friend_brilliants()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.friend_cards set brilliants = brilliants + 1 where user_id = new.user_id;
  else
    update public.friend_cards set brilliants = greatest(0, brilliants - 1) where user_id = old.user_id;
  end if;
  return null;
end $$;
drop trigger if exists friend_brilliants_count on public.friend_brilliants;
create trigger friend_brilliants_count
  after insert or delete on public.friend_brilliants
  for each row execute function public.count_friend_brilliants();

-- Encender o apagar. Al apagar se borran del servidor el Elo y los brillantes.
create or replace function public.share_games(p_on boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  if p_on then
    update public.friend_cards set share_games = true where user_id = me;
  else
    update public.friend_cards set share_games = false, elo = null where user_id = me;
    delete from public.friend_brilliants where user_id = me;
  end if;
end $$;

revoke execute on function public.share_games(boolean) from public, anon;
grant execute on function public.share_games(boolean) to authenticated;
revoke execute on function public.check_friend_brilliant() from public, anon, authenticated;
revoke execute on function public.count_friend_brilliants() from public, anon, authenticated;

commit;
