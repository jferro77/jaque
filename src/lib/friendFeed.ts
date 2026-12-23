import { Chess } from 'chess.js'
import { playUci } from './chess.ts'
import type { FriendCard } from './friends.ts'

/** Tablón de amigos (lógica pura): brillantes publicados en `friend_brilliants` (0009_friend_brilliants.sql). */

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

/** Una entrada del tablón, ya comprobada (lo que llega del servidor lo escribió otro dispositivo). */
export interface FeedItem {
  id: string
  userId: string
  name: string
  me: boolean
  fen: string
  uci: string
  game: string
  ply: number
  san: string
  at: number
}

function legalSan(fen: string, uci: string): string | null {
  try {
    return playUci(new Chess(fen), uci)?.san ?? null
  } catch {
    return null
  }
}

/** Tablón: lo más reciente primero (por la fecha de la partida). Fuera las jugadas imposibles y quien no esté en `cards`. */
export function feedOf(rows: FriendBrilliant[], cards: Pick<FriendCard, 'user_id' | 'name'>[], myId: string): FeedItem[] {
  const names = new Map(cards.map((c) => [c.user_id, c.name]))
  return rows
    .flatMap((r) => {
      const name = names.get(r.user_id)
      const san = name === undefined ? null : legalSan(r.fen, r.uci)
      return san && name !== undefined ? [{ id: `${r.user_id}:${r.key}`, userId: r.user_id, name, me: r.user_id === myId, fen: r.fen, uci: r.uci, game: r.game, ply: r.ply, san, at: Date.parse(r.played_at) }] : []
    })
    .sort((a, b) => b.at - a.at)
}

/** Solo se avisa de brillantes de partidas recientes: quien analiza su historial entero no llena de avisos a los demás. */
export const NEWS_DAYS = 7

export interface FriendNews {
  /** De quién: null si son de varios amigos. */
  one: { userId: string; name: string } | null
  count: number
  /** El más reciente (para enseñar la jugada). */
  last: FeedItem
}

/** Las novedades de tus amigos en un solo aviso, o null si no hay nada que contar. */
export function newsOf(items: FeedItem[], now = Date.now()): FriendNews | null {
  const fresh = items.filter((i) => !i.me && now - i.at < NEWS_DAYS * 86_400_000)
  if (!fresh.length) return null
  const [last] = fresh
  return { one: fresh.every((i) => i.userId === last.userId) ? { userId: last.userId, name: last.name } : null, count: fresh.length, last }
}
