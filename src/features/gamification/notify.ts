import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { dueCards, getSetting, setSetting } from '../../lib/db'
import { DEFAULT_REMINDERS, planReminders, type Reminder, type ReminderSettings } from '../../lib/reminders'
import { getSupabase, supabaseConfigured } from '../../lib/supabase'
import { SYNCED_EVENT } from '../account/syncStore'
import { loadGami, XP_EVENT, type GamiData, type XpAward } from './store'
import { getCoach } from '../../ui/coachPrefs'

/**
 * Recordatorios en cada plataforma:
 * - App nativa (Capacitor): `@capacitor/local-notifications` programa los avisos de 7 días (funciona con la app cerrada).
 * - PWA: temporizadores mientras la app está abierta, sincronización periódica del service worker
 *   (Chrome/Edge con la PWA instalada; lee el plan guardado en IndexedDB, ver `public/notify-sw.js`) y,
 *   si hay cuenta y clave VAPID, Web Push desde Supabase (llega con todo cerrado).
 */

const SETTINGS_KEY = 'reminders'

export async function getReminderSettings(): Promise<ReminderSettings> {
  const s = await getSetting<Partial<ReminderSettings>>(SETTINGS_KEY, {})
  return { ...DEFAULT_REMINDERS, ...s }
}

export async function setReminderSettings(s: ReminderSettings) {
  await setSetting(SETTINGS_KEY, s)
  await refreshReminders()
}

// ---------------------------------------------------------------------------
// Capacitor: notificaciones locales en la app nativa
// ---------------------------------------------------------------------------
type LocalNotificationsPlugin = typeof LocalNotifications

function capacitorNotifications(): LocalNotificationsPlugin | null {
  return Capacitor.isNativePlatform() ? LocalNotifications : null
}

export type NotifyPlatform = 'native' | 'web' | 'none'

export function notifyPlatform(): NotifyPlatform {
  if (capacitorNotifications()) return 'native'
  return typeof Notification !== 'undefined' ? 'web' : 'none'
}

export function permissionState(): NotificationPermission | 'unknown' {
  if (notifyPlatform() === 'web') return Notification.permission
  return 'unknown'
}

/** Pide permiso para notificar. Devuelve si se concedió. */
export async function requestPermission(): Promise<boolean> {
  const cap = capacitorNotifications()
  if (cap) return (await cap.requestPermissions()).display === 'granted'
  if (typeof Notification === 'undefined') return false
  return (await Notification.requestPermission()) === 'granted'
}

// ---------------------------------------------------------------------------
// Plan y reparto por plataforma
// ---------------------------------------------------------------------------
export async function currentPlan(now = new Date(), gami?: GamiData): Promise<{ settings: ReminderSettings; plan: Reminder[] }> {
  const [settings, g, dp, dop, dm, dl] = await Promise.all([
    getReminderSettings(),
    gami ?? loadGami(now),
    dueCards('puzzle', now),
    dueCards('opening', now),
    dueCards('mistake', now),
    dueCards('lesson', now),
  ])
  const plan = planReminders(now, settings, {
    activeToday: g.streak.activeToday,
    dailyDoneToday: g.dailyDone,
    streak: g.streak.current,
    freezes: g.streak.freezes,
    due: dp.length + dop.length + dm.length + dl.length,
    coach: getCoach(),
  })
  return { settings, plan }
}

let timers: number[] = []
let refreshing: Promise<void> | null = null
let queued = false

/**
 * Recalcula y reprograma los recordatorios (al abrir, al ganar XP, al cambiar ajustes…).
 * `gami`: el estado que acaba de calcular un premio, para no leerlo otra vez.
 */
export function refreshReminders(gami?: GamiData): Promise<void> {
  if (refreshing) {
    queued = true
    return refreshing
  }
  refreshing = doRefresh(gami)
    .catch((e) => console.warn('Recordatorios:', e))
    .finally(() => {
      refreshing = null
      if (queued) {
        queued = false
        refreshReminders()
      }
    })
  return refreshing
}

async function doRefresh(gami?: GamiData) {
  const { settings, plan } = await currentPlan(new Date(), gami)
  const cap = capacitorNotifications()
  if (cap) {
    const pending = await cap.getPending()
    if (pending.notifications.length) await cap.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
    if (plan.length)
      await cap.schedule({
        // Alarma inexacta que suena aunque el móvil esté en reposo: sin permiso de alarmas exactas (ver docs/android.md).
        notifications: plan.map((r) => ({
          id: r.id,
          title: r.title,
          body: r.body,
          schedule: { at: new Date(r.at), allowWhileIdle: true },
          isExactNotification: false,
          extra: { go: r.go },
        })),
      })
    return
  }
  if (typeof Notification === 'undefined') return
  timers.forEach(clearTimeout)
  timers = []
  await saveSwPlan(plan)
  if (Notification.permission !== 'granted') return
  // Con Web Push activo los avisos llegan del servidor: sin temporizadores ni sincronización periódica,
  // que repetirían el mismo aviso.
  const pushing = await syncPushSubscription(settings).catch((e) => {
    console.warn('Web Push:', e)
    return false
  })
  await registerPeriodicSync(settings.enabled && !pushing)
  if (pushing) return
  // Temporizadores para lo de hoy mientras la app siga abierta (se vuelve a comprobar antes de avisar).
  for (const r of plan) {
    const ms = r.at - Date.now()
    if (ms > 0 && ms < 24 * 3600_000) timers.push(window.setTimeout(() => fireIfStillNeeded(r), ms))
  }
}

async function fireIfStillNeeded(r: Reminder) {
  const { plan } = await currentPlan(new Date(r.at - 1000))
  if (!plan.some((x) => x.id === r.id)) return
  await showNotification(r.title, r.body, r.go, `jaque-${r.kind}`)
  await markShown(r.id)
}

export async function showNotification(title: string, body: string, go = 'home', tag?: string) {
  // En la app nativa no hay service worker ni `Notification`: aviso local inmediato.
  const cap = capacitorNotifications()
  if (cap) {
    await cap.schedule({ notifications: [{ id: 1, title, body, extra: { go } }] })
    return
  }
  const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
  const opts: NotificationOptions = { body, icon: `${import.meta.env.BASE_URL}pwa-192.png`, tag, data: { go } }
  if (reg) return reg.showNotification(title, opts)
  const n = new Notification(title, opts)
  n.onclick = () => {
    window.focus()
    window.dispatchEvent(new CustomEvent(GO_EVENT, { detail: go }))
  }
}

/** Navegación pedida al tocar una notificación con la app abierta. */
export const GO_EVENT = 'jaque:go'

// ---------------------------------------------------------------------------
// Plan para el service worker (IndexedDB propia, sin Dexie, la lee notify-sw.js)
// ---------------------------------------------------------------------------
function swDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('jaque-notify', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('kv')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function kv<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await swDb()
  return new Promise((res, rej) => {
    const req = fn(d.transaction('kv', mode).objectStore('kv'))
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  })
}

async function saveSwPlan(plan: Reminder[]) {
  await kv('readwrite', (s) => s.put(plan, 'plan'))
}

async function markShown(id: number) {
  const shown = ((await kv('readonly', (s) => s.get('shown'))) as number[] | undefined) ?? []
  await kv('readwrite', (s) => s.put([...shown.slice(-50), id], 'shown'))
}

async function registerPeriodicSync(enabled: boolean) {
  if (!('serviceWorker' in navigator)) return
  const reg = await navigator.serviceWorker.getRegistration()
  const ps = (reg as unknown as { periodicSync?: { register(tag: string, o: { minInterval: number }): Promise<void>; unregister(tag: string): Promise<void> } })?.periodicSync
  if (!ps) return
  try {
    if (enabled) await ps.register('jaque-reminders', { minInterval: 60 * 60_000 })
    else await ps.unregister('jaque-reminders')
  } catch {
    // Sin permiso (PWA no instalada): se queda con temporizadores y Web Push.
  }
}

// ---------------------------------------------------------------------------
// Web Push (Supabase): requiere VITE_VAPID_PUBLIC_KEY y la migración 0002
// ---------------------------------------------------------------------------
const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

export const pushAvailable = () => !!(supabaseConfigured && VAPID && 'serviceWorker' in navigator && 'PushManager' in window)

function b64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'))
  const out = new Uint8Array(new ArrayBuffer(s.length))
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

/** Da de alta (o de baja) la suscripción Web Push. Devuelve si queda activa (el servidor mandará los avisos). */
async function syncPushSubscription(settings: ReminderSettings): Promise<boolean> {
  const supabase = pushAvailable() ? await getSupabase() : null
  if (!supabase) return false
  const { data } = await supabase.auth.getSession()
  if (!data.session) return false
  const reg = await navigator.serviceWorker.getRegistration()
  if (!reg) return false
  let sub = await reg.pushManager.getSubscription()
  if (!settings.enabled) {
    if (sub) {
      await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
      await sub.unsubscribe()
    }
    return false
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID!) })
  const j = sub.toJSON()
  const { error } = await supabase.from('push_subscriptions').upsert({
    endpoint: sub.endpoint,
    p256dh: j.keys?.p256dh,
    auth: j.keys?.auth,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    prefs: settings,
    updated_at: new Date().toISOString(),
  })
  if (error) {
    console.warn('Web Push:', error.message)
    return false
  }
  return true
}

/**
 * Al cerrar sesión: borra la suscripción Web Push de esta cuenta en el servidor (hace falta la sesión,
 * así que va antes del signOut) y la anula en el navegador. Si no, el dispositivo seguiría recibiendo
 * los avisos de la cuenta y otra cuenta no podría registrar el mismo endpoint (es de la anterior).
 */
export async function removePushSubscription() {
  if (!supabaseConfigured || !('serviceWorker' in navigator)) return
  try {
    const supabase = await getSupabase()
    if (!supabase) return
    const reg = await navigator.serviceWorker.getRegistration()
    const sub = await reg?.pushManager?.getSubscription()
    if (!sub) return
    const { data } = await supabase.auth.getSession()
    if (data.session) await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint)
    await sub.unsubscribe()
  } catch (e) {
    console.warn('Web Push:', e)
  }
}

/** Arranque: reprograma, escucha cambios y toques en notificaciones nativas. */
let started = false
export function startReminders() {
  if (started) return
  started = true
  refreshReminders()
  window.addEventListener(XP_EVENT, (e) => refreshReminders((e as CustomEvent<XpAward | undefined>).detail?.data))
  window.addEventListener(SYNCED_EVENT, () => refreshReminders())
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && refreshReminders())
  capacitorNotifications()?.addListener('localNotificationActionPerformed', (a) => {
    window.dispatchEvent(new CustomEvent(GO_EVENT, { detail: a.notification.extra?.go ?? 'home' }))
  })
  // Mensajes del service worker (toque en una notificación con la app ya abierta).
  navigator.serviceWorker?.addEventListener('message', (e) => {
    if (e.data?.type === 'jaque-go') window.dispatchEvent(new CustomEvent(GO_EVENT, { detail: e.data.go }))
  })
}
