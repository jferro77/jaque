import { t } from '../i18n/index.ts'
import type { Pillar, Weakness } from './insights.ts'
import { clockId, clockMinutes, clockName, paceOf, sameSpec, type Clock, type GameSpec, type Pace } from './pace.ts'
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
 *
 * El ritmo y la modalidad cambian qué días tocan qué (`CYCLES`) y las partidas. Criterio: `docs/criterios-torneos.md`.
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
  /** Ritmo. Sin elegir (o «no lo sé»): el plan equilibrado de siempre. */
  clock?: Clock
  /** Sin elegir: ajedrez normal. */
  variant?: 'chess960'
  /** Días que dura (sin elegir, 1): mientras se juega, solo calentar. */
  days?: number
}

export const MAX_DAYS = 14
/** Último día del torneo. */
export const endOf = (c: Pick<Tournament, 'date' | 'days'>) => ((c.days ?? 1) > 1 ? addDays(c.date, c.days! - 1) : c.date)

/** Clave en los ajustes (se sincroniza entre dispositivos). */
export const TOURNAMENT_KEY = 'tournament'

export type PrepKind = 'weakness' | 'mix' | 'mistakes' | 'game' | 'openings' | 'light' | 'event' | 'tactics' | 'calc' | 'endgames' | 'principles'

export interface PrepFocus {
  kind: PrepKind
  weakness?: Weakness
  /** Partida al ritmo y en la modalidad de uno de los torneos. */
  game?: GameSpec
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
  /** Ritmo y modalidad de cada torneo, el más cercano primero (sin valor si ninguno los dice). */
  styles?: PrepStyle[]
}

export interface PrepStyle extends GameSpec {
  left: number
  train: Train[]
}

/** Días de `from` a `to` (negativo si ya pasó). */
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)

/** «Faltan 5 días», «Es mañana», «¡Es hoy!». */
export function countdown(left: number): string {
  return left <= 0 ? t('¡Es hoy!') : left === 1 ? t('Es mañana') : t('Faltan {n} días', { n: left })
}

/** Los que aún no han pasado. */
export const activeOn = (cups: Tournament[], day: string) => cups.filter((c) => endOf(c) >= day)

/** Une los torneos que quedan por jugar ese día (null si no hay ninguno). */
export function combine(cups: Tournament[], day: string): Prep | null {
  const active = activeOn(cups, day)
  if (!active.length) return null
  const effort = EFFORTS.findLast((e) => active.some((c) => c.effort === e))
  const styles = active
    .map((c): PrepStyle => ({ left: Math.max(0, daysBetween(day, c.date)), train: c.train?.length ? c.train : TRAINS, clock: c.clock, v960: c.variant === 'chess960' }))
    // El mismo día, primero el normal: así no se suelta el repertorio.
    .sort((a, b) => a.left - b.left || Number(a.v960) - Number(b.v960))
  return {
    left: styles[0].left,
    effort,
    minutes: effort && EFFORT_MINUTES[effort],
    train: TRAINS.filter((x) => styles.some((s) => s.train.includes(x))),
    ...(styles.some((s) => s.clock || s.v960) && { styles }),
  }
}

type Extra = 'tactics' | 'calc' | 'endgames'
type Slot = Train | Extra | 0 | 1 | 2
/**
 * Lo que toca cada día contando hacia atrás desde el torneo; se repite. Los números son tus puntos débiles. `max`, a tope:
 * más partidas. El último día de trabajo es siempre para tu peor fallo.
 */
const CYCLES: Record<Pace | 'any', { base: Slot[]; max: Slot[] }> = {
  any: {
    base: [0, 'game', 'mistakes', 1, 'openings', 2],
    max: [0, 'game', 'mistakes', 1, 'game', 'openings', 2, 'game', 'mistakes'],
  },
  blitz: {
    base: [0, 'game', 'tactics', 'openings', 'game', 'mistakes', 1, 'game', 'tactics', 'openings', 2],
    max: [0, 'game', 'openings', 'game', 'tactics', 'game', 'mistakes', 1, 'game', 'openings', 'tactics', 'game', 2],
  },
  rapid: {
    base: [0, 'game', 'mistakes', 'tactics', 'openings', 1, 'game', 'endgames', 2],
    max: [0, 'game', 'mistakes', 'game', 'openings', 'tactics', 'game', 1, 'endgames', 'game', 2],
  },
  long: {
    base: [0, 'game', 'calc', 'endgames', 'mistakes', 'openings', 1, 'calc', 'game', 'endgames', 2],
    max: [0, 'game', 'calc', 'endgames', 'game', 'mistakes', 'openings', 1, 'game', 'calc', 'endgames', 2],
  },
}
/** A qué elección del usuario pertenece cada cosa. */
const trainOf = (x: Slot): Train => (typeof x === 'number' || x === 'tactics' || x === 'calc' || x === 'endgames' ? 'weakness' : x)
/** Puntos débiles que entran en la preparación. */
export const PREP_WEAKNESSES = 3

export function prepFocus({ left, effort, train, styles = [] }: Omit<Prep, 'minutes'>, weaknesses: Weakness[], hasMistakes: boolean): PrepFocus {
  const near = styles[0]
  if (left <= 0) return { kind: 'event' }
  if (left === 1) return { kind: 'light' }
  if (left === 2 && train.includes('openings')) return { kind: near?.v960 ? 'principles' : 'openings' }
  const cycles = CYCLES[near?.clock ? paceOf(near.clock) : 'any']
  const cycle = (effort === 'max' ? cycles.max : cycles.base).filter((x) => train.includes(trainOf(x)))
  const at = Math.max(0, left - 3)
  const x = cycle[at % cycle.length] ?? 0
  const kind = x === 'mistakes' && !hasMistakes ? 0 : x
  if (kind === 'game' || kind === 'openings') {
    // Con torneos distintos, se turnan: lo del más cercano cae más cerca de él.
    const turn = Array.from({ length: at }, (_, i) => cycle[i % cycle.length]).filter((y) => y === kind).length
    const mine = styles.filter((s) => s.train.includes(kind))
    if (kind === 'openings') {
      const options = [...new Set(mine.map((s) => !!s.v960))]
      return { kind: options[turn % options.length] ? 'principles' : 'openings' }
    }
    const specs = mine.map(({ clock, v960 }): GameSpec => ({ ...(clock && { clock }), ...(v960 && { v960 }) })).filter((s, i, all) => all.findIndex((o) => sameSpec(o, s)) === i)
    const game = specs[turn % specs.length]
    return { kind, ...(game && (game.clock || game.v960) && { game }) }
  }
  if (typeof kind !== 'number') return { kind }
  if (!train.includes('weakness')) return { kind: 'mix' }
  const top = weaknesses.filter((w) => !only960(styles) || w.id !== 'opening').slice(0, PREP_WEAKNESSES)
  return top.length ? { kind: 'weakness', weakness: top[kind % top.length] } : { kind: 'mix' }
}

/** Todos los torneos son de 960: el repertorio no sirve. */
export const only960 = (styles: PrepStyle[] = []) => styles.length > 0 && styles.every((s) => s.v960)

/** Los días de hoy al último torneo, los dos incluidos (vacío si ya pasaron todos). */
export function prepDays(today: string, cups: Tournament[], weaknesses: Weakness[], hasMistakes: boolean): PrepDay[] {
  const n = Math.max(-1, ...cups.map((c) => daysBetween(today, endOf(c))))
  return Array.from({ length: n + 1 }, (_, i) => {
    const day = addDays(today, i)
    const prep = combine(cups, day)!
    return { day, left: prep.left, focus: prepFocus(prep, weaknesses, hasMistakes), events: cups.filter((c) => c.date <= day && day <= endOf(c)) }
  })
}

/** Identifica la preparación con la que se hizo el plan guardado: si cambia, el plan de hoy se rehace. */
export const prepKey = (cups: Tournament[]) => cups.map((c) => [c.id, c.date, c.effort, c.train?.join('+'), c.clock && clockId(c.clock), c.variant, (c.days ?? 1) > 1 && `${c.days}d`].filter(Boolean).join(':')).join('|')

const count = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** Minutos que puede durar la partida de un día según lo que se entrena: preparar un torneo largo pide alguna tarde larga. */
const gameCap = (minutes: number) => (minutes <= 5 ? 10 : minutes <= 10 ? 25 : minutes <= 20 ? 60 : Infinity)
/** Versiones cortas, de más a menos, para cuando la del torneo no cabe. */
const SHORTER: Clock[] = [
  { minutes: 45, increment: 15 },
  { minutes: 15, increment: 10 },
  { minutes: 10, increment: 0 },
]
/** El reloj con el que se practica: el del torneo si cabe en el día; si no, el más largo que quepa. */
export function practiceClock(clock: Clock, minutes: number): Clock {
  const cap = gameCap(minutes)
  return clockMinutes(clock) <= cap ? clock : (SHORTER.find((c) => clockMinutes(c) <= cap) ?? SHORTER.at(-1)!)
}

/** Lecciones de principios que valen salgan como salgan las piezas. */
const PRINCIPLES = ['N1-EST-01', 'N1-EST-02', 'N1-EST-03', 'N1-EST-05', 'N1-MED-01']
/** Lección de reparto del tiempo. */
const CLOCK_LESSON = 'N4-ANA-05'
/** Lecciones sobre aperturas concretas: no dicen nada en 960. */
const NOT_960 = new Set(['N2-MED-02', 'N3-MED-04', 'N3-MED-05', 'N3-ANA-04', 'N4-MED-03', 'N4-MED-08', 'N4-ANA-03', 'N5-MED-01', 'N5-MED-02', 'N5-MED-03'])

/** Pilares del curso que más rinden a cada ritmo. */
const LEAN: Record<Pace, Pillar[]> = { blitz: ['TAC'], rapid: ['TAC', 'FIN'], long: ['CAL', 'FIN'] }
const DAY_PILLAR: Partial<Record<PrepKind, Pillar>> = { tactics: 'TAC', calc: 'CAL', endgames: 'FIN', principles: 'EST' }

/** El curso, inclinado hacia lo que pide el torneo (o hacia el tema del día). */
function lean(weights: Record<Pillar, number>, kind: PrepKind, pace?: Pace): Record<Pillar, number> {
  const day = DAY_PILLAR[kind]
  return Object.fromEntries(
    Object.entries(weights).map(([p, w]) => [p, day ? (p === day ? 2 : 0.5) : pace && LEAN[pace].includes(p as Pillar) ? w * 1.5 : w]),
  ) as Record<Pillar, number>
}

function gameTask(spec: GameSpec, M: number): PlanTask {
  const { clock, v960 } = spec
  if (!clock) return { kind: 'game', title: t('Juega una partida de 960'), reason: t('Sin ayudas, y mirando bien la posición antes de empezar.'), minutes: Math.min(M, M >= 40 ? 20 : 10), play: spec }
  const real = practiceClock(clock, M)
  const each = clockMinutes(real)
  const pace = paceOf(clock)
  // A ritmo corto se juega una serie: con una sola no se coge el pulso.
  const n = Math.max(1, Math.min(3, Math.floor((M * 0.7) / each)))
  const name = clockName(real)
  return {
    kind: 'game',
    title:
      n === 1
        ? v960 ? t('Juega una partida de 960 a {clock}', { clock: name }) : t('Juega una partida a {clock}', { clock: name })
        : v960 ? t('Juega {n} partidas de 960 a {clock}', { n, clock: name }) : t('Juega {n} partidas a {clock}', { n, clock: name }),
    reason:
      real !== clock
        ? t('Versión corta de {clock}, para que quepa en tu día.', { clock: clockName(clock) })
        : pace === 'blitz'
          ? t('Reparte el reloj: rápido en lo fácil, piensa en lo importante.')
          : pace === 'rapid'
            ? t('Como en el torneo: guarda un par de minutos para el final.')
            : t('Como en el torneo: usa tu tiempo. Si la dejas a medias, el reloj te espera.'),
    minutes: Math.ceil(each * n),
    play: { clock: real, ...(v960 && { v960 }) },
    ...(n > 1 && { count: n }),
  }
}

/** Tareas de un día de preparación, dentro de los minutos del plan diario (salvo las partidas largas: ese día, solo la partida). */
export function prepPlan(focus: PrepFocus, base: PlanInput, styles: PrepStyle[] = []): DailyPlan {
  const M: number = base.settings.minutes
  const near = styles[0]
  const normal = !only960(styles)
  const pace = near?.clock && paceOf(near.clock)
  const input: PlanInput = {
    ...base,
    ...(!normal && {
      // Ni repasar, ni aprender, ni elegir repertorio.
      due: { ...base.due, opening: 0 },
      unlearnedLines: 0,
      hasRepertoire: true,
      openingLessons: [],
      curriculum: base.curriculum.filter((c) => !NOT_960.has(c.id)),
      weaknesses: base.weaknesses.filter((w) => w.id !== 'opening'),
    }),
    ...(near && { settings: { ...base.settings, weights: lean(base.settings.weights, focus.kind, pace) } }),
  }
  /** Lo que ocupa como mucho lo principal del día. */
  const lead60 = Math.min(15, Math.ceil(M * 0.6))
  const due = { ...input.due }
  let { weaknesses, unlearnedLines } = input
  const lead: PlanTask[] = []
  const spent = () => lead.reduce((a, x) => a + x.minutes, 0)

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
  const puzzles = (title: string, reason: string, theme: string, n: number, minutes: number) => lead.push({ kind: 'puzzles', title, reason, minutes, count: n, theme })
  /** La primera de estas lecciones que falte, si queda hueco. */
  const lesson = (ids: string[], reason: string) => {
    const id = ids.find((x) => input.available.has(x) && !input.done.has(x))
    const item = input.curriculum.find((c) => c.id === id)
    if (item && M - spent() >= 3) lead.push({ kind: 'lesson', title: t('Lección: {title}', { title: item.title }), reason, minutes: Math.min(5, M - spent()), lessonId: item.id })
  }

  if (focus.kind === 'light' || focus.kind === 'event') {
    const n = focus.kind === 'light' ? 5 : 3
    if (focus.kind === 'light' && !near?.v960) openings(2)
    lead.push({
      kind: 'puzzles',
      title: focus.kind === 'light' ? t('{n} puzzles para mantener el ojo', { n }) : t('{n} puzzles para calentar', { n }),
      reason: focus.kind === 'light' ? t('Hoy, suave: descansa para mañana.') : t('Justo antes de jugar. ¡Suerte!'),
      minutes: n,
      count: n,
    })
    return { tasks: lead, minutes: spent() }
  }

  if (focus.kind === 'weakness') weaknesses = [focus.weakness!, ...weaknesses.filter((w) => w.id !== focus.weakness!.id)]
  else if (focus.kind === 'mix') weaknesses = []
  else if (focus.kind === 'game')
    lead.push(focus.game ? gameTask(focus.game, M) : { kind: 'game', title: t('Juega una partida seria'), reason: t('Sin ayudas y pensando cada jugada, como en el torneo.'), minutes: Math.min(M, M >= 40 ? 20 : 10) })
  else if (focus.kind === 'openings') openings(lead60)
  else if (focus.kind === 'principles') {
    const n = M >= 20 ? 2 : 1
    lead.push({
      kind: 'game',
      title: count(n, t('Estrena 1 salida de 960'), t('Estrena {n} salidas de 960', { n })),
      reason: t('Sin teoría: rey a salvo, piezas fuera y nada regalado.'),
      minutes: 5 * n,
      count: n,
      play: { v960: true, opening: true },
    })
    lesson(PRINCIPLES, t('Vale igual salgan como salgan las piezas.'))
  } else if (focus.kind === 'tactics') {
    puzzles(t('{n} puzzles cortos', { n: lead60 }), t('A tu ritmo se decide en una o dos jugadas: que las veas a la primera.'), input.level === 1 ? 'oneMove' : 'short', lead60, lead60)
    if (input.level > 1) lesson([CLOCK_LESSON], t('Para que el reloj no decida por ti.'))
    weaknesses = []
  } else if (focus.kind === 'calc') {
    const n = Math.max(3, Math.floor(lead60 / 2))
    puzzles(t('{n} puzzles para calcular', { n }), t('Sin prisa: mira hasta el final antes de mover.'), input.level === 1 ? 'mateIn2' : input.level < 4 ? 'long' : 'veryLong', n, Math.min(M, n * 2))
    weaknesses = []
  } else if (focus.kind === 'endgames') {
    puzzles(t('{n} finales', { n: lead60 }), pace === 'long' ? t('En partidas largas se llega al final: ahí se gana o se salva.') : t('Lo básico, para rematar sin apuros.'), 'endgame', lead60, lead60)
    weaknesses = []
  } else if (focus.kind === 'mistakes' && due.mistake > 0) {
    const n = Math.min(due.mistake, lead60)
    lead.push({ kind: 'mistakes', title: count(n, t('Repasa 1 error de tus partidas'), t('Repasa {n} errores de tus partidas', { n })), reason: t('Para no repetirlos en el torneo.'), minutes: n, count: n })
    due.mistake = 0
  }
  const used = spent()
  // Sin repaso exprés: antes de un torneo manda lo que fallas. La lección que ya va delante no se repite.
  const taken = new Set(lead.flatMap((x) => (x.lessonId ? [x.lessonId] : [])))
  const rest = dailyPlan({
    ...input,
    curriculum: input.curriculum.filter((c) => !taken.has(c.id)),
    due,
    weaknesses,
    unlearnedLines,
    express: [],
    settings: { ...input.settings, minutes: (M - used) as PlanInput['settings']['minutes'] },
  })
  return { tasks: [...lead, ...rest.tasks], focus: focus.weakness, minutes: used + Math.max(0, rest.minutes) }
}

/** Torneo válido: nombre y un día de hoy en adelante. */
export const tournamentProblem = (name: string, date: string, today: string): 'name' | 'date' | null =>
  !name.trim() ? 'name' : !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today || daysBetween(today, date) > 366 ? 'date' : null
