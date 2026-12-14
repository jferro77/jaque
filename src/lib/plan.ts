import { PILLAR_NAMES, type Pillar, type Weakness } from './insights.ts'
import { themeName } from './puzzles.ts'

/**
 * Plan diario y curso adaptado. El núcleo del curso no cambia: solo el orden y el peso de los pilares,
 * que se ajustan con los ajustes del usuario y con las debilidades detectadas en sus partidas.
 */

/** Lección del temario (src/content/curriculum.json, generado desde docs/curriculum.md). */
export interface CurriculumItem {
  id: string
  level: number
  pillar: string
  title: string
  themes: string[]
}

export interface PlanSettings {
  /** Duración de la sesión diaria. */
  minutes: 5 | 10 | 20
  /** Peso relativo de cada pilar (0,5–2; 1 = normal). */
  weights: Record<Pillar, number>
}

export const DEFAULT_PLAN_SETTINGS: PlanSettings = {
  minutes: 10,
  weights: { TAC: 1, CAL: 1, FIN: 1, EST: 1, MED: 1, ANA: 1 },
}

export interface PlanInput {
  level: number
  settings: PlanSettings
  weaknesses: Weakness[]
  due: { puzzle: number; opening: number; mistake: number }
  /** Lecciones terminadas. */
  done: Set<string>
  /** Lecciones con contenido ya escrito. */
  available: Set<string>
  curriculum: CurriculumItem[]
  hasRepertoire: boolean
  reviewedGames: number
  /** Partidas importadas (de una cuenta conectada o de un PGN), analizadas o no. */
  importedGames?: number
  /** Lecciones de aperturas (`APE`) de las opciones de repertorio elegidas, en orden. */
  openingLessons?: { id: string; title: string }[]
}

export interface CourseItem {
  item: CurriculumItem
  score: number
  reason: string
}

export type TaskKind = 'mistakes' | 'openings' | 'review' | 'lesson' | 'puzzles' | 'analyze' | 'repertoire'

export interface PlanTask {
  kind: TaskKind
  title: string
  reason: string
  minutes: number
  count?: number
  theme?: string
  lessonId?: string
}

export interface DailyPlan {
  tasks: PlanTask[]
  focus?: Weakness
  minutes: number
}

const clampW = (w: number) => Math.max(0.5, Math.min(2, w))

/**
 * Orden recomendado de las próximas lecciones: por pilar se respetan los prerrequisitos (las 3 primeras
 * pendientes de tu nivel); el pilar sube si pesa más o si tus partidas muestran una debilidad en él.
 * También entran lecciones del nivel anterior que tratan justo tus debilidades graves (refuerzo).
 */
export function courseOrder(input: PlanInput, limit = 8): CourseItem[] {
  const { level, settings, weaknesses, done, curriculum } = input
  const pillarSev: Partial<Record<Pillar, number>> = {}
  for (const w of weaknesses) pillarSev[w.pillar] = Math.max(pillarSev[w.pillar] ?? 0, w.severity)
  const themeSev = new Map<string, Weakness>()
  for (const w of weaknesses) for (const t of w.themes) if (!themeSev.has(t)) themeSev.set(t, w)

  const out: CourseItem[] = []
  const pillars = Object.keys(PILLAR_NAMES) as Pillar[]
  for (const p of pillars) {
    // Las 3 primeras pendientes del pilar, más las que traten un tema débil (se adelantan).
    const pending = curriculum
      .filter((c) => c.level === level && c.pillar === p && !done.has(c.id))
      .filter((c, i) => i < 3 || c.themes.some((t) => themeSev.has(t)))
    pending.forEach((item, i) => {
      const pos = Math.min(i, 3)
      const w = clampW(settings.weights[p] ?? 1)
      const match = item.themes.map((t) => themeSev.get(t)).find(Boolean)
      const score = w * (1 + 2 * (pillarSev[p] ?? 0)) + (match ? 2 * match.severity : 0) - 0.3 * pos
      const reason = match
        ? `Trabaja tu debilidad: ${match.label.toLowerCase()}.`
        : pillarSev[p]
          ? `Refuerza ${PILLAR_NAMES[p].toLowerCase()}, donde fallas en tus partidas.`
          : `Siguiente lección de ${PILLAR_NAMES[p].toLowerCase()}.`
      out.push({ item, score, reason })
    })
  }
  // Refuerzo del nivel anterior para debilidades graves.
  for (const w of weaknesses.filter((x) => x.severity >= 0.5)) {
    const item = curriculum.find(
      (c) => c.level === level - 1 && !done.has(c.id) && c.themes.some((t) => w.themes.includes(t)) && !out.some((o) => o.item.id === c.id),
    )
    if (item) out.push({ item, score: 1 + 4 * w.severity, reason: `Repaso de base para ${w.label.toLowerCase()}.` })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit)
}

/** Plan del día ajustado a la duración elegida. */
export function dailyPlan(input: PlanInput): DailyPlan {
  const M: number = input.settings.minutes
  let left = M
  const tasks: PlanTask[] = []
  const focus = input.weaknesses[0]
  const take = (t: PlanTask) => {
    if (left <= 0 || t.minutes <= 0) return
    t.minutes = Math.min(t.minutes, left)
    left -= t.minutes
    tasks.push(t)
  }

  if (input.due.mistake > 0) {
    const n = Math.min(input.due.mistake, Math.max(2, Math.round(M * 0.3)))
    take({ kind: 'mistakes', title: n === 1 ? 'Repasa 1 error de tus partidas' : `Repasa ${n} errores de tus partidas`, reason: 'Posiciones reales donde fallaste: lo que más rinde.', minutes: n, count: n })
  }
  if (input.due.opening > 0) {
    const n = Math.min(input.due.opening, Math.max(3, Math.round(M * 0.6)))
    take({ kind: 'openings', title: `Repasa ${n} jugadas de tu repertorio`, reason: 'Toca repasarlas para no olvidarlas.', minutes: Math.ceil(n / 3), count: n })
  }
  if (!input.hasRepertoire) {
    take({ kind: 'repertoire', title: 'Elige tu repertorio de aperturas', reason: 'Opciones sanas para tu nivel.', minutes: 2 })
  }
  // La lección del día acompaña al foco: primero una de sus temas, luego una de su pilar.
  const ordered = courseOrder(input, Infinity)
  const onTheme = (c: CurriculumItem) => !!focus && c.themes.some((t) => focus.themes.includes(t))
  let next: CourseItem | undefined = ordered.find((c) => onTheme(c.item))
  // Si tu nivel no tiene ninguna de ese tema, se repasa la base: una lección de un nivel anterior.
  if (!next && focus) {
    const base = input.curriculum
      .filter((c) => c.level < input.level && onTheme(c) && !input.done.has(c.id) && input.available.has(c.id))
      .sort((a, b) => b.level - a.level)[0]
    if (base) next = { item: base, score: 0, reason: `Repaso de base para ${focus.label.toLowerCase()}.` }
  }
  next ??= ordered.find((c) => c.item.pillar === focus?.pillar) ?? ordered[0]
  if (next) {
    const lessonMin = M >= 10 ? 5 : 3
    if (input.available.has(next.item.id)) {
      take({ kind: 'lesson', title: `Lección: ${next.item.title}`, reason: next.reason, minutes: lessonMin, lessonId: next.item.id })
    } else if (next.item.themes.length) {
      const n = lessonMin
      take({
        kind: 'puzzles',
        title: `${next.item.title}: ${n} puzzles`,
        reason: `${next.reason} (lección en preparación; mientras, practica su tema).`,
        minutes: n,
        count: n,
        theme: next.item.themes[0],
        lessonId: next.item.id,
      })
    }
  }
  // Lección de aperturas de tu repertorio, si queda tiempo tras la del curso.
  const ape = (input.openingLessons ?? []).find((l) => !input.done.has(l.id) && input.available.has(l.id))
  if (ape && left >= 3) {
    take({ kind: 'lesson', title: `Apertura: ${ape.title}`, reason: 'Ideas, planes y trampas de tu repertorio.', minutes: 3, lessonId: ape.id })
  }
  if (input.due.puzzle > 0 && left > 1) {
    const n = Math.min(input.due.puzzle, Math.max(2, Math.round(left / 3)))
    take({ kind: 'review', title: n === 1 ? 'Repasa 1 puzzle fallado' : `Repasa ${n} puzzles fallados`, reason: 'Repetición espaciada (FSRS).', minutes: n, count: n })
  }
  // Un minuto suelto no merece tarea propia: se suma a la última de puzzles.
  const lastPuzzles = tasks.findLast((t) => t.kind === 'puzzles' || t.kind === 'review')
  if (left === 1 && lastPuzzles) {
    lastPuzzles.minutes++
    lastPuzzles.count = (lastPuzzles.count ?? 0) + 1
    lastPuzzles.title = lastPuzzles.title.replace(/\d+ (puzzles|errores)/, (_, w) => `${lastPuzzles.count} ${w}`)
    left = 0
  }
  if (left > 0) {
    const theme = focus?.themes[0]
    const n = left
    take({
      kind: 'puzzles',
      title: `${n} ${n === 1 ? 'puzzle' : 'puzzles'} ${theme ? `de ${themeName(theme).toLowerCase()}` : 'a tu nivel'}`,
      reason: focus ? `Tu punto débil: ${focus.label.toLowerCase()}.` : 'Táctica variada a tu nivel.',
      minutes: n,
      count: n,
      theme,
    })
  }
  if (input.reviewedGames === 0) {
    const n = input.importedGames ?? 0
    tasks.push({
      kind: 'analyze',
      title: 'Analiza tus partidas',
      reason: n
        ? `Ya tienes ${n} ${n === 1 ? 'partida' : 'partidas'}: analízalas para personalizar el plan.`
        : 'Conecta Lichess o Chess.com y analiza tus partidas para personalizar el plan.',
      minutes: 0,
    })
  }
  return { tasks, focus, minutes: M - left }
}
