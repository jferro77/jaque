import { updateGlicko, type Glicko } from './glicko.ts'
import { levelForRating, LEVELS } from './levels.ts'
import { META_THEMES, themeName } from './puzzles.ts'

/**
 * Prueba de nivel: puzzles adaptativos. Cada respuesta actualiza un Glicko-2 provisional y el
 * siguiente puzzle se elige cerca del rating estimado. El rating de puzzles de Lichess va por encima
 * del rating de partida: se resta PUZZLE_OFFSET para el nivel (aproximado, calibrar con datos reales).
 */

export const PLACEMENT_QUESTIONS = 12
export const PUZZLE_OFFSET = 200

export interface PlacementState {
  est: Glicko
  /** `themes`: temas del puzzle (para el resultado por temas, M-09; las respuestas antiguas no los llevan). */
  answers: { puzzleId: string; rating: number; solved: boolean; themes?: string[] }[]
}

export function startPlacement(): PlacementState {
  return { est: { rating: 1100, rd: 350, vol: 0.06 }, answers: [] }
}

/** Rating objetivo del siguiente puzzle (las primeras respuestas dan saltos grandes). */
export function nextTarget(s: PlacementState): number {
  return Math.max(500, Math.min(2600, Math.round(s.est.rating)))
}

export function answer(s: PlacementState, puzzle: { id: string; rating: number; themes?: string[] }, solved: boolean): PlacementState {
  // Rival con RD alta al principio: los saltos se amortiguan solos al bajar la RD propia.
  return {
    est: updateGlicko(s.est, puzzle.rating, solved ? 1 : 0),
    answers: [...s.answers, { puzzleId: puzzle.id, rating: puzzle.rating, solved, themes: puzzle.themes?.filter((t) => !META_THEMES.has(t)) }],
  }
}

export function isFinished(s: PlacementState): boolean {
  return s.answers.length >= PLACEMENT_QUESTIONS
}

export function placementResult(s: PlacementState) {
  const rating = Math.round(s.est.rating - PUZZLE_OFFSET)
  return { puzzleRating: Math.round(s.est.rating), rating, level: levelForRating(rating) }
}

/** Temas que no dicen nada como «fuerte en…» (la fase de la partida). */
const PHASE_THEMES = new Set(['opening', 'middlegame', 'endgame'])

export interface PlacementReport {
  rating: number
  /** Margen probable (±) del rating: con 12 preguntas la estimación no es exacta (M-09). */
  margin: number
  level: (typeof LEVELS)[number]
  /** Niveles que caben en el margen: si son dos, el resultado está en la frontera. */
  low: (typeof LEVELS)[number]
  high: (typeof LEVELS)[number]
  solved: number
  /** Temas resueltos (sin fallos) y fallados, de más a menos frecuentes, ya en español. */
  strong: string[]
  weak: string[]
  /** Temas fallados (ids de Lichess), para recomendar la primera lección. */
  weakIds: string[]
}

/** Resultado explicado (M-09): rating con margen, niveles posibles y temas acertados/fallados. */
export function placementReport(s: PlacementState): PlacementReport {
  const r = placementResult(s)
  const margin = Math.max(80, Math.min(300, Math.round(s.est.rd / 10) * 10))
  const tally = new Map<string, { ok: number; ko: number }>()
  for (const a of s.answers)
    for (const t of a.themes ?? []) {
      if (PHASE_THEMES.has(t) || META_THEMES.has(t)) continue
      const x = tally.get(t) ?? { ok: 0, ko: 0 }
      if (a.solved) x.ok++
      else x.ko++
      tally.set(t, x)
    }
  const entries = [...tally.entries()]
  const weakIds = entries.filter(([, x]) => x.ko > 0 && x.ko >= x.ok).sort((a, b) => b[1].ko - a[1].ko).map(([t]) => t)
  const strong = entries.filter(([, x]) => x.ok >= 1 && x.ko === 0).sort((a, b) => b[1].ok - a[1].ok).map(([t]) => themeName(t))
  return {
    rating: r.rating,
    margin,
    level: r.level,
    low: levelForRating(r.rating - margin),
    high: levelForRating(r.rating + margin),
    solved: s.answers.filter((a) => a.solved).length,
    strong: strong.slice(0, 3),
    weak: weakIds.slice(0, 3).map(themeName),
    weakIds,
  }
}
