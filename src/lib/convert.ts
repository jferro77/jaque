import type { Color } from './chess.ts'
import type { ReviewedGame } from './insights.ts'
import type { Score } from './review.ts'
import type { SrsCard } from './srs.ts'

/**
 * «Remata tu ventaja» (NEW-003): posiciones de tus partidas en las que ibas claramente ganando y no ganaste.
 * Se juegan otra vez contra el motor con el objetivo «gana» (paso `play`) y vuelven con FSRS. Todo puro.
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
    if (!res || res === 'win') continue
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
