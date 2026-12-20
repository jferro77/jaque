import { dayKey } from './xp.ts'
import { META_THEMES } from './puzzles.ts'

/**
 * NEW-013 · Retos semanales temáticos (lógica pura). Cada lunes, un tema elegido de forma determinista según tu punto
 * débil (Insights o `themeMastery`); sin datos, rota por pilares. Cuatro misiones de actividades distintas (no de XP):
 * una lección del tema, 15 puzzles del tema, una práctica jugable o un «Remata tu ventaja» y una partida contra el
 * entrenador. Van dentro del plan diario como tareas sugeridas; no cuentan para terminar el plan ni para la racha.
 * El progreso se deriva de datos que ya se sincronizan y entran en la copia; al completarlo, una medalla de temporada.
 */

/** Temas que pueden protagonizar una semana: con puzzles de sobra y lecciones en el temario. Pilar para la rotación. */
export const WEEKLY_THEMES: { theme: string; pillar: string }[] = [
  { theme: 'fork', pillar: 'TAC' },
  { theme: 'pin', pillar: 'TAC' },
  { theme: 'hangingPiece', pillar: 'TAC' },
  { theme: 'skewer', pillar: 'TAC' },
  { theme: 'discoveredAttack', pillar: 'TAC' },
  { theme: 'mateIn2', pillar: 'CAL' },
  { theme: 'backRankMate', pillar: 'CAL' },
  { theme: 'sacrifice', pillar: 'CAL' },
  { theme: 'deflection', pillar: 'CAL' },
  { theme: 'pawnEndgame', pillar: 'FIN' },
  { theme: 'rookEndgame', pillar: 'FIN' },
  { theme: 'promotion', pillar: 'FIN' },
  { theme: 'kingsideAttack', pillar: 'MED' },
  { theme: 'attackingF2F7', pillar: 'MED' },
  { theme: 'exposedKing', pillar: 'MED' },
  { theme: 'defensiveMove', pillar: 'EST' },
  { theme: 'trappedPiece', pillar: 'EST' },
  { theme: 'quietMove', pillar: 'EST' },
]
const ROTATION = ['TAC', 'CAL', 'FIN', 'MED', 'EST']
const BY_THEME = new Map(WEEKLY_THEMES.map((w) => [w.theme, w]))

export const pillarOfTheme = (theme: string) => BY_THEME.get(theme)?.pillar ?? 'TAC'

/** Puzzles del tema que pide la misión. */
export const WEEKLY_PUZZLES = 15

/** Lunes (local) de la semana de `d`, a las 00:00. */
export function weekStart(d = new Date()): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7))
  return s
}

/** Clave de la semana: el día de su lunes (AAAA-MM-DD). */
export const weekKey = (d = new Date()) => dayKey(weekStart(d))

/** Número de semana desde una época fija (lunes 2024-01-01): base de la rotación. */
export function weekIndex(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2024, 0, 1)) / (7 * 864e5))
}

export interface ThemeRate {
  theme: string
  solved: number
  total: number
}

export interface PickInput {
  week: string
  /** Debilidades de tus partidas (Insights), de más a menos grave. */
  weaknesses: { themes: string[] }[]
  /** Temas de puzzles con intentos suficientes y por debajo del dominio (`themeMastery().learning`). */
  learning: ThemeRate[]
  /** Tema de la semana anterior: no se repite dos semanas seguidas. */
  prev?: string
}

export interface WeeklyPick {
  theme: string
  /** `weak`: sale de tu punto débil; `rotation`: rotación por pilares (sin datos). */
  why: 'weak' | 'rotation'
}

/** Tema de la semana: el de tu debilidad más grave que esté en el catálogo; si no, el peor de tus puzzles; si no, rotación. */
export function pickWeeklyTheme(input: PickInput): WeeklyPick {
  const ok = (t: string) => BY_THEME.has(t) && t !== input.prev && !META_THEMES.has(t)
  for (const w of input.weaknesses) {
    const t = w.themes.find(ok)
    if (t) return { theme: t, why: 'weak' }
  }
  const worst = [...input.learning].filter((s) => ok(s.theme) && s.total > 0).sort((a, b) => a.solved / a.total - b.solved / b.total || b.total - a.total)[0]
  if (worst) return { theme: worst.theme, why: 'weak' }
  const i = weekIndex(input.week)
  const pillar = ROTATION[((i % ROTATION.length) + ROTATION.length) % ROTATION.length]
  const list = WEEKLY_THEMES.filter((w) => w.pillar === pillar)
  const round = Math.floor(i / ROTATION.length)
  for (let k = 0; k < list.length; k++) {
    const c = list[(((round + k) % list.length) + list.length) % list.length].theme
    if (c !== input.prev) return { theme: c, why: 'rotation' }
  }
  return { theme: list[0].theme, why: 'rotation' }
}

export interface LessonRef {
  id: string
  level: number
  pillar: string
  title: string
  themes: string[]
}

/**
 * Lección del tema para la misión: una pendiente (con contenido) que trate el tema, la de nivel más cercano al tuyo
 * (antes las de tu nivel o inferiores); si no queda ninguna, una pendiente del mismo pilar en tu nivel. Null si nada.
 */
export function weeklyLesson(theme: string, level: number, curriculum: LessonRef[], available: Set<string>, done: Set<string>): LessonRef | null {
  const pending = curriculum.filter((c) => available.has(c.id) && !done.has(c.id))
  const dist = (c: LessonRef) => (c.level <= level ? level - c.level : 10 + c.level - level)
  const byDist = (a: LessonRef, b: LessonRef) => dist(a) - dist(b) || a.id.localeCompare(b.id)
  const onTheme = pending.filter((c) => c.themes.includes(theme)).sort(byDist)
  if (onTheme[0]) return onTheme[0]
  const pillar = pillarOfTheme(theme)
  return pending.filter((c) => c.pillar === pillar && c.level <= level).sort(byDist)[0] ?? null
}

export interface PracticeRef {
  /** `lesson:<id>#<paso>` */
  id: string
  level: number
  pillar: string
  /** Ya superada alguna vez (tiene tarjeta). */
  passed: boolean
}

/** Práctica jugable sugerida: una sin superar del pilar del tema (≤ tu nivel); si no, cualquiera sin superar a tu nivel. */
export function weeklyPractice(theme: string, level: number, practices: PracticeRef[]): PracticeRef | null {
  const pillar = pillarOfTheme(theme)
  const fresh = practices.filter((p) => !p.passed && p.level <= level)
  return fresh.find((p) => p.pillar === pillar) ?? fresh[0] ?? practices.find((p) => p.level <= level) ?? null
}

export type MissionKind = 'lesson' | 'puzzles' | 'practice' | 'game'

export interface Mission {
  kind: MissionKind
  done: number
  total: number
  complete: boolean
  /** Lección sugerida (misión `lesson`). */
  lessonId?: string
  /** Práctica sugerida (misión `practice`); sin ella y con ventajas pendientes, se propone «Remata tu ventaja». */
  practiceId?: string
  convert?: boolean
}

/** Estado guardado del reto (va en ajustes: se sincroniza). */
export interface WeeklyState {
  week: string
  theme: string
  why: WeeklyPick['why']
  lessonId?: string
  practiceId?: string
  /** Tema de la semana anterior (para no repetir). */
  prev?: string
}

export interface WeeklyActivity {
  /** Desde el lunes (ms). */
  since: number
  /** Lecciones terminadas: id y cuándo. */
  lessons: { lessonId: string; completedAt?: number }[]
  /** Temas de cada lección del temario (para contar cualquiera del tema). */
  lessonThemes: Map<string, string[]>
  attempts: { at: number; themes?: string[] }[]
  /** Momento del último repaso de cada práctica jugable (ms). */
  practiceReviews: number[]
  /** Eventos de XP de la semana (para «Remata tu ventaja»). */
  events: { at: number; source: string; ref?: string }[]
  /** Partidas contra el entrenador: cuándo se jugaron. */
  botGames: number[]
  /** Hay ventajas pendientes de rematar (NEW-003). */
  convertDue: boolean
}

/** Las 4 misiones con su progreso de esta semana. */
export function weeklyMissions(s: WeeklyState, a: WeeklyActivity): Mission[] {
  const after = (t: number | undefined) => t !== undefined && t >= a.since
  const lessonDone = a.lessons.some((l) => after(l.completedAt) && (l.lessonId === s.lessonId || !!a.lessonThemes.get(l.lessonId)?.includes(s.theme)))
  const puzzles = a.attempts.filter((x) => after(x.at) && x.themes?.includes(s.theme)).length
  const converted = a.events.some((e) => after(e.at) && e.source === 'mistake' && !!e.ref?.startsWith('convert:') && e.ref.endsWith(':ok'))
  const practiced = a.practiceReviews.some(after) || converted
  const played = a.botGames.some(after)
  const m = (kind: MissionKind, done: number, total = 1, extra: Partial<Mission> = {}): Mission => ({ kind, done: Math.min(done, total), total, complete: done >= total, ...extra })
  return [
    m('lesson', lessonDone ? 1 : 0, 1, { lessonId: s.lessonId }),
    m('puzzles', puzzles, WEEKLY_PUZZLES),
    m('practice', practiced ? 1 : 0, 1, s.practiceId ? { practiceId: s.practiceId } : { convert: a.convertDue }),
    m('game', played ? 1 : 0),
  ]
}

export const weeklyComplete = (ms: Mission[]) => ms.length > 0 && ms.every((m) => m.complete)

/** Primera misión sin terminar (la que se sugiere en el plan de hoy). */
export const nextMission = (ms: Mission[]) => ms.find((m) => !m.complete)

/** Id de la medalla de temporada: `season:<lunes>:<tema>` (se guarda en `achievements`, que se sincroniza). */
export const seasonId = (week: string, theme: string) => `season:${week}:${theme}`
export function parseSeasonId(id: string): { week: string; theme: string } | null {
  const m = /^season:(\d{4}-\d{2}-\d{2}):(\w+)$/.exec(id)
  return m ? { week: m[1], theme: m[2] } : null
}
