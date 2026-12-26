import { PILLAR_NAMES, type Pillar, type Weakness } from './insights.ts'
import { themeName } from './puzzles.ts'
import { t } from '../i18n/index.ts'
import { fitsSpec, type GameSpec, type PlayedGame } from './pace.ts'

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
  due: { puzzle: number; opening: number; mistake: number; lesson?: number; convert?: number }
  /** Lecciones terminadas. */
  done: Set<string>
  /** Lecciones con contenido ya escrito. */
  available: Set<string>
  curriculum: CurriculumItem[]
  hasRepertoire: boolean
  reviewedGames: number
  /** Partidas importadas (de una cuenta conectada o de un PGN), analizadas o no. */
  importedGames?: number
  /** Cuentas de Lichess/Chess.com enlazadas: con alguna, no se invita a conectar (JQ-030). */
  linkedAccounts?: number
  /** Lecciones de aperturas (`APE`) de las opciones de repertorio elegidas, en orden. */
  openingLessons?: { id: string; title: string }[]
  /** Líneas del repertorio que aún no se han aprendido nunca (sin tarjetas, M-06). */
  unlearnedLines?: number
  /** Repaso exprés del nivel anterior (M-10): lecciones clave pendientes, en orden. Vacío si no toca. */
  express?: { id: string; title: string }[]
}

/**
 * Repaso exprés (M-10): lecciones clave del nivel anterior que da por sabidas cada nivel. Se proponen a quien
 * entra directamente en un nivel 2+ (por la prueba o por sus partidas), una al día, hasta terminarlas.
 */
export const EXPRESS_REVIEW: Record<number, string[]> = {
  2: ['N1-TAC-02', 'N1-TAC-05', 'N1-TAC-08', 'N1-CAL-03', 'N1-FIN-03', 'N1-FIN-06'],
  3: ['N2-TAC-01', 'N2-TAC-02', 'N2-CAL-01', 'N2-FIN-01', 'N2-EST-04', 'N2-ANA-01'],
  4: ['N3-TAC-03', 'N3-CAL-01', 'N3-FIN-08', 'N3-FIN-09', 'N3-EST-01', 'N3-ANA-02'],
  5: ['N4-TAC-03', 'N4-CAL-04', 'N4-FIN-04', 'N4-EST-01', 'N4-EST-09', 'N4-MED-06'],
}

/** Lecciones del repaso exprés que faltan para `level` (las que existen y no están hechas). */
export function expressPending(level: number, done: Set<string>, available: Set<string>): string[] {
  return (EXPRESS_REVIEW[level] ?? []).filter((id) => available.has(id) && !done.has(id))
}

/** Lecciones terminadas tras las que el plan propone elegir repertorio en Iniciación (M-08). */
export const REPERTOIRE_AFTER = 6

/** Partidas analizadas a partir de las cuales el plan deja de ser «orientativo» (M-02). */
export const RELIABLE_GAMES = 20

export interface CourseItem {
  item: CurriculumItem
  score: number
  reason: string
  /** Refuerzo: sale de un punto débil de tus partidas (no es solo la siguiente del temario). */
  weak?: boolean
}

export type TaskKind = 'mistakes' | 'convert' | 'openings' | 'learnLine' | 'review' | 'lessonReview' | 'lesson' | 'puzzles' | 'analyze' | 'repertoire' | 'vision' | 'game'

export interface PlanTask {
  kind: TaskKind
  title: string
  reason: string
  minutes: number
  count?: number
  theme?: string
  lessonId?: string
  /** Tareas `game` de un torneo: con qué reloj y modalidad (sin ella, cualquier partida vale). */
  play?: GameSpec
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
        ? t('Trabaja tu debilidad: {what}.', { what: match.label.toLowerCase() })
        : pillarSev[p]
          ? t('Refuerza {pillar}, donde fallas en tus partidas.', { pillar: PILLAR_NAMES[p].toLowerCase() })
          : t('Siguiente lección de {pillar}.', { pillar: PILLAR_NAMES[p].toLowerCase() })
      out.push({ item, score, reason, weak: !!(match || pillarSev[p]) })
    })
  }
  // Refuerzo del nivel anterior para debilidades graves.
  for (const w of weaknesses.filter((x) => x.severity >= 0.5)) {
    const item = curriculum.find(
      (c) => c.level === level - 1 && !done.has(c.id) && c.themes.some((t) => w.themes.includes(t)) && !out.some((o) => o.item.id === c.id),
    )
    if (item) out.push({ item, score: 1 + 4 * w.severity, reason: t('Repaso de base para {what}.', { what: w.label.toLowerCase() }), weak: true })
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

  // NEW-004: en N1, calentamiento de visión del tablero (un minijuego de 60 s) antes de lo demás.
  if (input.level === 1) take({ kind: 'vision', title: t('Calentamiento: visión del tablero'), reason: t('Un minijuego de 60 s para leer el tablero.'), minutes: 1 })
  if (input.due.mistake > 0) {
    const n = Math.min(input.due.mistake, Math.max(2, Math.round(M * 0.3)))
    take({ kind: 'mistakes', title: n === 1 ? t('Repasa 1 error de tus partidas') : t('Repasa {n} errores de tus partidas', { n }), reason: t('Posiciones reales donde fallaste: lo que más rinde.'), minutes: n, count: n })
  }
  // NEW-003: posiciones ganadas de tus partidas que se escaparon (mantener la ventaja 3 jugadas: un minuto cada una).
  const dc = input.due.convert ?? 0
  if (dc > 0) {
    const n = Math.min(dc, M >= 20 ? 2 : 1)
    take({
      kind: 'convert',
      title: n === 1 ? t('Remata 1 ventaja de tus partidas') : t('Remata {n} ventajas de tus partidas', { n }),
      reason: t('Ibas ganando y se escapó: mantén la ventaja 3 jugadas.'),
      minutes: n,
      count: n,
    })
  }
  if (input.due.opening > 0) {
    const n = Math.min(input.due.opening, Math.max(3, Math.round(M * 0.6)))
    take({ kind: 'openings', title: n === 1 ? t('Repasa 1 jugada de tu repertorio') : t('Repasa {n} jugadas de tu repertorio', { n }), reason: t('Toca repasarlas para no olvidarlas.'), minutes: Math.ceil(n / 3), count: n })
  }
  const dl = input.due.lesson ?? 0
  if (dl > 0) {
    const n = Math.min(dl, Math.max(2, Math.round(M * 0.3)))
    take({
      kind: 'lessonReview',
      title: n === 1 ? t('Repasa 1 ejercicio de tus lecciones') : t('Repasa {n} ejercicios de tus lecciones', { n }),
      reason: t('Lo que aprendiste vuelve justo antes de olvidarlo.'),
      minutes: Math.max(1, Math.ceil(n / 2)),
      count: n,
    })
  }
  // M-08: en Iniciación el repertorio espera a que haya algo de base (6 lecciones); antes, solo lecciones.
  if (!input.hasRepertoire && (input.level > 1 || input.done.size >= REPERTOIRE_AFTER)) {
    take({ kind: 'repertoire', title: t('Elige tu repertorio de aperturas'), reason: t('Opciones sanas para tu nivel.'), minutes: 2 })
  } else if (!input.due.opening && (input.unlearnedLines ?? 0) > 0) {
    const n = input.unlearnedLines!
    take({ kind: 'learnLine', title: t('Aprende 1 línea nueva de tu repertorio'), reason: n === 1 ? t('Te queda 1 línea por aprender.') : t('Te quedan {n} líneas por aprender.', { n }), minutes: 2 })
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
    if (base) next = { item: base, score: 0, reason: t('Repaso de base para {what}.', { what: focus.label.toLowerCase() }) }
  }
  next ??= ordered.find((c) => c.item.pillar === focus?.pillar) ?? ordered[0]
  if (next) {
    const lessonMin = M >= 10 ? 5 : 3
    if (input.available.has(next.item.id)) {
      take({ kind: 'lesson', title: t('Lección: {title}', { title: next.item.title }), reason: next.reason, minutes: lessonMin, lessonId: next.item.id })
    } else if (next.item.themes.length) {
      const n = lessonMin
      take({
        kind: 'puzzles',
        title: `${next.item.title}: ${n} puzzles`,
        reason: `${next.reason} ${t('(lección en preparación; mientras, practica su tema).')}`,
        minutes: n,
        count: n,
        theme: next.item.themes[0],
        lessonId: next.item.id,
      })
    }
  }
  // Repaso exprés del nivel anterior (M-10): una lección clave al día mientras falten.
  const ex = (input.express ?? []).find((l) => !input.done.has(l.id) && l.id !== next?.item.id)
  if (ex && left >= 3) {
    const total = EXPRESS_REVIEW[input.level]?.length ?? 0
    const k = total - (input.express ?? []).filter((l) => !input.done.has(l.id)).length + 1
    take({
      kind: 'lesson',
      title: `${t('Repaso exprés')}${total ? ` (${k}/${total})` : ''}: ${ex.title}`,
      reason: t('Base del nivel {n} que tu nivel da por sabida.', { n: input.level - 1 }),
      minutes: 3,
      lessonId: ex.id,
    })
  }
  // Lección de aperturas de tu repertorio, si queda tiempo tras la del curso.
  const ape = (input.openingLessons ?? []).find((l) => !input.done.has(l.id) && input.available.has(l.id))
  if (ape && left >= 3) {
    take({ kind: 'lesson', title: t('Apertura: {title}', { title: ape.title }), reason: t('Ideas, planes y trampas de tu repertorio.'), minutes: 3, lessonId: ape.id })
  }
  if (input.due.puzzle > 0 && left > 1) {
    const n = Math.min(input.due.puzzle, Math.max(2, Math.round(left / 3)))
    take({ kind: 'review', title: n === 1 ? t('Repasa 1 puzzle fallado') : t('Repasa {n} puzzles fallados', { n }), reason: t('Para que no se te olvide.'), minutes: n, count: n })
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
      title: theme
  ? n === 1 ? t('1 puzzle de {theme}', { theme: themeName(theme).toLowerCase() }) : t('{n} puzzles de {theme}', { n, theme: themeName(theme).toLowerCase() })
  : n === 1 ? t('1 puzzle a tu nivel') : t('{n} puzzles a tu nivel', { n }),
      reason: focus ? t('Tu punto débil: {what}.', { what: focus.label.toLowerCase() }) : t('Táctica variada a tu nivel.'),
      minutes: n,
      count: n,
      theme,
    })
  }
  if (input.reviewedGames === 0) {
    const n = input.importedGames ?? 0
    tasks.push({
      kind: 'analyze',
      title: t('Analiza tus partidas'),
      reason: n
        ? n === 1 ? t('Ya tienes 1 partida: analízala para personalizar el plan.') : t('Ya tienes {n} partidas: analízalas para personalizar el plan.', { n })
        : input.linkedAccounts
          ? t('Ya estás conectado: cuando juegues partidas, las analizamos para personalizar el plan.')
          : t('Conecta Lichess o Chess.com y analiza tus partidas para personalizar el plan.'),
      minutes: 0,
    })
  }
  return { tasks, focus, minutes: M - left }
}

/**
 * Plan fijo del día (M-11): se guarda al generarlo y no cambia hasta el día siguiente (o si cambian el nivel o la
 * duración). Sus tareas se marcan con lo que se ha hecho hoy.
 */
export interface DayPlan {
  day: string
  level: number
  minutes: number
  plan: DailyPlan
  /** Torneo que se prepara con este plan (id y fecha). */
  prep?: string
}

/** Lo hecho hoy: eventos de XP del día, lecciones terminadas, repertorio y partidas analizadas. */
export interface DayActivity {
  events: { source: string; ref?: string }[]
  done: Set<string>
  hasRepertoire: boolean
  reviewedGames: number
  /** Partidas jugadas hoy, en Jaque o fuera. */
  gamesToday?: number
  /** Las mismas, con su ritmo y modalidad. */
  games?: PlayedGame[]
}

export interface TaskProgress {
  done: number
  total: number
  complete: boolean
}

/** Qué evento de XP cuenta para cada tipo de tarea. */
const POOL: Partial<Record<TaskKind, (e: { source: string; ref?: string }) => boolean>> = {
  puzzles: (e) => e.source === 'puzzle',
  review: (e) => e.source === 'review' && !e.ref?.startsWith('lesson:'),
  lessonReview: (e) => e.source === 'review' && !!e.ref?.startsWith('lesson:'),
  mistakes: (e) => e.source === 'mistake' && !e.ref?.startsWith('convert:'),
  convert: (e) => e.source === 'mistake' && !!e.ref?.startsWith('convert:'),
  openings: (e) => e.source === 'opening',
  learnLine: (e) => e.source === 'opening',
  vision: (e) => e.source === 'vision',
}

/** Cuánto lleva cada tarea; dos tareas del mismo tipo se reparten los eventos por orden (no cuentan dos veces). */
export function planProgress(tasks: PlanTask[], a: DayActivity): TaskProgress[] {
  const used = new Map<TaskKind | 'opening', number>()
  return tasks.map((t) => {
    let done = 0
    let total = 1
    if (t.kind === 'lesson') done = t.lessonId && a.done.has(t.lessonId) ? 1 : 0
    else if (t.kind === 'repertoire') done = a.hasRepertoire ? 1 : 0
    else if (t.kind === 'game' && t.play) {
      const spec = t.play
      total = t.count ?? 1
      const have = spec.opening ? a.events.filter((e) => e.source === 'practice' && e.ref?.startsWith('start960:')) : (a.games ?? []).filter((g) => fitsSpec(g, spec))
      done = Math.min(total, have.length)
    } else if (t.kind === 'game') done = a.gamesToday ? 1 : 0
    else if (t.kind === 'analyze') done = a.reviewedGames > 0 ? 1 : 0
    else {
      const match = POOL[t.kind]!
      // Las tareas de aperturas cuentan líneas repasadas (unas 3 jugadas por línea).
      total = t.kind === 'openings' ? Math.max(1, t.minutes) : t.kind === 'learnLine' ? 1 : Math.max(1, t.count ?? 1)
      const key = t.kind === 'learnLine' ? 'openings' : t.kind
      const have = a.events.filter(match).length - (used.get(key) ?? 0)
      done = Math.max(0, Math.min(total, have))
      used.set(key, (used.get(key) ?? 0) + done)
    }
    return { done, total, complete: done >= total }
  })
}

/** El plan está terminado cuando lo están todas sus tareas con tiempo (analizar partidas es opcional). */
export function planComplete(tasks: PlanTask[], progress: TaskProgress[]): boolean {
  const req = tasks.map((t, i) => [t, progress[i]] as const).filter(([t]) => t.kind !== 'analyze')
  return req.length > 0 && req.every(([, p]) => p.complete)
}

/** Primera tarea pendiente (sin contar `skipLesson`, la lección que se acaba de terminar). */
export function nextTask(tasks: PlanTask[], progress: TaskProgress[], skipLesson?: string): PlanTask | undefined {
  return tasks.find((t, i) => !progress[i]?.complete && t.kind !== 'analyze' && !(t.kind === 'lesson' && t.lessonId === skipLesson))
}

/** ¿Sirve el plan guardado para hoy? Solo si es de hoy, del mismo nivel, de la misma duración y para el mismo torneo. */
export function samePlanDay(saved: DayPlan | null, day: string, level: number, minutes: number, prep?: string): saved is DayPlan {
  return !!saved && saved.day === day && saved.level === level && saved.minutes === minutes && saved.prep === prep
}

const sameTask = (a: PlanTask, b: PlanTask) => a.kind === b.kind && (a.kind !== 'lesson' || a.lessonId === b.lessonId)

/**
 * Rehacer el plan a mitad del día (cambió el nivel, la duración o los ajustes) sin perder lo hecho (JQ-016):
 * si el plan de hoy ya estaba terminado, se queda tal cual; si no, se conservan las tareas empezadas o hechas y se
 * completan con las del plan nuevo que no estén ya, hasta llenar sus minutos. Las tareas sin empezar se sustituyen.
 */
export function carryOverPlan(old: DailyPlan, oldProgress: TaskProgress[], fresh: DailyPlan): DailyPlan {
  if (planComplete(old.tasks, oldProgress)) return old
  const kept = old.tasks.filter((_, i) => (oldProgress[i]?.done ?? 0) > 0)
  if (kept.length === 0) return fresh
  let minutes = kept.reduce((a, t) => a + t.minutes, 0)
  const tasks = [...kept]
  for (const t of fresh.tasks) {
    if (tasks.some((k) => sameTask(k, t))) continue
    if (t.kind !== 'analyze' && minutes + t.minutes > fresh.minutes) continue
    tasks.push(t)
    if (t.kind !== 'analyze') minutes += t.minutes
  }
  return { ...fresh, tasks }
}
