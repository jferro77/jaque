import { Chess } from './chessjs.ts'
import { moveToUci } from './chess.ts'
import type { MoveClass, PlayerSummary } from './review.ts'
import type { ImportedGame } from './types.ts'

/** Partidas compartidas con amigos (lógica pura): fila de `friend_games` ↔ partida de la app. */

export interface FriendGameRow {
  user_id: string
  key: string
  source: ImportedGame['source']
  played_at: string
  speed: string
  white: string
  black: string
  white_rating: number | null
  black_rating: number | null
  user_color: 'white' | 'black'
  result: ImportedGame['result']
  opening: string | null
  /** SAN separadas por espacios (no viene en las listas). */
  moves?: string
  /** Una letra por jugada (`CODES`); null = sin analizar. */
  classes: string | null
  white_accuracy: number | null
  black_accuracy: number | null
}

/** Letra de cada nota. No cambiar las que hay: están guardadas en el servidor. */
const CODES: Record<MoveClass, string> = { brilliant: 'a', great: 'b', best: 'c', excellent: 'd', good: 'e', book: 'f', forced: 'g', tricky: 'h', inaccuracy: 'i', mistake: 'j', miss: 'k', blunder: 'l' }
const BY_CODE = new Map(Object.entries(CODES).map(([cls, c]) => [c, cls as MoveClass]))

/** Lo que se publica de una partida; null si no cabe (partidas larguísimas) o no tiene jugadas. */
export function toFriendGame(userId: string, key: string, g: ImportedGame, review?: { moves: { cls: MoveClass }[]; white: PlayerSummary; black: PlayerSummary }): FriendGameRow | null {
  const moves = g.moves.join(' ')
  if (!moves || moves.length > 6000 || g.moves.length > 1000) return null
  const rating = (r?: number) => (r && r > 0 && r <= 4000 ? Math.round(r) : null)
  const pct = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
  return {
    user_id: userId,
    key,
    source: g.source,
    played_at: new Date(g.playedAt).toISOString(),
    speed: g.speed.slice(0, 20),
    white: g.white.slice(0, 60),
    black: g.black.slice(0, 60),
    white_rating: rating(g.whiteRating),
    black_rating: rating(g.blackRating),
    user_color: g.userColor,
    result: g.result,
    opening: g.opening?.slice(0, 160) ?? null,
    moves,
    classes: review ? review.moves.map((m) => CODES[m.cls]).join('') : null,
    white_accuracy: review ? pct(review.white.accuracy) : null,
    black_accuracy: review ? pct(review.black.accuracy) : null,
  }
}

export interface FriendGame {
  key: string
  game: ImportedGame
  /** Nota de cada jugada y resumen de los dos bandos, si estaba analizada. */
  review?: { classes: (MoveClass | undefined)[]; white: PlayerSummary; black: PlayerSummary }
}

function summary(classes: (MoveClass | undefined)[], side: 0 | 1, accuracy: number): PlayerSummary {
  const counts = Object.fromEntries(Object.keys(CODES).map((c) => [c, 0])) as Record<MoveClass, number>
  classes.forEach((c, i) => c && i % 2 === side && counts[c]++)
  return { accuracy, performance: 0, counts }
}

export function fromFriendGame(r: FriendGameRow): FriendGame {
  const classes = r.classes === null ? null : [...r.classes].map((c) => BY_CODE.get(c))
  return {
    key: r.key,
    game: {
      id: `friend:${r.key}`,
      source: r.source,
      playedAt: Date.parse(r.played_at),
      speed: r.speed,
      white: r.white,
      black: r.black,
      whiteRating: r.white_rating ?? undefined,
      blackRating: r.black_rating ?? undefined,
      userColor: r.user_color,
      result: r.result,
      opening: r.opening ?? undefined,
      moves: r.moves ? r.moves.split(' ') : [],
    },
    ...(classes && r.white_accuracy !== null && r.black_accuracy !== null && { review: { classes, white: summary(classes, 0, r.white_accuracy), black: summary(classes, 1, r.black_accuracy) } }),
  }
}

/** Posición inicial y tras cada jugada. Lo escribió otro dispositivo: se corta en la primera jugada imposible. */
export function replay(moves: string[]): { fen: string; san?: string; uci?: string }[] {
  const chess = new Chess()
  const out: { fen: string; san?: string; uci?: string }[] = [{ fen: chess.fen() }]
  for (const san of moves) {
    try {
      const m = chess.move(san)
      out.push({ fen: chess.fen(), san: m.san, uci: moveToUci(m) })
    } catch {
      break
    }
  }
  return out
}
