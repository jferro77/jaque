-- Jaque — recordatorios en una sola consulta (auditoría E-05). Ejecutar después de 0002_push.sql
-- (SQL Editor → pegar → Run) y desplegar después la función send-reminders (docs/supabase.md § 6).
--
-- Antes, send-reminders hacía hasta 3 consultas por suscripción, una detrás de otra. reminders_due() devuelve
-- de una vez las suscripciones que tienen algún aviso a esta hora local (activado, a su hora y sin enviar hoy),
-- con lo que hace falta para decidir: repasos vencidos, si hubo XP hoy y si hizo el puzzle del día.
-- security definer y solo para service_role: lee sync_records de todos los usuarios.

begin;

create or replace function public.reminders_due(p_now timestamptz default now())
returns table (
  endpoint text,
  p256dh text,
  auth text,
  prefs jsonb,
  last_sent jsonb,
  local_day text,
  local_hour int,
  due_reviews int,
  xp_today boolean,
  daily_done boolean
)
language sql stable security definer set search_path = '' as $$
  with subs as (
    -- Zona horaria del dispositivo; si no la conoce Postgres, UTC (como hacía la función).
    select s.*, coalesce(z.name, 'UTC') as zone
      from public.push_subscriptions s
      left join pg_catalog.pg_timezone_names z on z.name = s.tz
     where s.prefs -> 'enabled' = 'true'::jsonb
  ),
  local as (
    select subs.*,
           to_char(p_now at time zone subs.zone, 'YYYY-MM-DD') as day,
           extract(hour from p_now at time zone subs.zone)::int as hour
      from subs
  ),
  due as (
    select l.*
      from local l
     where exists (
       select 1
         from unnest(array['streak', 'daily', 'reviews']) as k
        where l.prefs -> k -> 'on' = 'true'::jsonb
          and jsonb_typeof(l.prefs -> k -> 'hour') = 'number'
          and (l.prefs -> k ->> 'hour')::numeric = l.hour
          and coalesce(l.last_sent ->> k, '') <> l.day
     )
  )
  select d.endpoint, d.p256dh, d.auth, d.prefs, coalesce(d.last_sent, '{}'::jsonb), d.day, d.hour,
         (select count(*)::int
            from public.sync_records r
           where r.user_id = d.user_id and r.tbl = 'cards' and not r.deleted
             and jsonb_typeof(r.data -> 'due') = 'number'
             and (r.data ->> 'due')::double precision <= extract(epoch from p_now) * 1000),
         exists (select 1 from public.sync_records r
                  where r.user_id = d.user_id and r.tbl = 'xp' and not r.deleted and r.data ->> 'day' = d.day),
         exists (select 1 from public.sync_records r
                  where r.user_id = d.user_id and r.tbl = 'xp' and not r.deleted and r.data ->> 'day' = d.day
                    and r.data ->> 'source' = 'daily')
    from due d
$$;

revoke execute on function public.reminders_due(timestamptz) from public, anon, authenticated;
grant execute on function public.reminders_due(timestamptz) to service_role;

commit;
