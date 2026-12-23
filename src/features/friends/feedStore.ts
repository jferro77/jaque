import { db } from '../../lib/db'
import { feedOf, newsOf, type FeedItem, type FriendBrilliant, type FriendNews } from '../../lib/friendFeed'
import type { FriendCard } from '../../lib/friends'
import { loadGameDigest } from '../../lib/gameDigest'
import { claimDevice } from '../../lib/sync'
import { client, fail, FRIENDS_ON_KEY, isSharing, loadCards, refreshCard } from './friendsStore'

/** Tablón de amigos: publicar tus brillantes, leer los de todos y avisar de los nuevos. */

const BRILLIANT_COLS = 'user_id,key,fen,uci,played_at,created_at'
const MAX_PUBLISHED = 500
/** Clave de una jugada: la misma en todos tus dispositivos, sin decir de qué partida es. */
async function brilliantKey(myId: string, gameId: string, ply: number): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${myId}:${gameId}#${ply}`))
  return [...new Uint8Array(hash).slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Sube tus brillantes que falten. Las partidas de práctica (con ayudas del entrenador) no cuentan. */
export async function publishBrilliants(myId: string): Promise<void> {
  if (!isSharing() || (await claimDevice(myId)) === 'other') return
  const all = (await loadGameDigest()).report.brilliants
  const games = await db.games.bulkGet([...new Set(all.map((b) => b.gameId))])
  const practice = new Set(games.flatMap((g) => (g?.practice ? [g.id] : [])))
  const latest = all.filter((b) => !practice.has(b.gameId)).sort((a, b) => b.playedAt - a.playedAt).slice(0, MAX_PUBLISHED)
  const rows = (
    await Promise.all(latest.map(async (b) => ({ user_id: myId, key: await brilliantKey(myId, b.gameId, b.ply), fen: b.fenBefore, uci: b.uci, played_at: new Date(b.playedAt).toISOString() })))
  )
  if (!rows.length) return
  const s = await client()
  const { error } = await s.from('friend_brilliants').upsert(rows, { onConflict: 'user_id,key', ignoreDuplicates: true })
  if (error) fail(error)
}

/** El tablón: últimos brillantes tuyos y de tus amigos (o solo los de `userId`). */
export async function loadFeed(cards: FriendCard[], myId: string, limit: number, userId?: string): Promise<FeedItem[]> {
  const s = await client()
  let q = s.from('friend_brilliants').select(BRILLIANT_COLS)
  if (userId) q = q.eq('user_id', userId)
  const { data, error } = await q.order('played_at', { ascending: false }).limit(limit)
  if (error) fail(error)
  return feedOf((data ?? []) as FriendBrilliant[], cards, myId)
}

/** Marca (hora del servidor) hasta la que ya se han mirado las novedades, por usuario. */
const seenKey = (myId: string) => `jaque:friendsSeen:${myId}`

/** Brillantes de amigos publicados desde la última vez. La primera vez solo apunta por dónde va: no avisa de lo antiguo. */
async function checkNews(myId: string): Promise<FriendNews | null> {
  const s = await client()
  const since = localStorage.getItem(seenKey(myId))
  let q = s.from('friend_brilliants').select(BRILLIANT_COLS).neq('user_id', myId)
  if (since) q = q.gt('created_at', since)
  const { data, error } = await q.order('created_at', { ascending: false }).limit(since ? 100 : 1)
  if (error) fail(error)
  const rows = (data ?? []) as FriendBrilliant[]
  if (rows.length || !since) localStorage.setItem(seenKey(myId), rows[0]?.created_at ?? '1970-01-01T00:00:00Z')
  if (!since || !rows.length) return null
  const { friends } = await loadCards(myId)
  return newsOf(feedOf(rows, friends, myId))
}

const NEWS_MS = 60_000

/**
 * Con sesión y tarjeta: publica tus brillantes al terminar de analizar y mira cada minuto (con la app a la vista) si
 * tus amigos han hecho alguno. Devuelve la función para parar.
 */
export function watchFriends(myId: string, analyzedEvent: string, onNews: (n: FriendNews) => void): () => void {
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
        if (mine) await publishBrilliants(myId)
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
    timer = window.setTimeout(() => void refreshCard(myId).then(() => publishBrilliants(myId)).catch(() => {}), 4000)
  }
  const onAnalyzed = () => isSharing() && publish()
  const first = window.setTimeout(wake, 3000)
  const every = window.setInterval(wake, NEWS_MS)
  document.addEventListener('visibilitychange', wake)
  window.addEventListener(analyzedEvent, onAnalyzed)
  return () => {
    stopped = true
    window.clearTimeout(first)
    window.clearTimeout(timer)
    window.clearInterval(every)
    document.removeEventListener('visibilitychange', wake)
    window.removeEventListener(analyzedEvent, onAnalyzed)
  }
}
