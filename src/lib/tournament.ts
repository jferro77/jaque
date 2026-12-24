import { t } from '../i18n/index.ts'
import type { Weakness } from './insights.ts'
import { dailyPlan, type DailyPlan, type PlanInput, type PlanTask } from './plan.ts'
import { addDays } from './xp.ts'

/**
 * Preparar un torneo (lógica pura). El plan sale de tus fallos y de los días que faltan: se trabajan tus puntos débiles,
 * tus errores, partidas serias y aperturas; los dos últimos días bajan de ritmo. Mientras hay torneo, el plan diario de
 * Inicio **es** el de la preparación (no hay dos planes). El reparto depende solo de los días que faltan, así que se
 * recalcula cada día con los fallos de ese momento sin que se descoloque.
 *
 * Con varios torneos sigue habiendo un solo plan: el más cercano marca los días que faltan (y cuándo se afloja), la
 * intensidad es la del más serio y se practica lo elegido en cualquiera de ellos (`combine`).
 */

/** Cómo de en serio se prepara: marca los minutos al día y cada cuánto toca partida. */
export type Effort = 'easy' | 'serious' | 'max'
export const EFFORTS: Effort[] = ['easy', 'serious', 'max']
export const EFFORT_MINUTES: Record<Effort, number> = { easy: 10, serious: 20, max: 40 }

/** Lo que se puede elegir practicar. */
export type Train = 'weakness' | 'mistakes' | 'openings' | 'game'
export const TRAINS: Train[] = ['weakness', 'mistakes', 'openings', 'game']

export interface Tournament {
  id: string
  name: string
  /** Día del torneo y día en que se creó (AAAA-MM-DD, hora local). */
  date: string
  created: string
  /** Días con la preparación hecha. */
  done: string[]
  /** Sin elegir (torneos antiguos): los minutos del plan diario. */
  effort?: Effort
  /** Sin elegir: todo. */
  train?: Train[]
}

/** Clave en los ajustes (se sincroniza entre dispositivos). */
export const TOURNAMENT_KEY = 'tournament'

export type PrepKind = 'weakness' | 'mix' | 'mistakes' | 'game' | 'openings' | 'light' | 'event'

export interface PrepFocus {
  kind: PrepKind
  weakness?: Weakness
}

export interface PrepDay {
  day: string
  /** Días que faltan ese día (0 = el torneo). */
  left: number
  focus: PrepFocus
  /** Torneos que se juegan ese día. */
  events: Tournament[]
}

/** Lo que mandan juntos los torneos en preparación un día. */
export interface Prep {
  left: number
  effort?: Effort
  /** Minutos al día (sin intensidad elegida, los del plan diario). */
  minutes?: number
  train: Train[]
}

/** Días de `from` a `to` (negativo si ya pasó). */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** «Faltan 5 días», «Es mañana», «¡Es hoy!». */
export function countdown(left: number): string {
  return left <= 0 ? t('¡Es hoy!') : left === 1 ? t('Es mañana') : t('Faltan {n} días', { n: left })
}

/** Los que aún no han pasado. */
export const activeOn = (cups: Tournament[], day: string) => cups.filter((c) => c.date >= day)

/** Une los torneos que quedan por jugar ese día (null si no hay ninguno). */
export function combine(cups: Tournament[], day: string): Prep | null {
  const active = activeOn(cups, day)
  if (!active.length) return null
  const effort = EFFORTS.findLast((e) => active.some((c) => c.effort === e))
  return {
    left: Math.min(...active.map((c) => daysBetween(day, c.date))),
    effort,
    minutes: effort && EFFORT_MINUTES[effort],
    train: TRAINS.filter((x) => active.some((c) => !c.train?.length || c.train.includes(x))),
  }
}

type Slot = Train | 0 | 1 | 2
/** Lo que toca cada día contando hacia atrás desde el torneo; se repite. Los números son tus puntos débiles. */
const CYCLE: Slot[] = [0, 'game', 'mistakes', 1, 'openings', 2]
/** A tope: una partida seria cada tres días. */
const CYCLE_MAX: Slot[] = [0, 'game', 'mistakes', 1, 'game', 'openings', 2, 'game', 'mistakes']
/** Puntos débiles que entran en la preparación. */
export const PREP_WEAKNESSES = 3

export function prepFocus({ left, effort, train }: Pick<Prep, 'left' | 'effort' | 'train'>, weaknesses: Weakness[], hasMistakes: boolean): PrepFocus {
  if (left <= 0) return { kind: 'event' }
  if (left === 1) return { kind: 'light' }
  if (left === 2 && train.includes('openings')) return { kind: 'openings' }
  const cycle = (effort === 'max' ? CYCLE_MAX : CYCLE).filter((x) => train.includes(typeof x === 'number' ? 'weakness' : x))
  const x = cycle[Math.max(0, left - 3) % cycle.length] ?? 0
  const kind = x === 'mistakes' && !hasMistakes ? 0 : x
  if (typeof kind !== 'number') return { kind }
  if (!train.includes('weakness')) return { kind: 'mix' }
  const top = weaknesses.slice(0, PREP_WEAKNESSES)
  return top.length ? { kind: 'weakness', weakness: top[kind % top.length] } : { kind: 'mix' }
}

/** Los días de hoy al último torneo, los dos incluidos (vacío si ya pasaron todos). */
export function prepDays(today: string, cups: Tournament[], weaknesses: Weakness[], hasMistakes: boolean): PrepDay[] {
  const n = Math.max(-1, ...cups.map((c) => daysBetween(today, c.date)))
  return Array.from({ length: n + 1 }, (_, i) => {
    const day = addDays(today, i)
    const prep = combine(cups, day)!
    return { day, left: prep.left, focus: prepFocus(prep, weaknesses, hasMistakes), events: cups.filter((c) => c.date === day) }
  })
}

/** Identifica la preparación con la que se hizo el plan guardado: si cambia, el plan de hoy se rehace. */
export const prepKey = (cups: Tournament[]) => cups.map((c) => [c.id, c.date, c.effort, c.train?.join('+')].filter(Boolean).join(':')).join('|')

const count = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** Tareas de un día de preparación, dentro de los minutos del plan diario. */
export function prepPlan(focus: PrepFocus, input: PlanInput): DailyPlan {
  const M: number = input.settings.minutes
  /** Lo que ocupa como mucho lo principal del día. */
  const lead60 = Math.min(15, Math.ceil(M * 0.6))
  const due = { ...input.due }
  let { weaknesses, unlearnedLines } = input
  const lead: PlanTask[] = []

  const openings = (max: number) => {
    if (due.opening > 0) {
      const n = Math.min(due.opening, max * 3)
      lead.push({ kind: 'openings', title: count(n, t('Repasa 1 jugada de tu repertorio'), t('Repasa {n} jugadas de tu repertorio', { n })), reason: t('Que las primeras jugadas te salgan solas.'), minutes: Math.ceil(n / 3), count: n })
    } else if ((unlearnedLines ?? 0) > 0 && focus.kind === 'openings') {
      lead.push({ kind: 'learnLine', title: t('Aprende 1 línea nueva de tu repertorio'), reason: t('Que las primeras jugadas te salgan solas.'), minutes: Math.min(3, max) })
    }
    due.opening = 0
    unlearnedLines = 0
  }

  if (focus.kind === 'light' || focus.kind === 'event') {
    const n = focus.kind === 'light' ? 5 : 3
    if (focus.kind === 'light') openings(2)
    lead.push({
      kind: 'puzzles',
      title: focus.kind === 'light' ? t('{n} puzzles para mantener el ojo', { n }) : t('{n} puzzles para calentar', { n }),
      reason: focus.kind === 'light' ? t('Hoy, suave: descansa para mañana.') : t('Justo antes de jugar. ¡Suerte!'),
      minutes: n,
      count: n,
    })
    return { tasks: lead, minutes: lead.reduce((a, x) => a + x.minutes, 0) }
  }

  if (focus.kind === 'weakness') weaknesses = [focus.weakness!, ...weaknesses.filter((w) => w.id !== focus.weakness!.id)]
  else if (focus.kind === 'mix') weaknesses = []
  else if (focus.kind === 'game')
    lead.push({ kind: 'game', title: t('Juega una partida seria'), reason: t('Sin ayudas y pensando cada jugada, como en el torneo.'), minutes: Math.min(M, M >= 40 ? 20 : 10) })
  else if (focus.kind === 'openings') openings(lead60)
  else if (focus.kind === 'mistakes' && due.mistake > 0) {
    const n = Math.min(due.mistake, lead60)
    lead.push({ kind: 'mistakes', title: count(n, t('Repasa 1 error de tus partidas'), t('Repasa {n} errores de tus partidas', { n })), reason: t('Para no repetirlos en el torneo.'), minutes: n, count: n })
    due.mistake = 0
  }
  const used = lead.reduce((a, x) => a + x.minutes, 0)
  // Sin repaso exprés: antes de un torneo manda lo que fallas.
  const rest = dailyPlan({ ...input, due, weaknesses, unlearnedLines, express: [], settings: { ...input.settings, minutes: (M - used) as PlanInput['settings']['minutes'] } })
  return { tasks: [...lead, ...rest.tasks], focus: focus.weakness, minutes: used + rest.minutes }
}

/** Torneo válido: nombre y un día de hoy en adelante. */
export const tournamentProblem = (name: string, date: string, today: string): 'name' | 'date' | null =>
  !name.trim() ? 'name' : !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || daysBetween(today, date) > 366 ? 'date' : null
