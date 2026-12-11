import type { User } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import { clearLocalData } from '../../lib/backup'
import { db } from '../../lib/db'
import { supabase, supabaseRemote } from '../../lib/supabase'
import { claimDevice, sync } from '../../lib/sync'

/** Estado de cuenta y sincronización compartido por toda la app. */
export interface SyncState {
  configured: boolean
  user: User | null
  status: 'idle' | 'syncing' | 'error' | 'offline' | 'other-account'
  error?: string
  lastSync?: string
}

let state: SyncState = { configured: !!supabase, user: null, status: 'idle' }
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
  if (!supabase || !user) return
  if (!navigator.onLine) return set({ status: 'offline' })
  if ((await claimDevice(user.id)) === 'other') return set({ status: 'other-account' })
  set({ status: 'syncing', error: undefined })
  try {
    const r = await sync(supabaseRemote(supabase, user.id))
    set({ status: 'idle', lastSync: new Date().toISOString() })
    if (r.applied > 0) window.dispatchEvent(new Event(SYNCED_EVENT))
  } catch (e) {
    set({ status: 'error', error: e instanceof Error ? e.message : String(e) })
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
  if (started || !supabase) return
  started = true
  supabase.auth.getSession().then(({ data }) => {
    set({ user: data.session?.user ?? null })
    syncNow()
  })
  supabase.auth.onAuthStateChange((event, session) => {
    const prev = state.user?.id
    set({ user: session?.user ?? null })
    if (event === 'SIGNED_IN' && session?.user.id !== prev) syncNow()
  })
  setInterval(() => document.visibilityState === 'visible' && syncNow(), INTERVAL_MS)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && syncNow())
  window.addEventListener('online', () => syncNow())
  window.addEventListener('offline', () => set({ status: 'offline' }))
}

/**
 * Cierra la sesión tras subir lo pendiente. Con `clearDevice`, borra además el progreso de este
 * dispositivo (ordenador compartido); si no, se queda aquí y solo esta cuenta podrá sincronizarlo.
 */
export async function signOut({ clearDevice = false }: { clearDevice?: boolean } = {}) {
  await syncNow()
  await supabase?.auth.signOut()
  if (clearDevice) {
    await clearLocalData(db)
    window.dispatchEvent(new Event(SYNCED_EVENT))
  }
}

/** Borra la cuenta en el servidor (y sus datos, en cascada) y los datos de este dispositivo. */
export async function deleteAccount() {
  if (!supabase) return
  const { error } = await supabase.rpc('delete_account')
  if (error) throw new Error(error.message)
  await supabase.auth.signOut()
  await clearLocalData(db)
  window.dispatchEvent(new Event(SYNCED_EVENT))
}
