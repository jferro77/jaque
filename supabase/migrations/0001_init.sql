-- Jaque — esquema inicial (Fase 3)
-- Ejecutar en Supabase: SQL Editor → pegar y "Run" (o `supabase db push` con la CLI).

-- ---------------------------------------------------------------------------
-- Perfil público mínimo (uno por usuario de auth)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: leer el propio" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: editar el propio" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Registros sincronizados (offline-first). Una fila por registro local:
--   tbl = profile | cards | repertoire | lessons | puzzleAttempts | links | settings
--   (settings guarda ajustes y la racha como clave-valor)
-- ---------------------------------------------------------------------------
create table if not exists public.sync_records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  tbl text not null check (char_length(tbl) <= 32),
  key text not null check (char_length(key) <= 256),
  data jsonb,
  client_ts bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, tbl, key)
);

create index if not exists sync_records_user_updated on public.sync_records (user_id, updated_at);

alter table public.sync_records enable row level security;

create policy "sync: leer los propios" on public.sync_records
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "sync: crear los propios" on public.sync_records
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sync: editar los propios" on public.sync_records
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "sync: borrar los propios" on public.sync_records
  for delete to authenticated using ((select auth.uid()) = user_id);

-- La hora la pone siempre el servidor: es el cursor de bajada de los clientes.
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;

drop trigger if exists sync_records_touch on public.sync_records;
create trigger sync_records_touch
  before insert or update on public.sync_records
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Borrar la propia cuenta (RGPD). Los datos se borran en cascada.
-- ---------------------------------------------------------------------------
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
