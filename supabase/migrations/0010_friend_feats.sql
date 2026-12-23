-- Jaque — logros en el tablón de amigos.
--
-- Quien quiere (`friend_cards.share_feats`, apagado por defecto y aparte de `share_games`: es un permiso nuevo) anuncia a
-- sus amigos cuándo sube de Elo o de nivel y los logros que consigue. Al dejar de compartir partidas también se borran.
-- Solo añade: repetible y compatible con la app anterior.

begin;

alter table public.friend_cards add column if not exists share_feats boolean not null default false;

create table if not exists public.friend_feats (
  user_id uuid not null default auth.uid() references public.friend_cards (user_id) on delete cascade,
  kind text not null check (kind in ('elo', 'level', 'achievement')),
  -- Elo («lichess:blitz:1400», «jaque:1250»), nivel alcanzado o id del logro.
  value text not null check (value ~ '^[A-Za-z0-9:_-]+$' and char_length(value) <= 60),
  at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, value)
);
create index if not exists friend_feats_at on public.friend_feats (user_id, at desc);
create index if not exists friend_feats_created on public.friend_feats (created_at desc);

alter table public.friend_feats enable row level security;
revoke all on public.friend_feats from anon, authenticated;
grant select, insert, delete on public.friend_feats to authenticated;

drop policy if exists "friend_feats: leer los propios y los de amigos" on public.friend_feats;
create policy "friend_feats: leer los propios y los de amigos" on public.friend_feats
  for select to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.friendships f where f.user_id = (select auth.uid()) and f.friend_id = friend_feats.user_id)
  );
drop policy if exists "friend_feats: publicar los propios" on public.friend_feats;
create policy "friend_feats: publicar los propios" on public.friend_feats
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.friend_cards c where c.user_id = (select auth.uid()) and c.share_games and c.share_feats)
  );
drop policy if exists "friend_feats: borrar los propios" on public.friend_feats;
create policy "friend_feats: borrar los propios" on public.friend_feats
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Las fechas las pone o las limita el servidor.
create or replace function public.check_friend_feat()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.created_at := now();
  new.at := least(new.at, now());
  return new;
end $$;
drop trigger if exists friend_feats_check on public.friend_feats;
create trigger friend_feats_check
  before insert on public.friend_feats
  for each row execute function public.check_friend_feat();

-- Solo se guardan los 200 más recientes de cada uno.
create or replace function public.trim_friend_feats()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.friend_feats g
  where g.user_id = new.user_id
    and (g.kind, g.value) in (
      select o.kind, o.value from public.friend_feats o where o.user_id = new.user_id order by o.at desc, o.kind, o.value offset 200
    );
  return null;
end $$;
drop trigger if exists friend_feats_trim on public.friend_feats;
create trigger friend_feats_trim
  after insert on public.friend_feats
  for each row execute function public.trim_friend_feats();

-- Encender o apagar los logros (hay que estar compartiendo partidas).
create or replace function public.share_feats(p_on boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  if p_on then
    update public.friend_cards set share_feats = true where user_id = me and share_games;
  else
    update public.friend_cards set share_feats = false where user_id = me;
    delete from public.friend_feats where user_id = me;
  end if;
end $$;

-- Como en 0009, y al apagar se borran también los logros.
create or replace function public.share_games(p_on boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not authenticated';
  end if;
  if p_on then
    update public.friend_cards set share_games = true, share_since = now() where user_id = me and not share_games;
  else
    update public.friend_cards set share_games = false, share_feats = false, share_since = null, elo = null where user_id = me;
    delete from public.friend_brilliants where user_id = me;
    delete from public.friend_games where user_id = me;
    delete from public.friend_feats where user_id = me;
  end if;
end $$;

revoke execute on function public.share_games(boolean) from public, anon;
grant execute on function public.share_games(boolean) to authenticated;
revoke execute on function public.share_feats(boolean) from public, anon;
grant execute on function public.share_feats(boolean) to authenticated;
revoke execute on function public.check_friend_feat() from public, anon, authenticated;
revoke execute on function public.trim_friend_feats() from public, anon, authenticated;

commit;
