import { hashSeed } from './session.ts'
import { XP } from './xp.ts'

/**
 * Diversión F5 · Misiones diarias (lógica pura). Tres al día, una de cada grupo, para que sean variadas:
 * «haz» (puzzles, lección o práctica), «hazlo bien» (combo o sesión de 3 estrellas) y «constancia» (repaso,
 * repertorio u objetivo diario). Se eligen de forma determinista por el día (las mismas en todos los dispositivos) y
 * solo entre las que se pueden hacer hoy (p. ej. repaso solo si hay algo pendiente). El progreso sale de los eventos
 * de XP del día (sincronizados) y de las marcas de sesión del día (`DayMarks`). Cada misión da `MISSION_XP` una vez,
 * y las tres, `MISSIONS_ALL_XP` más. El reto semanal (`weekly.ts`) se muestra junto a ellas con los mismos anillos.
 */

export type DailyMissionKind = 'puzzles' | 'lesson' | 'practice' | 'combo' | 'stars' | 'review' | 'openings' | 'goal'

export interface DailyMissionDef {
  kind: DailyMissionKind
  total: number
}

export interface DailyMission extends DailyMissionDef {
  done: number
  complete: boolean
  /** Ya dio su XP. */
  claimed: boolean
}

export const MISSION_XP = 10
export const MISSIONS_ALL_XP = 15

const GROUPS: DailyMissionDef[][] = [
  [
    { kind: 'puzzles', total: 5 },
    { kind: 'lesson', total: 1 },
    { kind: 'practice', total: 1 },
  ],
  [
    { kind: 'combo', total: 5 },
    { kind: 'stars', total: 1 },
  ],
  [
    { kind: 'review', total: 5 },
    { kind: 'openings', total: 3 },
    { kind: 'goal', total: 1 },
  ],
]

export interface MissionContext {
  /** Ejercicios pendientes de repaso (lecciones y puzzles). */
  reviewDue: number
  /** Jugadas de repertorio pendientes de repaso. */
  openingDue: number
  /** Quedan lecciones por hacer con contenido. */
  lessonsLeft: boolean
  /** Hay prácticas jugables a tu nivel. */
  practices: boolean
}

function possible(d: DailyMissionDef, c: MissionContext): boolean {
  if (d.kind === 'review') return c.reviewDue >= d.total
  if (d.kind === 'openings') return c.openingDue >= d.total
  if (d.kind === 'lesson') return c.lessonsLeft
  if (d.kind === 'practice') return c.practices
  return true
}

/** Las 3 misiones del día: una por grupo, elegida por el día entre las posibles (si ninguna lo es, la última). */
export function pickDailyMissions(day: string, c: MissionContext): DailyMissionDef[] {
  return GROUPS.map((g, i) => {
    const ok = g.filter((d) => possible(d, c))
    const list = ok.length ? ok : [g[g.length - 1]]
    return list[hashSeed(`${day}#${i}`) % list.length]
  })
}

/** Marcas del día que no salen de los eventos de XP (se guardan en el ajuste `dayMarks`). */
export interface DayMarks {
  day: string
  /** Mejor combo del día. */
  bestCombo: number
  /** Sesiones terminadas con 3 estrellas (y al menos `PERFECT_MIN_EXERCISES` ejercicios). */
  perfect: number
  /** Diversión F9: ids de las sesiones ya sumadas hoy (para no contar dos veces la misma). */
  sessions?: string[]
}

export const emptyMarks = (day: string): DayMarks => ({ day, bestCombo: 0, perfect: 0 })

/**
 * Ejercicios mínimos para que una sesión cuente como «sesión de 3 estrellas» (misión). Diversión F9: con uno solo
 * (puzzle del día, una lección corta) la misión se cumplía sin esfuerzo.
 */
export const PERFECT_MIN_EXERCISES = 3

/** ¿Cuenta esta sesión para la misión «sesión de 3 estrellas»? */
export const countsAsPerfect = (s: { stars: number; total: number }) => s.stars >= 3 && s.total >= PERFECT_MIN_EXERCISES

/**
 * Suma una sesión terminada a las marcas de hoy (si las guardadas son de otro día, empieza de cero). Una sesión ya
 * sumada (`id` en `sessions`, p. ej. si la pantalla de fin se vuelve a montar) no vuelve a contar.
 */
export function addSessionMarks(m: DayMarks | null, day: string, s: { bestCombo: number; stars: number; total: number; id?: string }): DayMarks {
  const base = m?.day === day ? m : emptyMarks(day)
  if (s.id && base.sessions?.includes(s.id)) return base
  return {
    day,
    bestCombo: Math.max(base.bestCombo, s.bestCombo),
    perfect: base.perfect + (countsAsPerfect(s) ? 1 : 0),
    ...(s.id ? { sessions: [...(base.sessions ?? []), s.id].slice(-50) } : base.sessions ? { sessions: base.sessions } : {}),
  }
}

/** Une las marcas de dos dispositivos (sincronización): del mismo día, el máximo de cada una; si no, la más reciente. */
export function mergeMarks(a: DayMarks, b: DayMarks): DayMarks {
  if (a.day !== b.day) return a.day > b.day ? a : b
  const sessions = [...new Set([...(a.sessions ?? []), ...(b.sessions ?? [])])]
  return { day: a.day, bestCombo: Math.max(a.bestCombo, b.bestCombo), perfect: Math.max(a.perfect, b.perfect), ...(sessions.length ? { sessions } : {}) }
}

export interface MissionActivity {
  /** Eventos de XP de hoy. */
  events: { source: string; amount: number; ref?: string }[]
  marks: DayMarks
  xpToday: number
  goal: number
}

/** Ref del evento de XP de una misión cumplida (y de las tres). */
export const missionRef = (day: string, kind: DailyMissionKind | 'all') => `mission:${day}:${kind}`

function count(d: DailyMissionDef, a: MissionActivity): number {
  const n = (f: (e: MissionActivity['events'][number]) => boolean) => a.events.filter(f).length
  switch (d.kind) {
    case 'puzzles':
      return n((e) => (e.source === 'puzzle' && e.amount >= XP.puzzleSolved) || (e.source === 'daily' && e.amount >= XP.daily))
    case 'lesson':
      return n((e) => e.source === 'lesson')
    case 'practice':
      return n((e) => e.source === 'practice')
    case 'review':
      return n((e) => e.source === 'review')
    case 'openings':
      return n((e) => e.source === 'opening')
    case 'combo':
      return a.marks.bestCombo
    case 'stars':
      return a.marks.perfect
    case 'goal':
      // El XP de las propias misiones no cuenta (si no, una misión empujaría a otra).
      return a.xpToday - a.events.filter((e) => e.source === 'mission').reduce((s, e) => s + e.amount, 0) >= a.goal ? 1 : 0
  }
}

/** Progreso de las misiones de hoy. */
export function dailyProgress(day: string, defs: DailyMissionDef[], a: MissionActivity): DailyMission[] {
  const claimed = new Set(a.events.filter((e) => e.source === 'mission').map((e) => e.ref))
  return defs.map((d) => {
    const done = Math.min(d.total, count(d, a))
    return { ...d, done, complete: done >= d.total, claimed: claimed.has(missionRef(day, d.kind)) }
  })
}

/** Premios pendientes de dar: cada misión cumplida sin cobrar y, con las tres, el extra (una vez). */
export function pendingRewards(day: string, ms: DailyMission[], events: { source: string; ref?: string }[]): { ref: string; xp: number; kind: DailyMissionKind | 'all' }[] {
  const out = ms.filter((m) => m.complete && !m.claimed).map((m) => ({ ref: missionRef(day, m.kind), xp: MISSION_XP, kind: m.kind as DailyMissionKind | 'all' }))
  const allRef = missionRef(day, 'all')
  if (ms.length > 0 && ms.every((m) => m.complete) && !events.some((e) => e.source === 'mission' && e.ref === allRef)) out.push({ ref: allRef, xp: MISSIONS_ALL_XP, kind: 'all' })
  return out
}
