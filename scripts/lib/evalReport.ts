/** Medidas del banco de la revisión y comparación con la línea base. Puro: los tests están en `evalBank.test.ts`. */
import type { MoveClass, Score } from '../../src/lib/review.ts'
import type { Group, ProfileId } from './evalBank.ts'

export const ROWS: MoveClass[] = ['brilliant', 'great', 'tricky', 'book', 'forced', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'miss', 'blunder']
export const SHORT: Record<MoveClass, string> = {
  brilliant: 'Brillante',
  great: 'Gran jugada',
  tricky: 'Complicado',
  book: 'Teoría',
  forced: 'Forzada',
  best: 'Mejor',
  excellent: 'Excelente',
  good: 'Buena',
  inaccuracy: 'Imprecisión',
  mistake: 'Error',
  miss: 'Oport. perdida',
  blunder: 'Error grave',
}
/**
 * Escala ordinal para «la misma clase o la vecina». Teoría y Forzada solo cuentan si aciertan exacto. Oportunidad perdida
 * va con Error y Complicado entre Buena e Imprecisión (es una de las dos con un extra).
 */
const RANK: Partial<Record<MoveClass, number>> = {
  brilliant: 0,
  great: 1,
  best: 2,
  excellent: 3,
  good: 4,
  tricky: 4.5,
  inaccuracy: 5,
  mistake: 6,
  miss: 6,
  blunder: 7,
}
export const near = (a: MoveClass, b: MoveClass) => a === b || (RANK[a] !== undefined && RANK[b] !== undefined && Math.abs(RANK[a] - RANK[b]) <= 1)

const BAD: MoveClass[] = ['mistake', 'miss', 'blunder']
const FINE: MoveClass[] = ['brilliant', 'great', 'best', 'excellent', 'good']
/** Discrepancia grave: uno dice Error, Error grave u Oportunidad perdida, y el otro, Buena o mejor. */
export const severe = (a: MoveClass, b: MoveClass) => (BAD.includes(a) && FINE.includes(b)) || (BAD.includes(b) && FINE.includes(a))

export interface Judged {
  group: Group
  ref: MoveClass
  ours: MoveClass
  rating: number
  before: Score
}

export interface Tally {
  n: number
  exact: number
  near: number
  severe: number
}
export function tally(rows: Pick<Judged, 'ref' | 'ours'>[]): Tally {
  return {
    n: rows.length,
    exact: rows.filter((r) => r.ref === r.ours).length,
    near: rows.filter((r) => near(r.ref, r.ours)).length,
    severe: rows.filter((r) => severe(r.ref, r.ours)).length,
  }
}

/** Nivel de quien mueve. */
export const LEVELS = ['menos de 1000', '1000–1399', '1400–1799', '1800–2199', '2200 o más']
export const levelOf = (rating: number) => LEVELS[[1000, 1400, 1800, 2200].filter((x) => rating >= x).length]

/** Posición antes de mover: igualada (menos de 1,5 peones), ventaja (hasta 4) o decidida (4 o más, o mate). */
export const KINDS = ['igualada', 'ventaja', 'decidida']
export function kindOf(before: Score): string {
  const cp = before.mate !== undefined ? Infinity : Math.abs(before.cp ?? 0)
  return cp < 150 ? KINDS[0] : cp < 400 ? KINDS[1] : KINDS[2]
}

/** Lo que se guarda de cada perfil en la línea base. */
export interface ProfileBase {
  /** Clase de cada jugada, una letra por jugada (`CODE`), por partida. */
  classes: Record<string, string>
  /** Precisión de blancas y negras por partida. */
  accuracy: Record<string, [number, number]>
  /** Huella de las evaluaciones de cada partida. */
  evals: Record<string, string>
}
export interface Baseline {
  note: string
  date: string
  reviewVersion: number
  profiles: Partial<Record<ProfileId, ProfileBase>>
}

export interface Measured {
  rows: Judged[]
  /** Precisión nuestra y de Chess.com, por jugador. */
  accuracy: { group: Group; ours: number; theirs: number }[]
}
export const accuracyError = (a: Measured['accuracy']) => (a.length ? a.reduce((s, x) => s + Math.abs(x.ours - x.theirs), 0) / a.length : 0)

export interface Change {
  /** `fail`: empeora la nota del examen. `warn`: baja una parte (clase, nivel o tipo de posición). */
  level: 'fail' | 'warn' | 'better'
  text: string
}

const byPart = (rows: Judged[]): [string, Judged[]][] => [
  ...ROWS.map((c): [string, Judged[]] => [SHORT[c], rows.filter((r) => r.ref === c)]),
  ...LEVELS.map((l): [string, Judged[]] => [`nivel ${l}`, rows.filter((r) => levelOf(r.rating) === l)]),
  ...KINDS.map((k): [string, Judged[]] => [`posición ${k}`, rows.filter((r) => kindOf(r.before) === k)]),
]

/** Qué cambia del examen entre la línea base y ahora. Los cálculos son repetibles: cualquier diferencia es de verdad. */
export function compare(was: Measured, now: Measured): Change[] {
  const exam = (m: Measured) => m.rows.filter((r) => r.group === 'exam')
  const [a, b] = [tally(exam(was)), tally(exam(now))]
  const out: Change[] = []
  const add = (name: string, x: number, y: number, higherIsBetter: boolean, digits = 0) => {
    if (x.toFixed(digits) === y.toFixed(digits)) return
    out.push({ level: y > x === higherIsBetter ? 'better' : 'fail', text: `${name}: ${x.toFixed(digits)} → ${y.toFixed(digits)}` })
  }
  add('aciertos exactos', a.exact, b.exact, true)
  add('misma clase o la vecina', a.near, b.near, true)
  add('discrepancias graves', a.severe, b.severe, false)
  const err = (m: Measured) => accuracyError(m.accuracy.filter((x) => x.group === 'exam'))
  add('desvío de la precisión', err(was), err(now), false, 2)
  const before = new Map(byPart(exam(was)))
  for (const [name, rows] of byPart(exam(now))) {
    const [x, y] = [tally(before.get(name)!), tally(rows)]
    const worse = [y.exact < x.exact && `aciertos ${x.exact} → ${y.exact}`, y.severe > x.severe && `graves ${x.severe} → ${y.severe}`].filter(Boolean)
    if (worse.length) out.push({ level: 'warn', text: `${name}: ${worse.join(', ')}` })
  }
  return out
}
