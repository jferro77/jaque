import { t, tk } from '../../i18n'
import { db } from '../../lib/db'
import { eloFeat, FEAT_DAYS, levelFeats, siteEloFeats } from '../../lib/friendFeats'
import { eloOf, type Feat, type FriendFeat } from '../../lib/friendFeed'
import { newFriendCode, type FriendCard } from '../../lib/friends'
import { tally, weekStart } from '../../lib/ghost'
import { claimDevice } from '../../lib/sync'
import { levelFor } from '../../lib/playerLevel'
import { getSupabase } from '../../lib/supabase'
import { dayKey } from '../../lib/xp'
import { getEquipped } from '../../ui/cosmetics'
import { loadStrength } from '../plan/level'

/**
 * Diversión F7 · Amigos: llamadas a Supabase (tablas y RPC de `0008_friends.sql` y `0009_friend_brilliants.sql`).
 * Se publica la tarjeta (alias, código y cifras de la semana) y, solo si se activa aparte, el Elo y los brillantes.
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

export function fail(e: PgError | null): never {
  // Tabla, columna o función que no existe: falta aplicar una migración (0008 o 0009) en el servidor.
  if (e?.code === '42703' || e?.code === 'PGRST204' || e?.code === '42P01' || e?.code === 'PGRST205' || e?.code === 'PGRST202' || e?.code === '42883') throw new FriendsFail('not-ready')
  if (e?.hint === 'not_found') throw new FriendsFail('not-found')
  if (e?.hint === 'self') throw new FriendsFail('self')
  if (e?.hint === 'no_card') throw new FriendsFail('no-card')
  if (e?.hint === 'limit') throw new FriendsFail('limit')
  throw new FriendsFail('network')
}

export async function client() {
  const s = await getSupabase()
  if (!s) throw new FriendsFail('no-server')
  return s
}

/** Todas las columnas: así una app nueva sigue funcionando con un servidor al que aún le falta alguna. */
const COLS = '*'

/** Tu tarjeta y las de tus amigos (la política del servidor solo deja ver esas). */
export async function loadCards(myId: string): Promise<{ mine: FriendCard | null; friends: FriendCard[] }> {
  const s = await client()
  const { data, error } = await s.from('friend_cards').select(COLS)
  if (error) fail(error)
  const cards = (data ?? []) as FriendCard[]
  const mine = cards.find((c) => c.user_id === myId) ?? null
  if (mine) localStorage.setItem(FRIENDS_ON_KEY, myId)
  else localStorage.removeItem(FRIENDS_ON_KEY)
  sharing = mine?.share_games ? (mine.share_since ?? 'si') : null
  feats = !!mine?.share_games && !!mine.share_feats
  return { mine, friends: cards.filter((c) => c.user_id !== myId) }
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

/** Entrar en Amigos, en un paso: crea la tarjeta y comparte Elo, partidas, brillantes y logros (la pantalla lo avisa). */
export async function joinFriends(myId: string, name: string): Promise<void> {
  await publishCard(myId, null, name)
  await setShareGames(myId, true)
}

/** Nombre propuesto: el de tu cuenta de ajedrez enlazada. */
export const suggestedName = async () => (await db.links.toArray())[0]?.username.slice(0, 24) ?? ''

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
/** Desde cuándo comparto Elo, brillantes y partidas (null = no). Se sabe al leer mi tarjeta. */
let sharing: string | null = null
export const sharingSince = () => sharing
/** ¿Anuncio mis subidas y logros? */
let feats = false
let lastRefresh = 0

/** Actualiza las cifras de tu tarjeta (sin tocar alias ni código). */
export async function refreshCard(myId: string): Promise<void> {
  // Dispositivo con el progreso de otra cuenta: esas cifras no son tuyas.
  if ((await claimDevice(myId)) === 'other') return
  const s = await client()
  // Sin datos en este dispositivo no se pisa el Elo que publicó otro.
  const strength = sharing ? await loadStrength() : null
  const elo = strength?.rating
  const { error } = await s
    .from('friend_cards')
    .update({ ...(await myWeek()), ...(elo ? { elo: Math.max(100, Math.min(3500, Math.round(elo))) } : {}) })
    .eq('user_id', myId)
  if (error) fail(error)
  lastRefresh = Date.now()
  // El Elo de Jaque solo se anuncia si sale de partidas reales.
  if (feats) await publishFeats(myId, strength?.fromGames ? strength.rating : null)
}

/** Sube tus niveles, logros y marcas de Elo recientes que falten. */
async function publishFeats(myId: string, elo: number | null): Promise<void> {
  const now = Date.now()
  const since = now - FEAT_DAYS * 86_400_000
  const s = await client()
  const { data, error } = await s.from('friend_feats').select('kind,value').eq('user_id', myId)
  if (error) fail(error)
  const sent = (data ?? []) as Pick<FriendFeat, 'kind' | 'value'>[]
  const mark = elo === null ? null : eloFeat(elo, sent.flatMap((f) => (f.kind === 'elo' ? [eloOf(f.value)] : [])).flatMap((m) => (m?.site === 'jaque' ? [m.elo] : [])), now)
  const [events, achievements, games, links] = await Promise.all([db.xp.toArray(), db.achievements.toArray(), db.games.toArray(), db.links.toArray()])
  const mine: Feat[] = [
    ...levelFeats(events, since),
    ...siteEloFeats(games, links, since),
    ...achievements.filter((a) => a.at >= since && !a.bulk).map((a): Feat => ({ kind: 'achievement', value: a.id, at: a.at })),
    ...(mark ? [mark] : []),
  ]
  const have = new Set(sent.map((f) => `${f.kind}:${f.value}`))
  const rows = mine.filter((f) => !have.has(`${f.kind}:${f.value}`)).map((f) => ({ user_id: myId, kind: f.kind, value: f.value, at: new Date(f.at).toISOString() }))
  if (!rows.length) return
  const r = await s.from('friend_feats').upsert(rows, { onConflict: 'user_id,kind,value', ignoreDuplicates: true })
  if (r.error) fail(r.error)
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

/** Enciende o apaga compartir el Elo, los brillantes y las partidas; al apagarlo se borran del servidor. */
export async function setShareGames(myId: string, on: boolean): Promise<void> {
  const s = await client()
  const { error } = await s.rpc('share_games', { p_on: on })
  if (error) fail(error)
  if (on) await setShareFeats().catch(() => {}) // sin 0010 en el servidor, solo las partidas
  await loadCards(myId)
  if (on) await refreshCard(myId)
}

/** Permiso para anunciar subidas y logros. Se quita con el de las partidas. */
export async function setShareFeats(): Promise<void> {
  const s = await client()
  const { error } = await s.rpc('share_feats', { p_on: true })
  if (error) fail(error)
}

const ERRORS: Record<FriendsError, string> = {
  'no-server': tk('Los amigos necesitan conexión con el servidor de Jaque.'),
  'not-ready': tk('El servidor aún no tiene preparada la parte de amigos.'),
  'not-found': tk('No hay nadie con ese código.'),
  self: tk('Ese es tu propio código.'),
  'no-card': tk('Primero elige tu nombre.'),
  limit: tk('Ya tienes 50 amigos, el máximo.'),
  network: tk('No se pudo conectar. Inténtalo de nuevo.'),
}
export const errText = (e: unknown) => t(ERRORS[e instanceof FriendsFail ? e.kind : 'network'])
