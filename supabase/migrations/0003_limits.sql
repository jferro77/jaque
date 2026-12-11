-- Jaque — límites de tamaño para que un cliente (o alguien con la clave pública y una cuenta) no pueda
-- llenar la base de datos del plan gratuito. Ejecutar después de 0002_push.sql
-- (SQL Editor → pegar → Run, o `npx supabase db push`).
--
-- Los registros reales pesan pocos KB (una tarjeta, una lección, un error de partida); 64 KB por fila deja
-- mucho margen. Si falla al aplicarse es que ya hay una fila mayor: revisarla antes de subir el límite.

alter table public.sync_records
  drop constraint if exists sync_records_data_size,
  add constraint sync_records_data_size check (data is null or pg_column_size(data) <= 65536);

alter table public.push_subscriptions
  drop constraint if exists push_subscriptions_sizes,
  add constraint push_subscriptions_sizes check (
    char_length(p256dh) <= 256
    and char_length(auth) <= 256
    and char_length(tz) <= 64
    and pg_column_size(prefs) <= 4096
    and pg_column_size(last_sent) <= 4096
  );

-- Como mucho 50 000 registros sincronizados por usuario. Los intentos de puzzle y los eventos de XP se acumulan
-- (uno por puzzle), así que es un tope contra abusos, no un límite de uso normal. Las actualizaciones de filas
-- que ya existen (upsert) no cuentan.
create or replace function public.limit_sync_records()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.sync_records r where r.user_id = new.user_id and r.tbl = new.tbl and r.key = new.key)
     and (select count(*) from public.sync_records r where r.user_id = new.user_id) >= 50000 then
    raise exception 'Límite de registros sincronizados alcanzado' using errcode = 'check_violation';
  end if;
  return new;
end $$;

drop trigger if exists sync_records_limit on public.sync_records;
create trigger sync_records_limit
  before insert on public.sync_records
  for each row execute function public.limit_sync_records();
