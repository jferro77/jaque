import { t } from '../i18n/index.ts'
import type { Weakness } from './insights.ts'
import { dailyPlan, type DailyPlan, type PlanInput, type PlanTask } from './plan.ts'
import { addDays } from './xp.ts'

/**
 * Preparar un torneo (lógica pura). El plan sale de tus fallos y de los días que faltan: se trabajan tus puntos débiles,
 * tus errores, partidas serias y aperturas; los dos últimos días bajan de ritmo. Mientras hay torneo, el plan diario de
 * Inicio **es** el de la preparación (no hay dos planes). El reparto depende solo de los días que faltan, así que se
 * recalcula cada día con los fallos de ese momento sin que se descoloque.
 */

export interface Tournament {
  id: string
  name: string
  /** Día del torneo y día en que se creó (AAAA-MM-DD, hora local). */
  date: string
  created: string
  /** Días con la preparación hecha. */
  done: string[]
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
}

/** Días de `from` a `to` (negativo si ya pasó). */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** «Faltan 5 días», «Es mañana», «¡Es hoy!». */
export function countdown(left: number): string {
  return left <= 0 ? t('¡Es hoy!') : left === 1 ? t('Es mañana') : t('Faltan {n} días', { n: left })
}

/** Lo que toca cada día contando hacia atrás desde el torneo; se repite cada 6 días. */
const CYCLE: (PrepKind | 0 | 1 | 2)[] = [0, 'game', 'mistakes', 1, 'openings', 2]
/** Puntos débiles que entran en la preparación. */
export const PREP_WEAKNESSES = 3

export function prepFocus(left: number, weaknesses: Weakness[], hasMistakes: boolean): PrepFocus {
  if (left <= 0) return { kind: 'event' }
  if (left === 1) return { kind: 'light' }
  if (left === 2) return { kind: 'openings' }
  const x = CYCLE[(left - 3) % CYCLE.length]
  const kind = x === 'mistakes' && !hasMistakes ? 0 : x
  if (typeof kind !== 'number') return { kind }
  const top = weaknesses.slice(0, PREP_WEAKNESSES)
  return top.length ? { kind: 'weakness', weakness: top[kind % top.length] } : { kind: 'mix' }
}

/** Los días de hoy al torneo, los dos incluidos (vacío si ya pasó). */
export function prepDays(today: string, date: string, weaknesses: Weakness[], hasMistakes: boolean): PrepDay[] {
  const n = daysBetween(today, date)
  return Array.from({ length: Math.max(0, n + 1) }, (_, i) => ({ day: addDays(today, i), left: n - i, focus: prepFocus(n - i, weaknesses, hasMistakes) }))
}

const count = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** Tareas de un día de preparación, dentro de los minutos del plan diario. */
export function prepPlan(focus: PrepFocus, input: PlanInput): DailyPlan {
  const M: number = input.settings.minutes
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
  else if (focus.kind === 'game')
    lead.push({ kind: 'game', title: t('Juega una partida seria'), reason: t('Sin ayudas y pensando cada jugada, como en el torneo.'), minutes: Math.min(M, 10) })
  else if (focus.kind === 'openings') openings(Math.ceil(M * 0.6))
  else if (focus.kind === 'mistakes' && due.mistake > 0) {
    const n = Math.min(due.mistake, Math.ceil(M * 0.6))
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
