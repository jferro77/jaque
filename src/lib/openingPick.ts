import type { OpeningEntry } from '../content/openingIndex.ts'
import { riskOf } from './guideFacts.ts'
import type { OpeningFacts } from './openingFacts.ts'
import type { RepSlot } from './repertoire.ts'

/**
 * Encontrar tu apertura (docs/plan-aperturas.md, propuestas 7 y 8): de cuatro respuestas a una recomendación, y el orden de
 * las aperturas según lo que quieres hacer. Todo sale de las cifras medidas de cada una (openingFacts.ts).
 */
export const GOALS = ['trampas', 'ataque', 'tranquilo', 'poco'] as const
export type Goal = (typeof GOALS)[number]
export const isGoal = (x: unknown): x is Goal => GOALS.includes(x as Goal)

export const SLOTS: RepSlot[] = ['white', 'vsE4', 'vsD4']

export interface Taste {
  /** Qué te divierte más. */
  style: 'trampas' | 'ataque' | 'tranquilo'
  /** ¿Entregas material para atacar antes? */
  give: boolean
  board: 'abierto' | 'cerrado'
  study: 'poco' | 'normal' | 'mucho'
}

/** Lo guardado puede venir de otra versión: si no se entiende, se vuelve a preguntar. */
export function reviveTaste(x: unknown): Taste | null {
  const v = (x ?? {}) as Partial<Taste>
  const ok =
    ['trampas', 'ataque', 'tranquilo'].includes(v.style!) &&
    typeof v.give === 'boolean' &&
    ['abierto', 'cerrado'].includes(v.board!) &&
    ['poco', 'normal', 'mucho'].includes(v.study!)
  return ok ? { style: v.style!, give: v.give!, board: v.board!, study: v.study! } : null
}

/** Una apertura con sus cifras y lo que entrega (`gives` de la ficha de su guía; vacío si no tiene). */
export interface Candidate {
  entry: OpeningEntry
  facts: OpeningFacts
  gives: string
}

/** Nivel de un repertorio del curso, por su id («n3-e4-caro»). */
export const repLevel = (rep: string) => Number(rep[1])
/** Nivel desde el que se estudia; las guías valen para cualquiera. */
export const fromLevel = (e: OpeningEntry) => (e.reps ? repLevel(e.reps[0]) : 1)

/** Qué repertorio toca: el más completo que no pase de tu nivel; para estudiar poco, el primero. */
export function repIndex(e: OpeningEntry, level: number, short = false): number {
  if (!e.reps || short) return 0
  return Math.max(0, e.reps.findLastIndex((r) => repLevel(r) <= level))
}

/** La cifra que mide cada cosa. En «poco», menos es mejor. */
export function goalValue(goal: Goal, f: OpeningFacts): number {
  return goal === 'trampas' ? f.first[0] : goal === 'ataque' ? f.mates : goal === 'tranquilo' ? f.first[1] : f.study[0]
}

/**
 * Para jugar tranquilo no basta con que la gente falle poco: tampoco puede entregar nada ni dejarte mal si el rival acierta
 * (la Kan, por ejemplo, tiene pocos errores y algo de riesgo), ni ser una carrera entre dos ataques (la Najdorf y el Dragón).
 */
export const fitsGoal = (goal: Goal, c: Candidate) => goal !== 'tranquilo' || (riskOf(c.facts) === 1 && !c.gives && !c.facts.race)

/** De más a menos adecuada para lo que quieres. */
export function rankByGoal(goal: Goal, list: Candidate[]): Candidate[] {
  const sign = goal === 'poco' ? 1 : -1
  return list.filter((c) => fitsGoal(goal, c)).sort((a, b) => sign * (goalValue(goal, a.facts) - goalValue(goal, b.facts)))
}

export type Reason = Goal | 'abierto' | 'cerrado' | 'cerca'
export interface Pick extends Candidate {
  /** Repertorio que toca (índice en `entry.reps`). */
  rep: number
  /** Lo que más pesa para recomendarla; «cerca»: ninguna de su grupo da de verdad lo que pides. */
  reason: Reason
}

/** Dónde cae `v` entre las demás de su grupo: 0 la que menos, 1 la que más. */
const place = (v: number, all: number[]) => {
  const [lo, hi] = [Math.min(...all), Math.max(...all)]
  return hi > lo ? (v - lo) / (hi - lo) : 0.5
}

/** Se puede decir de ella: destaca (el 40 % más alto) entre todas las aperturas, no solo en su grupo. */
const stands = (v: number, all: number[]) => all.filter((x) => x <= v).length >= 0.6 * all.length

/** Aperturas de un grupo (blancas, contra 1.e4 o contra 1.d4), la mejor para ti primero. */
export function recommend(taste: Taste, level: number, slot: RepSlot, list: Candidate[]): Pick[] {
  const group = list.filter((c) => c.entry.slot === slot)
  const fit = (f: (c: Candidate) => number, c: Candidate) => place(f(c), group.map(f))
  return group
    .map((c, order) => {
      const rep = repIndex(c.entry, level, taste.study === 'poco')
      const suits = fitsGoal(taste.style, c)
      const style = suits ? fit((x) => goalValue(taste.style, x.facts), c) : 0
      const open = fit((x) => x.facts.pawns, c)
      const board = taste.board === 'abierto' ? open : 1 - open
      const little = 1 - fit((x) => x.facts.study[repIndex(x.entry, level, taste.study === 'poco')], c)
      const all = (f: (x: Candidate) => number) => stands(f(c), list.map(f))
      const weights: [Reason, number, number, boolean][] = [
        [taste.style, 4, style, suits && all((x) => goalValue(taste.style, x.facts))],
        [taste.board, 1.5, board, all((x) => (taste.board === 'abierto' ? 1 : -1) * x.facts.pawns)],
        ['poco', { poco: 3, normal: 0.5, mucho: 0 }[taste.study], little, all((x) => -x.facts.study[0])],
      ]
      const gap = fromLevel(c.entry) - level
      const score =
        weights.reduce((sum, [, w, v]) => sum + w * v, 0) +
        (c.gives ? (!taste.give ? -5 : taste.style === 'tranquilo' ? 0 : 1.5) : 0) -
        // Por encima de tu nivel cuesta; muy por debajo, un poco.
        (gap > 0 ? gap : 0) -
        (c.entry.reps ? 0.3 * Math.max(0, level - repLevel(c.entry.reps.at(-1)!)) : 0)
      // Primero lo que más te divierte; si no destaca en eso, lo que más cuente de lo demás.
      const best = weights.filter(([, w, , ok]) => w >= 1 && ok).sort((a, b) => Number(b[0] === taste.style) - Number(a[0] === taste.style) || b[1] * b[2] - a[1] * a[2])[0]
      return { pick: { ...c, rep, reason: best?.[0] ?? 'cerca' } satisfies Pick, score, order }
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((x) => x.pick)
}

const WORDS: Record<Goal, string[]> = {
  trampas: ['trampa', 'trampas', 'celada', 'poner trampas', 'trap', 'traps', 'set traps', 'tricky'],
  ataque: ['ataque', 'atacar', 'atacar al rey', 'agresiva', 'mate', 'attack', 'attack the king', 'attacking', 'aggressive'],
  tranquilo: ['tranquila', 'tranquilo', 'jugar tranquilo', 'solida', 'solido', 'segura', 'calm', 'quiet', 'play calmly', 'solid', 'safe'],
  poco: ['facil', 'sencilla', 'poca teoria', 'estudiar poco', 'poco estudio', 'easy', 'simple', 'little theory', 'study little'],
}

/** Lo que quieres hacer, si es eso lo escrito en el buscador (sin tildes y en minúsculas). */
export function findGoals(query: string): Goal[] {
  const q = query.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  if (q.length < 4) return []
  return GOALS.filter((g) => WORDS[g].some((w) => w.startsWith(q) || (w.length >= 4 && q.split(/\s+/).includes(w))))
}
