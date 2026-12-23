import { db } from '../../lib/db'
import { featsOf, feedOf, newsOf, type BrilliantItem, type FeedItem, type FriendBrilliant, type FriendFeat, type FriendNews } from '../../lib/friendFeed'
import { fromFriendGame, toFriendGame, type FriendGame, type FriendGameRow } from '../../lib/friendGames'
import type { FriendCard } from '../../lib/friends'
import { loadGameDigest } from '../../lib/gameDigest'
import { readJson } from '../../lib/storage'
import { claimDevice } from '../../lib/sync'
import type { ImportedGame } from '../../lib/types'
import { client, fail, FRIENDS_ON_KEY, loadCards, refreshCard, sharingSince } from './friendsStore'

/** Tablón y partidas de amigos: publicar lo tuyo, leer lo de todos y avisar de los brillantes nuevos. */

const BRILLIANT_COLS = 'user_id,key,fen,uci,game,ply,played_at,created_at'
const FEAT_COLS = 'user_id,kind,value,at,created_at'
const GAME_COLS = 'user_id,key,source,played_at,speed,white,black,white_rating,black_rating,user_color,result,opening,classes,white_accuracy,black_accuracy'
const MAX_BRILLIANTS = 500
/** El servidor guarda las 300 más recientes de cada uno. */
const MAX_GAMES = 300
/** Los análisis pesan (~50 KB): se leen y se suben de pocos en pocos. */
const BATCH = 25

/** Clave de una partida o jugada: la misma en todos tus dispositivos. */
async function hashKey(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(hash).slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const gameKey = (myId: string, gameId: string) => hashKey(`${myId}:${gameId}`)

/** Partidas ya subidas desde este dispositivo («id:1» = con análisis). Si se deja de compartir y se vuelve, se empieza de cero. */
const SENT_KEY = 'jaque:friendsSent'
interface Sent {
  who: string
  ids: string[]
}

async function publishGames(myId: string, since: string): Promise<void> {
  const latest = await db.games.orderBy('playedAt').reverse().filter((g) => !g.practice).limit(MAX_GAMES).toArray()
  if (!latest.length) return
  const reviewed = new Set((await db.reviews.where('gameId').anyOf(latest.map((g) => g.id)).primaryKeys()) as string[])
  const who = `${myId}:${since}`
  const saved = readJson<Sent>(localStorage, SENT_KEY)
  const sent = new Set(saved?.who === who ? saved.ids : [])
  const mark = (g: ImportedGame) => `${g.id}:${reviewed.has(g.id) ? 1 : 0}`
  const pending = latest.filter((g) => !sent.has(mark(g)))
  const s = await client()
  for (const withReview of [true, false]) {
    const group = pending.filter((g) => reviewed.has(g.id) === withReview)
    for (let i = 0; i < group.length; i += BATCH) {
      const games = group.slice(i, i + BATCH)
      const reviews = withReview ? await db.reviews.bulkGet(games.map((g) => g.id)) : []
      const rows = (await Promise.all(games.map(async (g, k) => toFriendGame(myId, await gameKey(myId, g.id), g, reviews[k])))).filter((r) => !!r)
      if (rows.length) {
        // Sin análisis no se pisa la que otro dispositivo ya subió analizada.
        const { error } = await s.from('friend_games').upsert(rows, { onConflict: 'user_id,key', ignoreDuplicates: !withReview })
        if (error) fail(error)
      }
      games.forEach((g) => sent.add(mark(g)))
      const current = new Set(latest.flatMap((g) => [`${g.id}:0`, `${g.id}:1`]))
      localStorage.setItem(SENT_KEY, JSON.stringify({ who, ids: [...sent].filter((id) => current.has(id)) } satisfies Sent))
    }
  }
}

async function publishBrilliants(myId: string): Promise<void> {
  const all = (await loadGameDigest()).report.brilliants
  const games = await db.games.bulkGet([...new Set(all.map((b) => b.gameId))])
  const practice = new Set(games.flatMap((g) => (g?.practice ? [g.id] : [])))
  const latest = all.filter((b) => !practice.has(b.gameId)).sort((a, b) => b.playedAt - a.playedAt).slice(0, MAX_BRILLIANTS)
  const rows = await Promise.all(
    latest.map(async (b) => ({
      user_id: myId,
      key: await hashKey(`${myId}:${b.gameId}#${b.ply}`),
      fen: b.fenBefore,
      uci: b.uci,
      game: await gameKey(myId, b.gameId),
      ply: b.ply,
      played_at: new Date(b.playedAt).toISOString(),
    })),
  )
  if (!rows.length) return
  const s = await client()
  const { error } = await s.from('friend_brilliants').upsert(rows, { onConflict: 'user_id,key', ignoreDuplicates: true })
  if (error) fail(error)
}

let publishing: Promise<void> | null = null

/** Sube tus partidas y brillantes que falten, si los compartes. Las de práctica (con ayudas del entrenador) no cuentan. */
export function publishMine(myId: string): Promise<void> {
  publishing ??= (async () => {
    const since = sharingSince()
    if (!since || (await claimDevice(myId)) === 'other') return
    // Primero las partidas: al tocar un brillante se abre la suya.
    await publishGames(myId, since)
    await publishBrilliants(myId)
  })().finally(() => (publishing = null))
  return publishing
}

/** Partidas de un amigo (o tuyas), las más recientes primero. */
export async function loadFriendGames(userId: string, from: number, count: number): Promise<FriendGame[]> {
  const s = await client()
  const { data, error } = await s.from('friend_games').select(GAME_COLS).eq('user_id', userId).order('played_at', { ascending: false }).order('key').range(from, from + count - 1)
  if (error) fail(error)
  return ((data ?? []) as FriendGameRow[]).map(fromFriendGame)
}

/** Una partida con sus jugadas; null si ya no está. */
export async function loadFriendGame(userId: string, key: string): Promise<FriendGame | null> {
  const s = await client()
  const { data, error } = await s.from('friend_games').select(`${GAME_COLS},moves`).eq('user_id', userId).eq('key', key).limit(1)
  if (error) fail(error)
  const row = (data as FriendGameRow[] | null)?.[0]
  return row ? fromFriendGame(row) : null
}

/** Últimos brillantes tuyos y de tus amigos (o solo los de `userId`). */
export async function loadBrilliants(cards: FriendCard[], myId: string, limit: number, userId?: string): Promise<BrilliantItem[]> {
  const s = await client()
  let q = s.from('friend_brilliants').select(BRILLIANT_COLS)
  if (userId) q = q.eq('user_id', userId)
  const { data, error } = await q.order('played_at', { ascending: false }).limit(limit)
  if (error) fail(error)
  const rows = (data ?? []) as FriendBrilliant[]
  return feedOf(rows, cards, myId, rows.length ? await loadRivals([...new Set(rows.map((r) => r.game))]) : undefined)
}

/** Rival de cada partida (`usuario:clave`). Si falla, el tablón sale sin él. */
async function loadRivals(keys: string[]): Promise<Map<string, string>> {
  const s = await client()
  const { data } = await s.from('friend_games').select('user_id,key,white,black,user_color').in('key', keys)
  return new Map(((data ?? []) as Pick<FriendGameRow, 'user_id' | 'key' | 'white' | 'black' | 'user_color'>[]).map((g) => [`${g.user_id}:${g.key}`, g.user_color === 'white' ? g.black : g.white]))
}

/** El tablón: últimos brillantes y logros de todos. */
export async function loadFeed(cards: FriendCard[], myId: string, limit: number): Promise<FeedItem[]> {
  const s = await client()
  const [brilliants, feats] = await Promise.all([loadBrilliants(cards, myId, limit), s.from('friend_feats').select(FEAT_COLS).order('at', { ascending: false }).limit(limit)])
  // Si fallan los logros (o el servidor aún no los tiene), el tablón sale con los brillantes.
  return [...brilliants, ...featsOf((feats.data ?? []) as FriendFeat[], cards, myId)]
}

/** Marca (hora del servidor) hasta la que ya se han mirado las novedades, por usuario. */
const seenKey = (myId: string) => `jaque:friendsSeen:${myId}`
const featsSeenKey = (myId: string) => `jaque:friendsFeatsSeen:${myId}`

/** Filas de amigos publicadas desde la última vez. La primera vez solo apunta por dónde va: no avisa de lo antiguo. */
async function fresh<T extends { created_at: string }>(table: string, cols: string, myId: string, key: string): Promise<T[]> {
  const s = await client()
  const since = localStorage.getItem(key)
  let q = s.from(table).select(cols).neq('user_id', myId)
  if (since) q = q.gt('created_at', since)
  const { data, error } = await q.order('created_at', { ascending: false }).limit(since ? 100 : 1)
  if (error) fail(error)
  const rows = (data ?? []) as unknown as T[]
  if (rows.length || !since) localStorage.setItem(key, rows[0]?.created_at ?? '1970-01-01T00:00:00Z')
  return since ? rows : []
}

/** Brillantes y logros de amigos desde la última vez. */
async function checkNews(myId: string): Promise<FriendNews | null> {
  const [brilliants, feats] = await Promise.all([
    fresh<FriendBrilliant>('friend_brilliants', BRILLIANT_COLS, myId, seenKey(myId)),
    fresh<FriendFeat>('friend_feats', FEAT_COLS, myId, featsSeenKey(myId)).catch(() => []),
  ])
  if (!brilliants.length && !feats.length) return null
  const { friends } = await loadCards(myId)
  return newsOf([...feedOf(brilliants, friends, myId), ...featsOf(feats, friends, myId)])
}

const NEWS_MS = 60_000

/**
 * Con sesión y tarjeta: publica lo tuyo al importar o analizar partidas (`events`) y mira cada minuto (con la app a la vista) si
 * tus amigos tienen novedades. Devuelve la función para parar.
 */
export function watchFriends(myId: string, events: string[], onNews: (n: FriendNews) => void): () => void {
  let stopped = false
  let ready = false
  let busy = false
  let timer: number | undefined
  const tick = async () => {
    if (stopped || busy || document.visibilityState !== 'visible' || !navigator.onLine) return
    busy = true
    try {
      if (!ready) {
        const { mine } = await loadCards(myId)
        ready = true
        if (mine) await publishMine(myId)
      }
      if (localStorage.getItem(FRIENDS_ON_KEY) === myId) {
        const n = await checkNews(myId)
        if (n && !stopped) onNews(n)
      }
    } catch {
      // Sin red o servidor sin preparar: se vuelve a intentar en la próxima vuelta.
    } finally {
      busy = false
    }
  }
  const wake = () => void tick()
  // Las partidas que acaban seguidas se suben juntas.
  const publish = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void refreshCard(myId).then(() => publishMine(myId)).catch(() => {}), 4000)
  }
  const onGames = () => sharingSince() && publish()
  const first = window.setTimeout(wake, 3000)
  const every = window.setInterval(wake, NEWS_MS)
  document.addEventListener('visibilitychange', wake)
  for (const e of events) window.addEventListener(e, onGames)
  return () => {
    stopped = true
    window.clearTimeout(first)
    window.clearTimeout(timer)
    window.clearInterval(every)
    document.removeEventListener('visibilitychange', wake)
    for (const e of events) window.removeEventListener(e, onGames)
  }
}
