import type { Color } from './chess.ts'
import type { ReviewedGame } from './insights.ts'
import type { Score } from './review.ts'
import type { SrsCard } from './srs.ts'

/**
 * «Remata tu ventaja» (NEW-003): posiciones de tus partidas en las que ibas claramente ganando y no ganaste.
 * Reto corto: mantener la ventaja `HOLD_MOVES` jugadas (cada una con los intentos y pistas de «Reintentar»), no una
 * partida entera contra el motor. Vuelven con FSRS. Todo puro.
 */

/** Ventaja mínima (cp, desde el usuario) para considerar que la partida estaba ganada. */
export const CONVERT_MIN = 300
/** Jugadas (medias) iniciales que no cuentan: una ventaja de apertura casi nunca es real con pocas piezas fuera. */
const SKIP_PLIES = 6

export interface ConvertSpot {
  /** `convert:<gameId>#<ply>`: id de la tarjeta FSRS. */
  id: string
  gameId: string
  /** Media jugada (desde 0) de la jugada del usuario en esa posición. */
  ply: number
  /** Posición con el usuario al turno. */
  fen: string
  side: Color
  /** Ventaja desde el usuario (cp; mate ≈ 100 000 − N). */
  score: number
  /** Mate a favor (jugadas), si lo había. */
  mate?: number
  playedAt: number
  opponent: string
  result: 'draw' | 'loss'
}

/** Jugadas tuyas que hay que mantener la ventaja. */
export const HOLD_MOVES = 3
/** Intentos por jugada antes de enseñar la buena (pistas: pieza → casillas), como «Reintentar». */
export const HOLD_TRIES = 3

/**
 * Ventaja (cp, desde el usuario) que debe quedar tras tu jugada para que cuente como «mantenida»: margen de 2,5
 * peones sobre la inicial (con tope en +10), y nunca por debajo de +2. Con mate a favor basta seguir en ≥ +7,5.
 */
export function holdThreshold(start: number): number {
  return Math.max(200, Math.min(start, 1000) - 250)
}

/** ¿La jugada mantiene la ventaja? `after` = evaluación tras tu jugada desde el rival (el que mueve). */
export function keepsAdvantage(after: Score, start: number): boolean {
  if (after.mate === 0) return true
  const mine = after.mate !== undefined ? (after.mate < 0 ? 100_000 + after.mate : -100_000 + after.mate) : after.cp === undefined ? null : -after.cp
  return mine !== null && mine >= holdThreshold(start)
}

/** Nota FSRS del reto: todo a la primera → bien; sin perder ninguna jugada → difícil; si no, otra vez. */
export function holdRating(firstTry: number, failed: number): 'good' | 'hard' | 'again' {
  if (failed > 0) return 'again'
  return firstTry >= HOLD_MOVES ? 'good' : 'hard'
}

export const convertCardId = (gameId: string, ply: number) => `convert:${gameId}#${ply}`

/** Puntuación de un `Score` (desde las blancas) vista por `color`. */
export function scoreFor(s: Score, color: Color): number | null {
  const sign = color === 'white' ? 1 : -1
  if (s.mate !== undefined) {
    if (s.mate === 0) return null
    return sign * (s.mate > 0 ? 100_000 - s.mate : -100_000 - s.mate)
  }
  return s.cp === undefined ? null : sign * s.cp
}

/** Resultado de la partida para el usuario (null si sin terminar). */
function outcome(g: ReviewedGame['game']): 'win' | 'draw' | 'loss' | null {
  if (g.result === '*') return null
  if (g.result === '1/2-1/2') return 'draw'
  return (g.result === '1-0') === (g.userColor === 'white') ? 'win' : 'loss'
}

/**
 * Primera posición de cada partida no ganada en la que el usuario, con el turno, iba ≥ `min` (o tenía mate a favor).
 * La evaluación de esa posición es la que quedó tras la jugada anterior del rival (`evalAfter`, desde las blancas).
 * Más recientes primero.
 */
export function findConversions(list: ReviewedGame[], min = CONVERT_MIN): ConvertSpot[] {
  const out: ConvertSpot[] = []
  for (const { game, review } of list) {
    const res = outcome(game)
    // Con ventaja de piezas o desde una posición puesta, ir ganando no es mérito tuyo.
    if (!res || res === 'win' || game.variant === 'odds' || game.variant === 'position') continue
    const mine = game.userColor === 'white' ? 'w' : 'b'
    const ms = review.moves
    for (let i = Math.max(1, SKIP_PLIES); i < ms.length; i++) {
      const m = ms[i]
      if (m.color !== mine) continue
      const before = ms[i - 1].evalAfter
      const score = scoreFor(before, game.userColor)
      if (score === null || score < min) continue
      const mate = before.mate !== undefined && score > 0 ? Math.abs(before.mate) : undefined
      out.push({
        id: convertCardId(game.id, m.ply),
        gameId: game.id,
        ply: m.ply,
        fen: m.fenBefore,
        side: game.userColor,
        score,
        ...(mate !== undefined && { mate }),
        playedAt: game.playedAt,
        opponent: game.userColor === 'white' ? game.black : game.white,
        result: res,
      })
      break
    }
  }
  return out.sort((a, b) => b.playedAt - a.playedAt)
}

export type SpotStatus = 'new' | 'due' | 'done'

/** Pendiente = sin tarjeta (nunca superada) o con repaso vencido; superada = tarjeta con repaso en el futuro. */
export function spotStatus(spot: Pick<ConvertSpot, 'id'>, cards: Map<string, Pick<SrsCard, 'due'>>, now = Date.now()): SpotStatus {
  const c = cards.get(spot.id)
  if (!c) return 'new'
  return c.due <= now ? 'due' : 'done'
}

/** Posiciones por hacer hoy (nuevas y vencidas), en el orden de la lista. */
export function pendingSpots<T extends Pick<ConvertSpot, 'id'>>(spots: T[], cards: Map<string, Pick<SrsCard, 'due'>>, now = Date.now()): T[] {
  return spots.filter((s) => spotStatus(s, cards, now) !== 'done')
}
