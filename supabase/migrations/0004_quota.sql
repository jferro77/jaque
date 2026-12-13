-- Jaque — cuota por usuario en sync_records (auditoría M-05). Ejecutar después de 0003_limits.sql
-- (SQL Editor → pegar → Run). Pasos y comprobaciones en docs/supabase.md § 7.
--
-- Con la clave pública y el registro abierto, cualquiera puede crear una cuenta y subir filas. Esto limita:
--   a) los nombres de tabla a los que usa la app (SYNC_SPECS en src/lib/sync.ts);
--   b-c) cada usuario a 50 000 filas y 20 MB de `data`, con un contador (sync_usage) que mantiene un trigger,
--        sin count(*) en cada inserción;
--   d) sustituye el trigger limit_sync_records de 0003 (que contaba con count(*)).
-- Todo va en una transacción: si algo falla, no se aplica nada.

begin;

-- ---------------------------------------------------------------------------
-- a) Solo las tablas que sincroniza la app. Si se añade una a SYNC_SPECS, hay que añadirla aquí.
--    Si falla al aplicarse es que hay filas con otro tbl: revisarlas (select distinct tbl from sync_records).
-- ---------------------------------------------------------------------------
alter table public.sync_records
  drop constraint if exists sync_records_tbl_known,
  add constraint sync_records_tbl_known check (
    tbl in ('profile', 'cards', 'repertoire', 'lessons', 'puzzleAttempts', 'links', 'settings', 'mistakes', 'xp', 'runs', 'achievements')
  );

-- ---------------------------------------------------------------------------
-- b) Uso por usuario: filas y bytes de `data` (pg_column_size, 0 si es null).
-- ---------------------------------------------------------------------------
create table if not exists public.sync_usage (
  user_id uuid primary key references auth.users (id) on delete cascade,
  rows int not null default 0,
  bytes bigint not null default 0
);

alter table public.sync_usage enable row level security;

drop policy if exists "sync_usage: leer la propia" on public.sync_usage;
create policy "sync_usage: leer la propia" on public.sync_usage
  for select to authenticated using ((select auth.uid()) = user_id);
-- Sin políticas de escritura: solo la cambian los triggers (security definer).
revoke insert, update, delete on public.sync_usage from anon, authenticated;

create or replace function public.track_sync_usage()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    update public.sync_usage
       set rows = rows - 1, bytes = bytes - coalesce(pg_column_size(old.data), 0)
     where user_id = old.user_id;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    insert into public.sync_usage as u (user_id, rows, bytes)
    values (new.user_id, 1, coalesce(pg_column_size(new.data), 0))
    on conflict (user_id) do update
      set rows = u.rows + 1, bytes = u.bytes + excluded.bytes;
  end if;
  return null;
end $$;

drop trigger if exists sync_records_usage on public.sync_records;
create trigger sync_records_usage
  after insert or update or delete on public.sync_records
  for each row execute function public.track_sync_usage();

-- ---------------------------------------------------------------------------
-- c) Rechaza la escritura si deja al usuario por encima de 50 000 filas o 20 MB.
--    Una actualización suma solo la diferencia de tamaño; las que no crecen siempre pasan
--    (así se puede borrar o encoger aunque se esté por encima del tope).
--    El cliente reconoce el mensaje por el prefijo «Cuota de sincronización superada».
-- ---------------------------------------------------------------------------
create or replace function public.limit_sync_records()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  cur_rows int := 0;
  cur_bytes bigint := 0;
  add_rows int := 0;
  add_bytes bigint := coalesce(pg_column_size(new.data), 0);
  prev_bytes bigint;
begin
  if tg_op = 'INSERT' then
    -- La app sube con upsert: el trigger de insert salta antes de detectar el conflicto. Si la fila ya
    -- existe (búsqueda por clave primaria), cuenta como actualización.
    select coalesce(pg_column_size(r.data), 0) into prev_bytes
      from public.sync_records r
     where r.user_id = new.user_id and r.tbl = new.tbl and r.key = new.key;
    if found then
      add_bytes := add_bytes - prev_bytes;
    else
      add_rows := 1;
    end if;
  else
    add_bytes := add_bytes - coalesce(pg_column_size(old.data), 0);
  end if;
  if add_rows <= 0 and add_bytes <= 0 then
    return new;
  end if;
  select u.rows, u.bytes into cur_rows, cur_bytes from public.sync_usage u where u.user_id = new.user_id;
  if coalesce(cur_rows, 0) + add_rows > 50000 then
    raise exception 'Cuota de sincronización superada: máximo 50 000 registros por cuenta'
      using errcode = 'check_violation';
  end if;
  if coalesce(cur_bytes, 0) + add_bytes > 20 * 1024 * 1024 then
    raise exception 'Cuota de sincronización superada: máximo 20 MB por cuenta'
      using errcode = 'check_violation';
  end if;
  return new;
end $$;

-- d) Sustituye el trigger de 0003 (solo insert, con count(*)) por uno de insert y update.
drop trigger if exists sync_records_limit on public.sync_records;
create trigger sync_records_limit
  before insert or update on public.sync_records
  for each row execute function public.limit_sync_records();

-- Rellena el uso de los usuarios que ya tienen filas (una sola vez, aquí sí con count(*)).
insert into public.sync_usage (user_id, rows, bytes)
select user_id, count(*), coalesce(sum(pg_column_size(data)), 0)
  from public.sync_records
 group by user_id
on conflict (user_id) do update set rows = excluded.rows, bytes = excluded.bytes;

commit;
