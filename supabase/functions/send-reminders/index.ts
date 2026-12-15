// Supabase Edge Function (Deno): envía los recordatorios Web Push de Jaque.
// Se ejecuta cada hora con Supabase Cron (ver docs/supabase.md § Notificaciones push).
// Secretos: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…). SUPABASE_URL y
// SUPABASE_SERVICE_ROLE_KEY los pone Supabase automáticamente.
// Misma lógica que src/lib/reminders.ts: solo se avisa si hace falta (sin XP hoy, puzzle del día sin hacer,
// repasos pendientes) y como mucho una vez al día por tipo.
// Una sola consulta: la RPC reminders_due (migración 0006) devuelve las suscripciones con algún aviso a esta hora
// local y los datos para decidir (antes eran hasta 3 consultas por suscripción, en serie).
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

type Kind = 'streak' | 'daily' | 'reviews'
interface Prefs {
  enabled?: boolean
  streak?: { on: boolean; hour: number }
  daily?: { on: boolean; hour: number }
  reviews?: { on: boolean; hour: number }
}
/** Fila de reminders_due(): suscripción con algún aviso pendiente a esta hora local. */
interface Due {
  endpoint: string
  p256dh: string
  auth: string
  prefs: Prefs
  last_sent: Partial<Record<Kind, string>>
  local_day: string
  local_hour: number
  due_reviews: number
  xp_today: boolean
  daily_done: boolean
}

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): void }

const env = (k: string) => {
  const v = Deno.env.get(k)
  if (!v) throw new Error(`Falta el secreto ${k}`)
  return v
}

const TEXT: Record<Kind, (n: number) => { title: string; body: string; go: string }> = {
  streak: () => ({ title: '🔥 No pierdas tu racha', body: 'Un puzzle o una lección bastan para mantenerla.', go: 'home' }),
  daily: () => ({ title: '🧩 Nuevo puzzle del día', body: '¿Lo resuelves a la primera?', go: 'daily' }),
  reviews: (n) => ({ title: '🔁 Tienes repasos pendientes', body: `${n} ${n === 1 ? 'tarjeta espera' : 'tarjetas esperan'} tu repaso.`, go: 'review' }),
}

// Comparación en tiempo constante: no revela por el tiempo de respuesta cuántos caracteres del secreto coinciden.
const sameSecret = (a: string | null, b: string) => {
  if (a === null || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < b.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

Deno.serve(async (req) => {
  // Se despliega sin verificación de JWT (--no-verify-jwt): solo el cron, que conoce CRON_SECRET, puede lanzarla.
  // Sin el secreto configurado se rechaza todo (nunca queda abierta por olvido).
  const secret = Deno.env.get('CRON_SECRET')
  if (!secret || !sameSecret(req.headers.get('x-cron-secret'), secret)) return new Response('No autorizado', { status: 401 })
  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  const now = new Date()
  const { data: subs, error } = await db.rpc('reminders_due', { p_now: now.toISOString() })
  if (error) return new Response(error.message, { status: 500 })

  let sent = 0
  for (const s of (subs ?? []) as Due[]) {
    const lastSent = { ...s.last_sent }
    for (const kind of ['daily', 'reviews', 'streak'] as Kind[]) {
      const cfg = s.prefs[kind]
      if (!cfg?.on || cfg.hour !== s.local_hour || lastSent[kind] === s.local_day) continue
      const n = s.due_reviews
      if (kind === 'reviews' && n === 0) continue
      if (kind === 'streak' && s.xp_today) continue
      if (kind === 'daily' && s.daily_done) continue
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          // La misma etiqueta que los avisos de la app (notify.ts, notify-sw.js): uno sustituye al otro, no se duplican.
          JSON.stringify({ ...TEXT[kind](n), tag: `jaque-${kind}` }),
          { TTL: 3600 },
        )
        lastSent[kind] = s.local_day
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
