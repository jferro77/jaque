import type { SupabaseClient, User } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import { clearLocalData } from '../../lib/backup'
import { db } from '../../lib/db'
import { getSupabase, supabaseConfigured, supabaseRemote } from '../../lib/supabase'
import { claimDevice, sync, syncErrorMessage } from '../../lib/sync'
import { celebrate } from '../../ui/celebrate'
import { friendlyError } from '../../lib/format'
import { openedFromAuthRedirect } from '../../lib/supabase'
import { readJson } from '../../lib/storage'
import { getLang, t } from '../../i18n'
import { adoptSyncedLang } from '../../i18n/prefs'

/** Estado de cuenta y sincronización compartido por toda la app. */
export interface SyncState {
  configured: boolean
  user: User | null
  /** Ya se sabe si hay sesión (hasta entonces, `user` null no quiere decir nada). */
  ready: boolean
  status: 'idle' | 'syncing' | 'error' | 'offline' | 'other-account'
  error?: string
  lastSync?: string
}

let state: SyncState = { configured: supabaseConfigured, user: null, ready: !supabaseConfigured, status: 'idle' }
const listeners = new Set<() => void>()

function set(p: Partial<SyncState>) {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

/** Se emite cuando la sincronización cambia datos locales (las vistas pueden recargar). */
export const SYNCED_EVENT = 'jaque:synced'

let running: Promise<void> | null = null

export function syncNow(): Promise<void> {
  if (running) return running
  running = doSync().finally(() => (running = null))
  return running
}

async function doSync() {
  const user = state.user
  const supabase = await getSupabase()
  if (!supabase || !user) return
  if (!navigator.onLine) return set({ status: 'offline' })
  if ((await claimDevice(user.id)) === 'other') return set({ status: 'other-account' })
  set({ status: 'syncing', error: undefined })
  try {
    const r = await sync(supabaseRemote(supabase, user.id))
    set({ status: 'idle', lastSync: new Date().toISOString() })
    if (r.applied > 0) {
      window.dispatchEvent(new Event(SYNCED_EVENT))
      void adoptSyncedLang()
    }
  } catch (e) {
    set({ status: 'error', error: syncErrorMessage(friendlyError(e, { fallback: t('No se pudo sincronizar. Se reintentará en un momento.') })) })
  }
}

/** Los datos locales eran de otra cuenta: se borran y se descargan los de la cuenta actual. */
export async function replaceLocalWithAccount() {
  await clearLocalData()
  set({ status: 'idle' })
  await syncNow()
  window.dispatchEvent(new Event(SYNCED_EVENT))
}

const INTERVAL_MS = 60_000
let started = false

export function startSync() {
  if (started || !supabaseConfigured) return
  started = true
  getSupabase().then((supabase) => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      set({ user: data.session?.user ?? null, ready: true })
      syncNow()
    })
    listenAuth(supabase)
  }, (e) => {
    console.error('[jaque] No se pudo cargar Supabase:', e)
    set({ ready: true, status: 'error', error: t('No se pudo cargar la sincronización. Se reintentará al recargar.') })
  })
  setInterval(() => document.visibilityState === 'visible' && syncNow(), INTERVAL_MS)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && syncNow())
  window.addEventListener('online', () => syncNow())
  window.addEventListener('offline', () => set({ status: 'offline' }))
}

function listenAuth(supabase: SupabaseClient) {
  supabase.auth.onAuthStateChange((event, session) => {
    const prev = state.user?.id
    set({ user: session?.user ?? null, ready: true })
    // Los correos de acceso salen en el idioma guardado en la cuenta. Fuera del aviso: Supabase bloquea aquí sus llamadas.
    if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session.user.user_metadata?.lang !== getLang())
      setTimeout(() => void supabase.auth.updateUser({ data: { lang: getLang() } }).catch(() => {}), 0)
    if (event === 'SIGNED_IN' && session?.user.id !== prev) {
      if (consumeLoginPending()) welcome(session!.user)
      syncNow()
    }
  })
}

/**
 * Cierra la sesión tras subir lo pendiente. Con `clearDevice`, borra además el progreso de este
 * dispositivo (ordenador compartido); si no, se queda aquí y solo esta cuenta podrá sincronizarlo.
 */
const LOGIN_KEY = 'jaque-login-pending'

/** Se llama al pedir el enlace mágico o ir a Google: al volver con sesión se muestra la bienvenida. */
export function markLoginPending(method: 'email' | 'google') {
  localStorage.setItem(LOGIN_KEY, JSON.stringify({ method, at: Date.now() }))
}

function consumeLoginPending(): boolean {
  const p = readJson<{ at: number }>(localStorage, LOGIN_KEY)
  localStorage.removeItem(LOGIN_KEY)
  // El enlace del correo puede tardar en abrirse; vale durante un día.
  return (typeof p?.at === 'number' && Date.now() - p.at < 86_400_000) || openedFromAuthRedirect
}

async function welcome(user: User) {
  const provider = user.app_metadata?.provider === 'google' ? 'Google' : t('Enlace por correo')
  const links = await db.links.count()
  celebrate({
    title: t('Sesión iniciada'),
    subtitle: t('Tu progreso ya está a salvo en la nube.'),
    icon: 'cloud',
    details: [
      { label: t('Cuenta'), value: user.email ?? '—' },
      { label: t('Método'), value: provider },
      { label: t('Sincronización'), value: t('Activada') },
    ],
    unlocks: [t('Copia de seguridad automática de tu progreso'), t('El mismo progreso en el móvil y en el ordenador'), t('Racha y XP en todos tus dispositivos')],
    action: links ? undefined : { label: t('Conectar Lichess o Chess.com'), view: { name: 'home' } },
  })
}

export async function signOut({ clearDevice = false }: { clearDevice?: boolean } = {}) {
  await syncNow()
  await (await getSupabase())?.auth.signOut()
  if (clearDevice) {
    await clearLocalData(db)
    window.dispatchEvent(new Event(SYNCED_EVENT))
  }
}

/** Borra la cuenta en el servidor (y sus datos, en cascada) y los datos de este dispositivo. */
export async function deleteAccount() {
  const supabase = await getSupabase()
  if (!supabase) return
  const { error } = await supabase.rpc('delete_account')
  if (error) throw new Error(error.message)
  await supabase.auth.signOut()
  await clearLocalData(db)
  window.dispatchEvent(new Event(SYNCED_EVENT))
}
