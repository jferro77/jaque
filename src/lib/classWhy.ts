import { Chess } from './chessjs.ts'
import { playUci } from './chess.ts'
import { materialCost, moveIdea } from './moveWhy.ts'
import { classByLoss, ERROR_CLASSES, THREATS, TUNING, type MoveClass, type MoveReview } from './review.ts'

/**
 * «¿Por qué esta clase?» en datos para dibujar (`features/review/WhyBar`). Si la decidió la pérdida, una regla con las
 * fronteras de `TUNING`; si la decidió otra cosa (mate, regalo del rival, sacrificio…), lo que pesó, y nunca la regla de
 * pérdidas, que diría otra clase.
 */

/** Clases que salen de la pérdida, de mejor a peor. */
export const SCALE = ['best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder'] as const satisfies readonly MoveClass[]

/** Pérdida en la que acaba cada clase menos la última (se lee al usarlo: los scripts cambian `TUNING`). */
export const lossEdges = (): number[] => [TUNING.best, TUNING.excellent, TUNING.good, TUNING.inaccuracy, TUNING.mistake]
/** Donde acaba el dibujo de Error grave (más pérdida se queda en el borde). */
const LAST = 0.75

export type WhyKey =
  | 'book'
  | 'forced'
  | 'sacrifice'
  | 'only'
  | 'problem'
  | 'gift'
  | 'won'
  | 'mateLost'
  | 'mateLonger'
  | 'mateAllowed'
  | 'mateLate'
  | 'mateSooner'
  | 'notWorse'
  | 'noMaterial'

export type ClassWhy =
  /** `at`: posición (0..1) en una regla con las seis clases a la misma anchura; siempre cae dentro de la clase puesta. */
  | { kind: 'scale'; at: number; loss: number }
  /** Dos cantidades (0..1) que se comparan. */
  | { kind: 'bars'; key: WhyKey; a: number; b: number }
  | { kind: 'rule'; key: WhyKey }

const unit = (x: number) => Math.max(0, Math.min(1, x))

function scale(cls: MoveClass, loss: number): ClassWhy | null {
  const i = (SCALE as readonly MoveClass[]).indexOf(cls)
  if (i < 0) return null
  const edges = [0, ...lossEdges(), LAST]
  // La pérdida se guarda redondeada: justo en la frontera podría caer en la clase de al lado.
  const inside = Math.max(0.04, Math.min(0.96, (loss - edges[i]) / (edges[i + 1] - edges[i])))
  return { kind: 'scale', at: (i + inside) / SCALE.length, loss }
}

/** Por qué la jugada tiene su clase; null si no se sabe (revisiones viejas, sin el motivo guardado). */
export function classWhy(m: MoveReview): ClassWhy | null {
  const drop = Math.max(0, m.wpBefore - m.wpAfter)
  const bars = (key: WhyKey, a: number, b: number): ClassWhy => ({ kind: 'bars', key, a: unit(a), b: unit(b) })
  if (m.cls === 'book') return { kind: 'rule', key: 'book' }
  if (m.cls === 'forced') return { kind: 'rule', key: 'forced' }
  if (!m.reason) return classByLoss(drop) === m.cls ? scale(m.cls, drop) : null
  const { rule, loss, value } = m.reason
  switch (rule) {
    case 'book':
    case 'theory':
      return { kind: 'rule', key: 'book' }
    case 'forced':
      return { kind: 'rule', key: 'forced' }
    case 'top':
      return scale(m.cls, 0)
    case 'loss':
      // Con mate en el tablero la pérdida se cuenta en jugadas de mate, no en puntos: no va en la regla.
      if (Math.abs(loss - drop) > 0.005) return { kind: 'rule', key: m.wpBefore > 0.5 ? 'mateLonger' : 'mateSooner' }
      return scale(m.cls, loss)
    case 'mateLonger':
    case 'mateLate':
      return { kind: 'rule', key: rule }
    case 'sacrifice':
      return { kind: 'rule', key: 'sacrifice' }
    case 'only':
      return bars('only', m.wpAfter, m.wpAfter - (value ?? m.gap ?? 0))
    case 'problem':
      return bars('problem', 1 - m.wpAfter, 1 - m.wpAfter - (value ?? 0))
    case 'gift':
      return bars('gift', value ?? 0, loss)
    case 'softened':
      return bars(m.wpAfter >= TUNING.blunderBelow ? 'notWorse' : 'noMaterial', m.wpBefore, m.wpAfter)
    case 'won':
    case 'mateLost':
    case 'mateAllowed':
      return bars(rule, m.wpBefore, m.wpAfter)
  }
}

/**
 * La amenaza que se escapó con un fallo: la respuesta que lo castiga (UCI), solo si se comprueba qué consigue (mate,
 * material o una amenaza concreta) y si no seguía siendo la respuesta a la mejor jugada.
 */
export function escapedThreat(m: MoveReview): string | undefined {
  const reply = m.replyPv[0]
  if (!reply || !ERROR_CLASSES.includes(m.cls)) return undefined
  const mate = (m.evalAfter.mate ?? 0) * (m.color === 'w' ? 1 : -1)
  if (mate < 0) return reply
  if (reply === m.bestPv[1]) return undefined
  if (materialCost(m.fenBefore, m.uci, m.replyPv, m.bestPv)) return reply
  const after = new Chess(m.fenBefore)
  if (!playUci(after, m.uci)) return undefined
  const idea = moveIdea(after.fen(), m.replyPv)
  return idea && THREATS.includes(idea.kind) ? reply : undefined
}
