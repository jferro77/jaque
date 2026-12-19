import type { Color } from './chess.ts'
import type { MistakePuzzle } from './types.ts'

/**
 * NEW-006 «¿Cuál no pierde?»: dos jugadas con flecha y hay que elegir la que no pierde. Lógica pura.
 * Las posiciones salen de tus errores (`db.mistakes`: lo que jugaste frente a la mejor) y, si faltan, de los
 * puzzles precalculados (`public/data/safe-moves.json`, script `build-safe-moves.ts`).
 */

export interface SafeRound {
  id: string
  fen: string
  color: Color
  /** Jugada que no pierde y jugada que pierde (UCI). */
  safe: string
  blunder: string
  /** Respuesta del rival que castiga el error, si se conoce. */
  refute?: string
  /** El error es tuyo (de una partida) o sale de un puzzle. */
  source: 'mine' | 'puzzle'
  gameId?: string
  ply?: number
  /** Qué flecha va primero (A): se sortea para que no siempre sea la buena. */
  safeFirst: boolean
}

export type SafeTuple = [id: string, fen: string, safe: string, blunder: string, refute: string, rating: number]

const colorOf = (fen: string): Color => (fen.split(' ')[1] === 'b' ? 'black' : 'white')

/** Solo los errores que pierden (graves y errores); las oportunidades perdidas no «pierden». */
export function roundsFromMistakes(list: MistakePuzzle[], rnd = Math.random): SafeRound[] {
  return list
    .filter((m) => (m.cls === 'blunder' || m.cls === 'mistake') && m.played && m.best && m.played !== m.best)
    .map((m) => ({
      id: `m:${m.id}`,
      fen: m.fen,
      color: m.color,
      safe: m.best,
      blunder: m.played,
      source: 'mine' as const,
      gameId: m.gameId,
      ply: m.ply,
      safeFirst: rnd() < 0.5,
    }))
}

/** Rondas de puzzles cerca del rating (±400; si no hay bastantes, las más cercanas). */
export function roundsFromPuzzles(items: SafeTuple[], rating: number, n: number, rnd = Math.random): SafeRound[] {
  const near = items.filter((x) => Math.abs(x[5] - rating) <= 400)
  const pool = near.length >= n ? near : [...items].sort((a, b) => Math.abs(a[5] - rating) - Math.abs(b[5] - rating)).slice(0, Math.max(n * 2, near.length))
  return shuffle(pool, rnd)
    .slice(0, n)
    .map(([id, fen, safe, blunder, refute]) => ({ id: `p:${id}`, fen, color: colorOf(fen), safe, blunder, refute, source: 'puzzle' as const, safeFirst: rnd() < 0.5 }))
}

/** Tanda de `size` rondas: primero tus errores (barajados), luego puzzles hasta completar. */
export function buildRounds(mine: SafeRound[], puzzles: SafeRound[], size: number, rnd = Math.random): SafeRound[] {
  const own = shuffle(mine, rnd).slice(0, size)
  return [...own, ...puzzles.filter((p) => !own.some((o) => o.fen === p.fen))].slice(0, size)
}

export function shuffle<T>(list: T[], rnd = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Las dos jugadas en el orden en que se muestran (A, B). */
export const optionsOf = (r: SafeRound): [string, string] => (r.safeFirst ? [r.safe, r.blunder] : [r.blunder, r.safe])

/**
 * Racha: acertar por azar sale el 50 %, así que solo cuenta la racha (una de 5 seguidas por azar es ~3 %).
 * Los puntos de la tanda son la mejor racha; da XP al llegar a 3, 5 y 10 seguidas.
 */
export const STREAK_XP: Record<number, number> = { 3: 4, 5: 8, 10: 15 }

export interface StreakState {
  streak: number
  best: number
}

export function nextStreak(s: StreakState, ok: boolean): StreakState & { xp: number } {
  const streak = ok ? s.streak + 1 : 0
  return { streak, best: Math.max(s.best, streak), xp: ok ? (STREAK_XP[streak] ?? 0) : 0 }
}
