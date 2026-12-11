-- Jaque — Fase 6: suscripciones Web Push para los recordatorios (racha, puzzle del día, repasos).
-- Ejecutar después de 0001_init.sql (SQL Editor → pegar → Run, o `supabase db push`).
-- La gamificación (XP, racha, récords, logros) NO necesita tablas nuevas: viaja en `sync_records`
-- con tbl = 'xp' | 'runs' | 'achievements'.

create table if not exists public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 1024),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  -- Zona horaria IANA del dispositivo (p. ej. Europe/Madrid): las horas de aviso son locales.
  tz text not null default 'UTC',
  -- Mismo formato que ReminderSettings en src/lib/reminders.ts.
  prefs jsonb not null default '{}'::jsonb,
  -- Último día local (AAAA-MM-DD) en que se envió cada tipo: { "streak": "2026-12-11", ... }.
  last_sent jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;

create policy "push: leer las propias" on public.push_subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "push: crear las propias" on public.push_subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "push: editar las propias" on public.push_subscriptions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push: borrar las propias" on public.push_subscriptions
  for delete to authenticated using ((select auth.uid()) = user_id);

-- La función send-reminders busca si hubo XP hoy (día local guardado en cada evento).
create index if not exists sync_records_xp_day on public.sync_records (user_id, (data ->> 'day'))
  where tbl = 'xp' and not deleted;
