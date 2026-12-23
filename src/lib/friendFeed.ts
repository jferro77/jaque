import { Chess } from 'chess.js'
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
  /** Elo o nivel alcanzado, o id del logro. */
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
export function feedOf(rows: FriendBrilliant[], cards: Names, myId: string): BrilliantItem[] {
  const names = new Map(cards.map((c) => [c.user_id, c.name]))
  return rows
    .flatMap((r): BrilliantItem[] => {
      const name = names.get(r.user_id)
      const move = name === undefined ? null : legal(r.fen, r.uci)
      return move && name !== undefined
        ? [{ kind: 'brilliant', id: `${r.user_id}:${r.key}`, userId: r.user_id, name, me: r.user_id === myId, fen: r.fen, uci: r.uci, game: r.game, ply: r.ply, ...move, at: Date.parse(r.played_at) }]
        : []
    })
    .sort((a, b) => b.at - a.at)
}

export const achievementOf = (id: string): Achievement | null => ACHIEVEMENTS.find((a) => a.id === id) ?? seasonAchievement(id)

/** Logros publicados; fuera los que esta versión de la app no conoce y las cifras imposibles. */
export function featsOf(rows: FriendFeat[], cards: Names, myId: string): FeatItem[] {
  const names = new Map(cards.map((c) => [c.user_id, c.name]))
  return rows.flatMap((r) => {
    const name = names.get(r.user_id)
    const ok = r.kind === 'achievement' ? !!achievementOf(r.value) : (r.kind === 'elo' || r.kind === 'level') && /^[1-9]\d{0,3}$/.test(r.value)
    return ok && name !== undefined ? [{ kind: r.kind, id: `${r.user_id}:${r.kind}:${r.value}`, userId: r.user_id, name, me: r.user_id === myId, value: r.value, at: Date.parse(r.at) }] : []
  })
}

/** Lo que una persona hizo en un día, del mismo tipo: sale junto en una sola tarjeta. */
export interface FeedGroup extends Entry {
  /** Día local (AAAA-MM-DD). */
  day: string
  kind: FeedItem['kind']
  items: FeedItem[]
}

/** Tablón agrupado por persona, día y tipo, lo más reciente primero. De Elo y nivel queda solo lo más alto del día. */
export function groupFeed(items: FeedItem[]): FeedGroup[] {
  const groups = new Map<string, FeedGroup>()
  for (const i of [...items].sort((a, b) => b.at - a.at)) {
    const day = dayKey(new Date(i.at))
    const id = `${i.userId}:${day}:${i.kind}`
    const g = groups.get(id)
    if (!g) groups.set(id, { id, userId: i.userId, name: i.name, me: i.me, at: i.at, day, kind: i.kind, items: [i] })
    else if (i.kind === 'elo' || i.kind === 'level') {
      if (Number(i.value) > Number((g.items[0] as FeatItem).value)) g.items = [i]
    } else g.items.push(i)
  }
  return [...groups.values()]
}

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
