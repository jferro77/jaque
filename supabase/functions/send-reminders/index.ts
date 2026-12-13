// Supabase Edge Function (Deno): envía los recordatorios Web Push de Jaque.
// Se ejecuta cada hora con Supabase Cron (ver docs/supabase.md § Notificaciones push).
// Secretos: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…). SUPABASE_URL y
// SUPABASE_SERVICE_ROLE_KEY los pone Supabase automáticamente.
// Misma lógica que src/lib/reminders.ts: solo se avisa si hace falta (sin XP hoy, puzzle del día sin hacer,
// repasos pendientes) y como mucho una vez al día por tipo.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

type Kind = 'streak' | 'daily' | 'reviews'
interface Prefs {
  enabled?: boolean
  streak?: { on: boolean; hour: number }
  daily?: { on: boolean; hour: number }
  reviews?: { on: boolean; hour: number }
}
interface Sub {
  endpoint: string
  user_id: string
  p256dh: string
  auth: string
  tz: string
  prefs: Prefs
  last_sent: Partial<Record<Kind, string>>
}

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): void }

const env = (k: string) => {
  const v = Deno.env.get(k)
  if (!v) throw new Error(`Falta el secreto ${k}`)
  return v
}

function localNow(tz: string, now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) }
}

const TEXT: Record<Kind, (n: number) => { title: string; body: string; go: string }> = {
  streak: () => ({ title: '🔥 No pierdas tu racha', body: 'Un puzzle o una lección bastan para mantenerla.', go: 'home' }),
  daily: () => ({ title: '🧩 Nuevo puzzle del día', body: '¿Lo resuelves a la primera?', go: 'daily' }),
  reviews: (n) => ({ title: '🔁 Tienes repasos pendientes', body: `${n} ${n === 1 ? 'tarjeta espera' : 'tarjetas esperan'} tu repaso.`, go: 'review' }),
}

Deno.serve(async (req) => {
  // Se despliega sin verificación de JWT (--no-verify-jwt): solo el cron, que conoce CRON_SECRET, puede lanzarla.
  // Sin el secreto configurado se rechaza todo (nunca queda abierta por olvido).
  const secret = Deno.env.get('CRON_SECRET')
  if (!secret || req.headers.get('x-cron-secret') !== secret) return new Response('No autorizado', { status: 401 })
  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  const now = new Date()
  const { data: subs, error } = await db.from('push_subscriptions').select('*')
  if (error) return new Response(error.message, { status: 500 })

  let sent = 0
  for (const s of (subs ?? []) as Sub[]) {
    if (!s.prefs?.enabled) continue
    let local: { day: string; hour: number }
    try {
      local = localNow(s.tz, now)
    } catch {
      local = localNow('UTC', now)
    }
    const lastSent = { ...s.last_sent }
    for (const kind of ['daily', 'reviews', 'streak'] as Kind[]) {
      const cfg = s.prefs[kind]
      if (!cfg?.on || cfg.hour !== local.hour || lastSent[kind] === local.day) continue
      let n = 0
      if (kind === 'reviews') {
        const { count } = await db
          .from('sync_records')
          .select('key', { count: 'exact', head: true })
          .eq('user_id', s.user_id)
          .eq('tbl', 'cards')
          .eq('deleted', false)
          .lte('data->due', now.getTime())
        n = count ?? 0
        if (n === 0) continue
      } else {
        let q = db
          .from('sync_records')
          .select('key', { count: 'exact', head: true })
          .eq('user_id', s.user_id)
          .eq('tbl', 'xp')
          .eq('deleted', false)
          .eq('data->>day', local.day)
        if (kind === 'daily') q = q.eq('data->>source', 'daily')
        const { count } = await q
        if ((count ?? 0) > 0) continue
      }
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          // La misma etiqueta que los avisos de la app (notify.ts, notify-sw.js): uno sustituye al otro, no se duplican.
          JSON.stringify({ ...TEXT[kind](n), tag: `jaque-${kind}` }),
          { TTL: 3600 },
        )
        lastSent[kind] = local.day
        sent++
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode
        // Suscripción caducada o revocada: se borra.
        if (code === 404 || code === 410) {
          await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint)
          break
        }
      }
    }
    if (JSON.stringify(lastSent) !== JSON.stringify(s.last_sent)) {
      await db.from('push_subscriptions').update({ last_sent: lastSent, updated_at: now.toISOString() }).eq('endpoint', s.endpoint)
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'content-type': 'application/json' } })
})
