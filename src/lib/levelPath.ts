/**
 * Ruta del nivel (NEW-005): requisitos medibles para dar un nivel por completado («para subir a N3 te falta…»).
 * Los umbrales son datos (`LEVEL_PATH`): se ajustan aquí sin tocar la lógica. No bloquean nada: solo orientan.
 */

export type ReqId = 'lessons' | 'practices' | 'puzzles' | 'games' | 'repertoire'

export interface LevelReq {
  id: ReqId
  /**
   * `lessons` y `practices`: proporción (0..1) de las del nivel; `puzzles`: rating; `games`: partidas analizadas;
   * `repertoire`: líneas del repertorio aprendidas (como mucho, las que tenga tu repertorio).
   */
  target: number
}

export const LEVEL_PATH: Record<number, LevelReq[]> = {
  1: [
    { id: 'lessons', target: 0.8 },
    { id: 'practices', target: 0.8 },
    { id: 'puzzles', target: 800 },
    { id: 'games', target: 3 },
  ],
  2: [
    { id: 'lessons', target: 0.8 },
    { id: 'practices', target: 0.8 },
    { id: 'puzzles', target: 1200 },
    { id: 'games', target: 10 },
    { id: 'repertoire', target: 3 },
  ],
  3: [
    { id: 'lessons', target: 0.8 },
    { id: 'practices', target: 0.8 },
    { id: 'puzzles', target: 1600 },
    { id: 'games', target: 20 },
    { id: 'repertoire', target: 5 },
  ],
  4: [
    { id: 'lessons', target: 0.8 },
    { id: 'practices', target: 0.8 },
    { id: 'puzzles', target: 2000 },
    { id: 'games', target: 30 },
    { id: 'repertoire', target: 8 },
  ],
  5: [
    { id: 'lessons', target: 0.8 },
    { id: 'practices', target: 0.8 },
    { id: 'puzzles', target: 2200 },
    { id: 'games', target: 40 },
    { id: 'repertoire', target: 10 },
  ],
}

export interface PathInput {
  level: number
  /** Lecciones del nivel con contenido y cuántas has terminado. */
  lessons: { done: number; total: number }
  /** Prácticas jugables (NEW-002) del nivel y cuántas has superado. */
  practices: { done: number; total: number }
  /** Rating de puzzles; `provisional` mientras no es fiable (no cuenta como cumplido). */
  puzzle: { rating: number; provisional: boolean }
  gamesAnalyzed: number
  /** Líneas del repertorio aprendidas y las que tiene tu repertorio. */
  repertoire: { learned: number; total: number }
}

export interface ReqProgress {
  id: ReqId
  /** Lo que llevas y lo que hace falta (en la unidad del requisito: lecciones, rating, partidas…). */
  value: number
  goal: number
  /** 0..1 para el anillo. */
  ratio: number
  met: boolean
  /** Rating de puzzles aún provisional: no se juzga. */
  provisional?: boolean
}

export interface PathProgress {
  level: number
  reqs: ReqProgress[]
  met: number
  complete: boolean
  /** Primer requisito sin cumplir (al que conviene ir). */
  next?: ReqProgress
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

function progressOf(r: LevelReq, s: PathInput): ReqProgress | null {
  switch (r.id) {
    case 'lessons':
    case 'practices': {
      const { done, total } = s[r.id]
      if (!total) return null
      const goal = Math.max(1, Math.ceil(r.target * total))
      return { id: r.id, value: done, goal, ratio: clamp01(done / goal), met: done >= goal }
    }
    case 'puzzles': {
      const v = Math.round(s.puzzle.rating)
      // El anillo arranca en el mínimo del nivel anterior (400 por debajo): de 0 a 800 no dice nada.
      const from = r.target - 400
      return { id: r.id, value: v, goal: r.target, ratio: s.puzzle.provisional ? 0 : clamp01((v - from) / (r.target - from)), met: !s.puzzle.provisional && v >= r.target, ...(s.puzzle.provisional && { provisional: true }) }
    }
    case 'games':
      return { id: r.id, value: s.gamesAnalyzed, goal: r.target, ratio: clamp01(s.gamesAnalyzed / r.target), met: s.gamesAnalyzed >= r.target }
    case 'repertoire': {
      const goal = s.repertoire.total > 0 ? Math.min(r.target, s.repertoire.total) : r.target
      return { id: r.id, value: s.repertoire.learned, goal, ratio: clamp01(s.repertoire.learned / goal), met: s.repertoire.learned >= goal }
    }
  }
}

/** Progreso de la ruta del nivel `s.level`: requisitos que aplican (sin prácticas si el nivel no tiene), en orden. */
export function levelPath(s: PathInput, path: Record<number, LevelReq[]> = LEVEL_PATH): PathProgress {
  const reqs = (path[s.level] ?? []).map((r) => progressOf(r, s)).filter((r): r is ReqProgress => !!r)
  const met = reqs.filter((r) => r.met).length
  return { level: s.level, reqs, met, complete: reqs.length > 0 && met === reqs.length, next: reqs.find((r) => !r.met) }
}
