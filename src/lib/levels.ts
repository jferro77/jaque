import { isProvisional, type Glicko } from './glicko.ts'

export const LEVELS = [
  { id: 1, name: 'Iniciación', min: 0, max: 800 },
  { id: 2, name: 'Club bajo', min: 800, max: 1200 },
  { id: 3, name: 'Club', min: 1200, max: 1600 },
  { id: 4, name: 'Avanzado', min: 1600, max: 2000 },
  { id: 5, name: 'Experto', min: 2000, max: Infinity },
] as const

export function levelForRating(rating: number) {
  return LEVELS.find((l) => rating >= l.min && rating < l.max) ?? LEVELS[0]
}

/**
 * Nivel a partir del rating de puzzles. Mientras el rating es provisional (rating inicial 1000 y RD alto)
 * no dice nada del jugador: se empieza por Iniciación en vez de caer en Club bajo por defecto.
 */
export function levelForPuzzleRating(g: Pick<Glicko, 'rating' | 'rd'>) {
  return isProvisional(g) ? LEVELS[0] : levelForRating(g.rating)
}
