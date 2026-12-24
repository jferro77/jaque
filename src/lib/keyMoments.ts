import type { MoveReview } from './review.ts'

/**
 * Momentos clave de una partida: las 3–5 jugadas que la decidieron. No basta con un salto grande de la evaluación: cuenta
 * lo que queda de él tres jugadas después (un regalo devuelto en el acto no decidió nada) y pesa más si cambia quién va
 * ganando que si solo agranda una ventaja. También entra encontrar la única buena (Gran jugada o Brillante).
 */

export type MomentMove = Pick<MoveReview, 'ply' | 'cls' | 'color' | 'wpWhite' | 'wpBefore' | 'gap'>

export const MAX_MOMENTS = 5
export const MIN_MOMENTS = 3
/** Peso para ser un momento por sí mismo, y el mínimo para completar hasta tres en una partida tranquila. */
const STRONG = 0.1
const WEAK = 0.03
/** Medias jugadas que tiene que durar el cambio (tres jugadas de cada bando). */
const HOLD = 6
/** Desde aquí (y por debajo de 1 − esto) la partida se inclina de un lado: unos dos peones. */
const AHEAD = 0.68

const side = (p: number) => (p >= AHEAD ? 1 : p <= 1 - AHEAD ? -1 : 0)
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

export interface RankedMoment {
  ply: number
  weight: number
  /** Probabilidad de las blancas antes y después de la jugada. */
  from: number
  to: number
}

/** Probabilidad de las blancas antes de la jugada `i`. */
export function whiteBefore(moves: MomentMove[], i: number): number {
  if (i > 0) return moves[i - 1].wpWhite
  const first = moves[0]
  return first ? (first.color === 'w' ? first.wpBefore : 1 - first.wpBefore) : 0.5
}

/** ¿Son un fallo y la Gran jugada que lo castiga a continuación? */
const pair = (moves: MomentMove[], a: number, b: number) => Math.abs(a - b) === 1 && moves[Math.max(a, b)].cls === 'great'

/** Los momentos que decidieron la partida, del más importante al menos (como mucho cinco). */
export function rankMoments(moves: MomentMove[]): RankedMoment[] {
  const all = moves.flatMap((m, i): RankedMoment[] => {
    if (m.cls === 'book' || m.cls === 'forced') return []
    const from = whiteBefore(moves, i)
    const to = m.wpWhite
    const next = moves.slice(i + 1, i + 1 + HOLD).map((x) => x.wpWhite)
    const later = next.length ? mean(next) : to
    const swing = to - from
    const kept = swing ? Math.max(0, Math.min(1, (later - from) / swing)) : 0
    // Si solo devuelve lo que se acababa de regalar, la partida queda como estaba: pesa menos de la mitad.
    const usual = median([whiteBefore(moves, Math.max(0, i - 2)), whiteBefore(moves, Math.max(0, i - 1)), from])
    const fresh = swing ? Math.max(0, Math.min(1, (later - usual) / swing)) : 0
    let weight = Math.abs(swing) * kept * (0.4 + 0.6 * fresh) * (side(from) !== side(from + swing * kept) ? 1.5 : 0.6)
    // Encontrar la única buena también decide: sin ella se perdía `gap`.
    if (m.cls === 'great' || m.cls === 'brilliant') weight = Math.max(weight, (m.gap ?? 0) * 0.7)
    return [{ ply: m.ply, weight, from, to }]
  })
  all.sort((a, b) => b.weight - a.weight || a.ply - b.ply)
  // Castigar el fallo con la única buena es el mismo momento que el fallo: se queda el más importante de los dos.
  const picked = all.filter((x, i) => moves[x.ply].cls === 'brilliant' || !all.slice(0, i).some((y) => y.weight >= STRONG && pair(moves, x.ply, y.ply)))
  return picked.filter((x, i) => x.weight >= (i < MIN_MOMENTS ? WEAK : STRONG)).slice(0, MAX_MOMENTS)
}

/** Las jugadas clave en el orden de la partida. */
export const keyMoments = (moves: MomentMove[]): number[] => rankMoments(moves).map((x) => x.ply).sort((a, b) => a - b)
