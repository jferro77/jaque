import { db } from '../../lib/db'
import { newFriendCode, type FriendCard } from '../../lib/friends'
import { tally, weekStart } from '../../lib/ghost'
import { levelFor } from '../../lib/playerLevel'
import { getSupabase } from '../../lib/supabase'
import { dayKey } from '../../lib/xp'
import { getEquipped } from '../../ui/cosmetics'

/**
 * Diversión F7 · Amigos: llamadas a Supabase (tablas y RPC de `supabase/migrations/0008_friends.sql`).
 * Lo que se publica es solo la tarjeta: alias, código y las cifras de esta semana.
 */

export type FriendsError = 'no-server' | 'not-ready' | 'not-found' | 'self' | 'no-card' | 'limit' | 'network'

export class FriendsFail extends Error {
  kind: FriendsError
  constructor(kind: FriendsError) {
    super(kind)
    this.kind = kind
  }
}

interface PgError {
  code?: string
  hint?: string
  message?: string
}

function fail(e: PgError | null): never {
  // Tabla o función que no existe: falta aplicar la migración 0008 en el servidor.
  if (e?.code === '42P01' || e?.code === 'PGRST205' || e?.code === 'PGRST202' || e?.code === '42883') throw new FriendsFail('not-ready')
  if (e?.hint === 'not_found') throw new FriendsFail('not-found')
  if (e?.hint === 'self') throw new FriendsFail('self')
  if (e?.hint === 'no_card') throw new FriendsFail('no-card')
  if (e?.hint === 'limit') throw new FriendsFail('limit')
  throw new FriendsFail('network')
}

async function client() {
  const s = await getSupabase()
  if (!s) throw new FriendsFail('no-server')
  return s
}

const COLS = 'user_id,code,name,week,xp,days,lessons,puzzles,level,frame,updated_at'

/** Tu tarjeta y las de tus amigos (la política del servidor solo deja ver esas). */
export async function loadCards(myId: string): Promise<{ mine: FriendCard | null; friends: FriendCard[] }> {
  const s = await client()
  const { data, error } = await s.from('friend_cards').select(COLS)
  if (error) fail(error)
  const cards = (data ?? []) as FriendCard[]
  return { mine: cards.find((c) => c.user_id === myId) ?? null, friends: cards.filter((c) => c.user_id !== myId) }
}

/** Cifras de esta semana para la tarjeta (de los eventos de XP locales). */
export async function myWeek(now = new Date()) {
  const today = dayKey(now)
  const events = await db.xp.toArray()
  const week = weekStart(today)
  const w = tally(events, week, today)
  const total = events.reduce((n, e) => n + e.amount, 0)
  return { week, xp: w.xp, days: w.days, lessons: w.lessons, puzzles: w.puzzles, level: levelFor(total).level, frame: getEquipped('frame') }
}

/**
 * Publica (o actualiza) tu tarjeta. `name` solo al crearla o cambiar el alias. Si el código ya existe (muy raro),
 * se prueba otro.
 */
export async function publishCard(myId: string, mine: FriendCard | null, name?: string): Promise<FriendCard> {
  const s = await client()
  const stats = await myWeek()
  for (let i = 0; i < 4; i++) {
    const row = { user_id: myId, code: mine?.code ?? newFriendCode(), name: (name ?? mine?.name ?? '').trim(), ...stats }
    const { data, error } = await s.from('friend_cards').upsert(row, { onConflict: 'user_id' }).select(COLS).single()
    if (!error) return data as FriendCard
    if (error.code === '23505' && !mine) continue
    fail(error)
  }
  throw new FriendsFail('network')
}

export async function addFriend(code: string): Promise<void> {
  const s = await client()
  const { error } = await s.rpc('add_friend', { p_code: code })
  if (error) fail(error)
}

export async function removeFriend(id: string): Promise<void> {
  const s = await client()
  const { error } = await s.rpc('remove_friend', { p_friend: id })
  if (error) fail(error)
}

/** Deja de jugar con amigos: borra tu tarjeta y tus amistades. */
export async function leaveFriends(): Promise<void> {
  const s = await client()
  const { error } = await s.rpc('leave_friends')
  if (error) fail(error)
}

// ---------- Mantener la tarjeta al día ----------

/** Usuario con tarjeta publicada en este dispositivo (para refrescarla sin preguntar al servidor si la hay). */
export const FRIENDS_ON_KEY = 'jaque:friendsOn'
const REFRESH_MS = 10 * 60_000
let lastRefresh = 0

/** Actualiza las cifras de tu tarjeta (sin tocar alias ni código). */
export async function refreshCard(myId: string): Promise<void> {
  const s = await client()
  const { error } = await s.from('friend_cards').update(await myWeek()).eq('user_id', myId)
  if (error) fail(error)
  lastRefresh = Date.now()
}

/** Al ganar XP, como mucho cada 10 minutos, se suben tus cifras de la semana si juegas con amigos. */
export function startFriendsRefresh(xpEvent: string) {
  window.addEventListener(xpEvent, () => {
    const id = localStorage.getItem(FRIENDS_ON_KEY)
    if (!id || Date.now() - lastRefresh < REFRESH_MS || !navigator.onLine) return
    lastRefresh = Date.now()
    void (async () => {
      const s = await getSupabase()
      const { data } = (await s?.auth.getSession()) ?? { data: { session: null } }
      if (data.session?.user.id === id) await refreshCard(id)
    })().catch(() => {})
  })
}
