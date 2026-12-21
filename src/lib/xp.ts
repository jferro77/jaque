import { t } from '../i18n/index.ts'
/** XP, días y objetivo diario (lógica pura). */

export type XpSource =
  | 'puzzle'
  | 'review'
  | 'lesson'
  | 'opening'
  | 'mistake'
  | 'daily'
  | 'rush'
  | 'streak'
  | 'placement'
  | 'vision'
  | 'blind'
  | 'masters'
  /** Diversión F4: cofre y jefe de unidad del camino de lecciones. */
  | 'chest'
  | 'boss'
  /** Diversión F5: práctica jugable suelta, misión diaria y bonificación de combo. */
  | 'practice'
  | 'mission'
  | 'combo'
  /** Diversión F6: bonus de rescate al terminar una tanda de repaso. */
  | 'rescue'
  /** Diversión F8: racha recuperada (ref `repair:<día perdido>`). */
  | 'repair'

/** Evento de XP: registro de solo añadir (se sincroniza sin conflictos entre dispositivos). */
export interface XpEvent {
  /** `<ms>:<aleatorio>` */
  id: string
  at: number
  /** Día local en que se ganó (AAAA-MM-DD): la racha se cuenta en la zona horaria del usuario. */
  day: string
  source: XpSource
  amount: number
  /** Puzzle, lección, línea… o la fecha en el puzzle del día. */
  ref?: string
}

/** XP por actividad. */
export const XP = {
  puzzleSolved: 8,
  puzzleFailed: 2,
  review: 5,
  lesson: 20,
  /** Por pregunta (quiz) de una lección acertada a la primera; si se falla antes, la mitad (ver `quizXp`). */
  quiz: 4,
  /** Por línea de aperturas repasada (más por jugada acertada, ver `openingXp`). */
  openingLine: 3,
  mistakeSolved: 6,
  mistakeFailed: 2,
  daily: 20,
  placement: 30,
  /** Práctica jugable suelta superada (a la primera; con fallos, la mitad). */
  practice: 10,
} as const

/** Un fallo más rápido que esto se considera jugada al azar: no da XP (ni mantiene la racha). */
export const RANDOM_FAIL_MS = 3000

/** XP de un fallo: `base` si se pensó al menos `RANDOM_FAIL_MS`; 0 si se respondió al azar (JQ-007). */
export const failXp = (base: number, ms: number) => (ms >= RANDOM_FAIL_MS ? base : 0)

/**
 * Diversión F9: ¿ya dio XP hoy esta misma actividad (fuente + ref)? Lo usan los premios «una vez al día»: repetir la
 * misma línea de apertura o volver a fallar el mismo ejercicio no suma más XP ese día (no se gana XP sin aprender).
 */
export const paidToday = (events: { day: string; source: string; ref?: string }[], day: string, source: string, ref: string) =>
  events.some((e) => e.day === day && e.source === source && e.ref === ref)

/** XP de un quiz: completa si se acierta a la primera, la mitad si hubo fallos. */
export const quizXp = (firstTry: boolean) => (firstTry ? XP.quiz : XP.quiz / 2)

/**
 * XP de completar una lección: la base más la de cada quiz. `quizzes` tiene un valor por quiz de la lección
 * (true = acertado a la primera).
 */
export const lessonXp = (quizzes: boolean[]) => XP.lesson + quizzes.reduce((a, first) => a + quizXp(first), 0)

export const openingXp = (correctMoves: number) => XP.openingLine + correctMoves
/** Contrarreloj: 2 XP por puzzle. Sin fallos: 3 XP por puzzle. */
export const runXp = (mode: 'rush' | 'streak', score: number) => (mode === 'rush' ? 2 : 3) * score

export const GOALS = [
  { xp: 30, name: t('Relajado') },
  { xp: 50, name: t('Normal') },
  { xp: 100, name: t('Serio') },
  { xp: 150, name: t('Intenso') },
] as const
export const DEFAULT_GOAL = 50

const pad = (n: number) => String(n).padStart(2, '0')

/** Día local AAAA-MM-DD. */
export function dayKey(d: Date | number = new Date()): string {
  const x = typeof d === 'number' ? new Date(d) : d
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

/** Suma `n` días a un día AAAA-MM-DD (aritmética de calendario, sin husos). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + n))
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`
}

export function makeXpEvent(source: XpSource, amount: number, ref?: string, now = new Date(), rand = Math.random): XpEvent {
  return {
    id: `${now.getTime()}:${Math.floor(rand() * 36 ** 6).toString(36)}`,
    at: now.getTime(),
    day: dayKey(now),
    source,
    amount: Math.max(0, Math.round(amount)),
    ...(ref !== undefined ? { ref } : {}),
  }
}

/** XP por día. */
export function xpByDay(events: XpEvent[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const e of events) m.set(e.day, (m.get(e.day) ?? 0) + e.amount)
  return m
}

export interface XpSummary {
  total: number
  today: number
  /** Últimos 7 días, incluido hoy. */
  week: number
  goal: number
  goalMet: boolean
  /** Días en que se cumplió el objetivo (con el objetivo actual). */
  goalDays: number
}

export function xpSummary(events: XpEvent[], goal: number, today = dayKey()): XpSummary {
  const byDay = xpByDay(events)
  const weekStart = addDays(today, -6)
  let total = 0
  let week = 0
  let goalDays = 0
  for (const [d, x] of byDay) {
    total += x
    if (d >= weekStart && d <= today) week += x
    if (x >= goal) goalDays++
  }
  const t = byDay.get(today) ?? 0
  return { total, today: t, week, goal, goalMet: t >= goal, goalDays }
}

/**
 * XP de la actividad anterior a la gamificación (intentos de puzzle y lecciones completadas), para que la
 * racha y los totales reflejen el historial. Ids deterministas: si dos dispositivos lo hacen, no se duplica.
 * Solo antes de `XP_SINCE`: lo posterior ya dio XP al hacerse (y puede llegar por sincronización).
 */
export const XP_SINCE = new Date(2026, 11, 11).getTime()

export function backfillEvents(
  attempts: { puzzleId: string; solved: boolean; at: number }[],
  lessons: { lessonId: string; completedAt?: number }[],
  before = XP_SINCE,
): XpEvent[] {
  const out: XpEvent[] = []
  for (const a of attempts.filter((x) => x.at < before))
    out.push({ id: `bf:p:${a.at}:${a.puzzleId}`, at: a.at, day: dayKey(a.at), source: 'puzzle', amount: a.solved ? XP.puzzleSolved : XP.puzzleFailed, ref: a.puzzleId })
  for (const l of lessons)
    if (l.completedAt && l.completedAt < before) out.push({ id: `bf:l:${l.lessonId}`, at: l.completedAt, day: dayKey(l.completedAt), source: 'lesson', amount: XP.lesson, ref: l.lessonId })
  return out
}
