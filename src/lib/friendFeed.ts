import { Chess } from './chessjs.ts'
import { ACHIEVEMENTS, seasonAchievement, type Achievement } from './achievements.ts'
import { playUci } from './chess.ts'
import type { FriendCard } from './friends.ts'
import { dayKey } from './xp.ts'

/** Tablón de amigos (lógica pura): brillantes (`friend_brilliants`, 0009) y logros (`friend_feats`, 0010) publicados. */

/** Una jugada brillante publicada: la posición y la jugada. */
export interface FriendBrilliant {
  user_id: string
  key: string
  fen: string
  uci: string
  /** Partida (`friend_games.key`) y jugada. */
  game: string
  ply: number
  played_at: string
  created_at: string
}

/** Marca de Elo, nivel de jugador o logro conseguido. */
export interface Feat {
  kind: 'elo' | 'level' | 'achievement'
  /** Marca de Elo (`eloOf`), nivel alcanzado o id del logro. */
  value: string
  at: number
}

export interface FriendFeat {
  user_id: string
  kind: Feat['kind']
  value: string
  at: string
  created_at: string
}

interface Entry {
  id: string
  userId: string
  name: string
  me: boolean
  at: number
}

/** Un brillante, ya comprobado (lo que llega del servidor lo escribió otro dispositivo). */
export interface BrilliantItem extends Entry {
  kind: 'brilliant'
  fen: string
  uci: string
  /** Posición tras la jugada. */
  after: string
  game: string
  ply: number
  san: string
  /** Contra quién; sin valor si la partida ya no está entre las compartidas. */
  rival?: string
}
export interface FeatItem extends Entry {
  kind: Feat['kind']
  value: string
}
export type FeedItem = BrilliantItem | FeatItem

type Names = Pick<FriendCard, 'user_id' | 'name'>[]

function legal(fen: string, uci: string): { san: string; after: string } | null {
  try {
    const chess = new Chess(fen)
    const san = playUci(chess, uci)?.san
    return san ? { san, after: chess.fen() } : null
  } catch {
    return null
  }
}

/** Brillantes, lo más reciente primero (por la fecha de la partida). Fuera las jugadas imposibles y quien no esté en `cards`. */
export function feedOf(rows: FriendBrilliant[], cards: Names, myId: string, rivals?: Map<string, string>): BrilliantItem[] {
  const names = new Map(cards.map((c) => [c.user_id, c.name]))
  return rows
    .flatMap((r): BrilliantItem[] => {
      const name = names.get(r.user_id)
      const move = name === undefined ? null : legal(r.fen, r.uci)
      return move && name !== undefined
        ? [{ kind: 'brilliant', id: `${r.user_id}:${r.key}`, userId: r.user_id, name, me: r.user_id === myId, fen: r.fen, uci: r.uci, game: r.game, ply: r.ply, ...move, rival: rivals?.get(`${r.user_id}:${r.game}`), at: Date.parse(r.played_at) }]
        : []
    })
    .sort((a, b) => b.at - a.at)
}

export const achievementOf = (id: string): Achievement | null => ACHIEVEMENTS.find((a) => a.id === id) ?? seasonAchievement(id)

export const ELO_SPEEDS = ['bullet', 'blitz', 'rapid', 'classical', 'daily', 'correspondence'] as const
export interface EloMark {
  site: 'jaque' | 'lichess' | 'chesscom'
  /** Ritmo (el Elo de Jaque es uno solo). */
  speed?: string
  elo: number
}
/** «lichess:blitz:1400» o «jaque:1250» → marca; null si no lo es. */
export function eloOf(value: string): EloMark | null {
  const [site, ...rest] = value.split(':')
  const elo = rest.pop() ?? ''
  if (!/^[1-9]\d{2,3}$/.test(elo)) return null
  if (site === 'jaque') return rest.length ? null : { site, elo: Number(elo) }
  if ((site !== 'lichess' && site !== 'chesscom') || rest.length !== 1 || !(ELO_SPEEDS as readonly string[]).includes(rest[0])) return null
  return { site, speed: rest[0], elo: Number(elo) }
}

/** Logros publicados; fuera los que esta versión de la app no conoce y las cifras imposibles. */
export function featsOf(rows: FriendFeat[], cards: Names, myId: string): FeatItem[] {
  const names = new Map(cards.map((c) => [c.user_id, c.name]))
  return rows.flatMap((r) => {
    const name = names.get(r.user_id)
    const ok = r.kind === 'achievement' ? !!achievementOf(r.value) : r.kind === 'elo' ? !!eloOf(r.value) : r.kind === 'level' && /^[1-9]\d{0,2}$/.test(r.value)
    return ok && name !== undefined ? [{ kind: r.kind, id: `${r.user_id}:${r.kind}:${r.value}`, userId: r.user_id, name, me: r.user_id === myId, value: r.value, at: Date.parse(r.at) }] : []
  })
}

/** Una tarjeta del tablón. */
export interface FeedGroup extends Entry {
  kind: FeedItem['kind']
  /** Uno solo, salvo los logros del mismo día. */
  items: [FeedItem, ...FeedItem[]]
}

/**
 * Tarjetas del tablón, lo más reciente primero: cada brillante la suya; los logros de una persona en un día, juntos; y de
 * nivel y de Elo (por web y ritmo), solo lo más alto del día.
 */
export function groupFeed(items: FeedItem[]): FeedGroup[] {
  const groups = new Map<string, FeedGroup>()
  for (const i of [...items].sort((a, b) => b.at - a.at)) {
    const day = `${i.userId}:${dayKey(new Date(i.at))}:${i.kind}`
    const id = i.kind === 'brilliant' ? i.id : i.kind === 'elo' ? `${day}:${i.value.replace(/\d+$/, '')}` : day
    const g = groups.get(id)
    if (!g) groups.set(id, { id, userId: i.userId, name: i.name, me: i.me, at: i.at, kind: i.kind, items: [i] })
    else if (i.kind === 'achievement') g.items.push(i)
    else if (i.kind !== 'brilliant' && height(i) > height(g.items[0] as FeatItem)) g.items = [i]
  }
  return [...groups.values()]
}
const height = (i: FeatItem) => Number(i.value.match(/\d+$/)?.[0] ?? 0)

/** Solo se avisa de lo reciente: quien analiza su historial entero no llena de avisos a los demás. */
export const NEWS_DAYS = 7

export interface FriendNews {
  /** De quién: null si son de varios amigos. */
  one: { userId: string; name: string } | null
  count: number
  /** Todo son brillantes. */
  brilliants: boolean
  /** Lo más reciente (para enseñarlo). */
  last: FeedItem
}

/** Las novedades de tus amigos en un solo aviso, o null si no hay nada que contar. */
export function newsOf(items: FeedItem[], now = Date.now()): FriendNews | null {
  const fresh = groupFeed(items.filter((i) => !i.me && now - i.at < NEWS_DAYS * 86_400_000)).flatMap((g) => g.items)
  if (!fresh.length) return null
  const [last] = fresh
  return {
    one: fresh.every((i) => i.userId === last.userId) ? { userId: last.userId, name: last.name } : null,
    count: fresh.length,
    brilliants: fresh.every((i) => i.kind === 'brilliant'),
    last,
  }
}
