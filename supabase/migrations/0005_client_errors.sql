-- Jaque — registro de errores de la app (auditoría E-03). Ejecutar después de 0004_quota.sql
-- (SQL Editor → pegar → Run). Pasos y comprobaciones en docs/supabase.md § 8.
--
-- La app (src/lib/errorReport.ts) envía como mucho 5 informes por sesión: mensaje, pila, pantalla y versión,
-- sin correo, sin user_id y sin IP. Los clientes solo pueden insertar (con límites de tamaño); no pueden leer,
-- cambiar ni borrar. Las filas se borran solas a los 30 días (pg_cron).
-- Todo va en una transacción: si algo falla, no se aplica nada.

begin;

create table if not exists public.client_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('render', 'error', 'rejection')),
  message text not null check (char_length(message) between 1 and 500),
  stack text check (char_length(stack) <= 4000),
  view text not null check (char_length(view) <= 40),
  version text not null check (char_length(version) <= 40)
);

create index if not exists client_errors_created_at on public.client_errors (created_at);

alter table public.client_errors enable row level security;

drop policy if exists "client_errors: insertar" on public.client_errors;
create policy "client_errors: insertar" on public.client_errors
  for insert to anon, authenticated with check (true);
-- Sin políticas de lectura, edición ni borrado: solo lo ve el panel de Supabase (service_role).
revoke all on public.client_errors from anon, authenticated;
grant insert (kind, message, stack, view, version) on public.client_errors to anon, authenticated;

-- Freno ante una avalancha (un bucle de errores en muchos dispositivos o alguien llenando la tabla):
-- por encima de 300 filas en el último minuto, las nuevas se descartan sin error.
create or replace function public.limit_client_errors()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.client_errors where created_at > now() - interval '1 minute') >= 300 then
    return null;
  end if;
  return new;
end $$;

drop trigger if exists client_errors_limit on public.client_errors;
create trigger client_errors_limit
  before insert on public.client_errors
  for each row execute function public.limit_client_errors();

-- Borrado automático a los 30 días, cada noche a las 03:17 (UTC).
create extension if not exists pg_cron;
select cron.schedule(
  'jaque-client-errors-30d',
  '17 3 * * *',
  $$delete from public.client_errors where created_at < now() - interval '30 days'$$
);

commit;
