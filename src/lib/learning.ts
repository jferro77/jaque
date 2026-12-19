import type { CurriculumItem } from './plan.ts'
import { META_THEMES } from './puzzles.ts'

/** Progreso de aprendizaje (M-14): rating de puzzles, temas dominados y mapa de lecciones. Lógica pura. */

export interface AttemptLike {
  at: number
  solved: boolean
  ratingAfter: number
  themes?: string[]
}

export interface RatingCurve {
  points: { at: number; rating: number }[]
  current: number
  /** Cambio en los últimos 30 días (null si no hay intentos anteriores a esa ventana ni dentro de ella). */
  delta30: number | null
}

const DAY = 86_400_000

/** Evolución del rating de puzzles, con como mucho `max` puntos (se toma uno de cada tramo, siempre el último). */
export function ratingCurve(attempts: AttemptLike[], now = Date.now(), max = 60): RatingCurve | null {
  if (!attempts.length) return null
  const sorted = [...attempts].sort((a, b) => a.at - b.at)
  const step = Math.max(1, Math.ceil(sorted.length / max))
  const points = sorted.filter((_, i) => i % step === 0 || i === sorted.length - 1).map((a) => ({ at: a.at, rating: Math.round(a.ratingAfter) }))
  const current = Math.round(sorted[sorted.length - 1].ratingAfter)
  const before = sorted.filter((a) => a.at < now - 30 * DAY).at(-1)
  const firstIn = sorted.find((a) => a.at >= now - 30 * DAY)
  const ref = before?.ratingAfter ?? firstIn?.ratingAfter
  return { points, current, delta30: ref === undefined || (!before && sorted.length < 2) ? null : current - Math.round(ref) }
}

export interface ThemeStat {
  theme: string
  solved: number
  total: number
}

/** Mínimo de intentos de un tema para opinar, y acierto para darlo por dominado. */
export const MASTERY = { minAttempts: 6, rate: 0.75 }

/** Temas por acierto: dominados (≥75 % con ≥6 intentos) y en camino (con intentos suficientes, por debajo). */
export function themeMastery(attempts: AttemptLike[]): { mastered: ThemeStat[]; learning: ThemeStat[] } {
  const by = new Map<string, ThemeStat>()
  for (const a of attempts)
    for (const t of a.themes ?? []) {
      if (META_THEMES.has(t)) continue
      const s = by.get(t) ?? { theme: t, solved: 0, total: 0 }
      s.total++
      if (a.solved) s.solved++
      by.set(t, s)
    }
  const enough = [...by.values()].filter((s) => s.total >= MASTERY.minAttempts)
  const rate = (s: ThemeStat) => s.solved / s.total
  return {
    mastered: enough.filter((s) => rate(s) >= MASTERY.rate).sort((a, b) => rate(b) - rate(a) || b.total - a.total),
    learning: enough.filter((s) => rate(s) < MASTERY.rate).sort((a, b) => rate(b) - rate(a)),
  }
}

/** MEJ-002: el tema con peor acierto entre los que tienen intentos suficientes (null si aún no hay ninguno). */
export function weakestTheme(attempts: AttemptLike[]): ThemeStat | null {
  const { mastered, learning } = themeMastery(attempts)
  const all = [...learning, ...mastered]
  if (!all.length) return null
  return all.reduce((w, s) => (s.solved / s.total < w.solved / w.total || (s.solved / s.total === w.solved / w.total && s.total > w.total) ? s : w))
}

/** MEJ-005: la lección que enseña un tema de puzzle (la de nivel más bajo que lo practica; null si ninguna). */
export function lessonForTheme<L extends { id: string; level: number; puzzleThemes?: string[] }>(lessons: L[], theme: string): L | null {
  let best: L | null = null
  for (const l of lessons) if (l.puzzleThemes?.includes(theme) && (!best || l.level < best.level || (l.level === best.level && l.id < best.id))) best = l
  return best
}

export interface MapCell {
  pillar: string
  done: number
  total: number
}

/** Lecciones hechas por nivel y pilar (solo las que ya tienen contenido). */
export function lessonMap(curriculum: CurriculumItem[], done: Set<string>, available: Set<string>, pillars: string[]): { level: number; cells: MapCell[] }[] {
  const levels = [...new Set(curriculum.map((c) => c.level))].sort((a, b) => a - b)
  return levels.map((level) => ({
    level,
    cells: pillars.map((pillar) => {
      const items = curriculum.filter((c) => c.level === level && c.pillar === pillar && available.has(c.id))
      return { pillar, done: items.filter((c) => done.has(c.id)).length, total: items.length }
    }),
  }))
}
