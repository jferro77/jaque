import type { PuzzleAttempt, XpEvent } from './db'
import type { SrsCard } from './srs'

/** MEJ-007: lo concreto que has conseguido hoy, para el resumen al terminar el plan. */
export interface DaySummary {
  /** Cambio del rating de puzzles hoy (null si no hubo puzzles con rating). */
  rating: number | null
  puzzles: number
  /** Errores de tus partidas resueltos en el repaso. */
  mistakes: number
  /** Líneas de repertorio estudiadas por primera vez. */
  lines: number
  lessons: number
}

/**
 * `attempts`: todos los intentos de puzzles con rating; `events`: XP de hoy; `openingCards`: tarjetas de aperturas.
 * `dayStart` es el inicio del día local en ms.
 */
export function daySummary(attempts: PuzzleAttempt[], events: XpEvent[], openingCards: SrsCard[], dayStart: number): DaySummary {
  const sorted = [...attempts].sort((a, b) => a.at - b.at)
  const today = sorted.filter((a) => a.at >= dayStart)
  const before = sorted.filter((a) => a.at < dayStart).at(-1)
  const rating = today.length && before ? Math.round(today.at(-1)!.ratingAfter - before.ratingAfter) : null
  const firstStudied = (c: SrsCard) => c.card.reps === 1 && !!c.card.last_review && new Date(c.card.last_review).getTime() >= dayStart
  return {
    rating,
    puzzles: events.filter((e) => e.source === 'puzzle' || e.source === 'review').length,
    mistakes: events.filter((e) => e.source === 'mistake' && e.ref?.endsWith(':ok')).length,
    lines: new Set(openingCards.filter(firstStudied).map((c) => c.ref)).size,
    lessons: events.filter((e) => e.source === 'lesson').length,
  }
}
