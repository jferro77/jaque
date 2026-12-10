import { updateGlicko, type Glicko } from './glicko.ts'
import { levelForRating } from './levels.ts'

/**
 * Test de colocación: puzzles adaptativos. Cada respuesta actualiza un Glicko-2 provisional y el
 * siguiente puzzle se elige cerca del rating estimado. El rating de puzzles de Lichess va por encima
 * del rating de partida: se resta PUZZLE_OFFSET para el nivel (aproximado, calibrar con datos reales).
 */

export const PLACEMENT_QUESTIONS = 12
export const PUZZLE_OFFSET = 200

export interface PlacementState {
  est: Glicko
  answers: { puzzleId: string; rating: number; solved: boolean }[]
}

export function startPlacement(): PlacementState {
  return { est: { rating: 1100, rd: 350, vol: 0.06 }, answers: [] }
}

/** Rating objetivo del siguiente puzzle (las primeras respuestas dan saltos grandes). */
export function nextTarget(s: PlacementState): number {
  return Math.max(500, Math.min(2600, Math.round(s.est.rating)))
}

export function answer(s: PlacementState, puzzle: { id: string; rating: number }, solved: boolean): PlacementState {
  // Rival con RD alta al principio: los saltos se amortiguan solos al bajar la RD propia.
  return {
    est: updateGlicko(s.est, puzzle.rating, solved ? 1 : 0),
    answers: [...s.answers, { puzzleId: puzzle.id, rating: puzzle.rating, solved }],
  }
}

export function isFinished(s: PlacementState): boolean {
  return s.answers.length >= PLACEMENT_QUESTIONS
}

export function placementResult(s: PlacementState) {
  const rating = Math.round(s.est.rating - PUZZLE_OFFSET)
  return { puzzleRating: Math.round(s.est.rating), rating, level: levelForRating(rating) }
}
