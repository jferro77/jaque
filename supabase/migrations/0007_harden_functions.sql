-- Jaque — endurecimiento de funciones (Fase 7). Ejecutar después de 0006_reminders_due.sql
-- (SQL Editor → pegar → Run). No cambia datos ni políticas.
--
-- Las funciones de trigger con «security definer» quedaban con EXECUTE para PUBLIC (por defecto en Postgres), y
-- Supabase expone las funciones de «public» por la API. Un trigger no comprueba EXECUTE al dispararse (solo al
-- crearlo), así que quitarlo no afecta a los triggers y cierra la puerta a llamarlas desde fuera (aviso
-- «security definer function executable by anon» del linter de Supabase).
-- Comprobación: select proname, proacl from pg_proc where proname in (...) → sin anon ni authenticated.

begin;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.limit_sync_records() from public, anon, authenticated;
revoke execute on function public.track_sync_usage() from public, anon, authenticated;
revoke execute on function public.limit_client_errors() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;

commit;
