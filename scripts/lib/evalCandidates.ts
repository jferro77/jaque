/**
 * Reglas propuestas en `docs/criterios-analisis.md` que la app todavía NO aplica. `npm run eval:review -- --try` mide qué
 * pasaría con cada una, por separado, en el grupo de ajuste y en el de examen. Implantarlas es cosa de las Fases 4–6.
 */
import { Chess } from 'chess.js'
import { playUci } from '../../src/lib/chess.ts'
import { lineBalance } from '../../src/lib/moveWhy.ts'
import { enPrise, TUNING, type MoveClass, type MoveReview, type Score } from '../../src/lib/review.ts'

/** Evaluación antes (con la mejor) y después de la jugada, desde quien mueve. */
export interface Evals {
  before: Score
  after: Score
}
export interface Candidate {
  id: string
  name: string
  phase: number
  tuning?: Partial<typeof TUNING>
  /** Clase nueva de una jugada ya clasificada (no cambia lo que se decide después a partir de ella). */
  rule?: (m: MoveReview, e: Evals) => MoveClass
}

const cp = (s: Score) => (s.mate !== undefined ? (s.mate > 0 ? 10000 : -10000) : (s.cp ?? 0))
const judged = (m: MoveReview) => m.cls !== 'book' && m.cls !== 'forced'

/** Permite mate en 3 o menos cuando ya perdía por más de 3 (y no lo recibía ya). */
export const allowsShortMate = (e: Evals) => e.before.mate === undefined && cp(e.before) < -300 && e.after.mate !== undefined && e.after.mate < 0 && e.after.mate >= -3

const shortMate = (m: MoveReview, e: Evals): MoveClass => (judged(m) && allowsShortMate(e) ? 'mistake' : m.cls)

function leavesPiece(m: MoveReview, e: Evals): boolean {
  if (e.before.mate !== undefined || cp(e.before) > -400 || cp(e.before) - cp(e.after) < 100) return false
  const after = new Chess(m.fenBefore)
  return !!playUci(after, m.uci) && !after.isGameOver() && enPrise(after, m.color).some((p) => VALUE_MIN.has(p.type) && p.gain >= 2)
}
const VALUE_MIN = new Set(['n', 'b', 'r', 'q'])

/** ¿Cuesta 2 puntos de material o más frente a la mejor, o permite mate? */
function costsMaterial(m: MoveReview, e: Evals): boolean {
  if (e.after.mate !== undefined && e.after.mate < 0) return true
  const played = lineBalance(m.fenBefore, [m.uci, ...m.replyPv])?.net ?? 0
  return (lineBalance(m.fenBefore, m.bestPv)?.net ?? 0) - played >= 2
}

export const CANDIDATES: Candidate[] = [
  { id: 'mate-corto', name: 'Permitir mate en 3 o menos yendo perdido es Error', phase: 5, rule: shortMate },
  { id: 'pieza', name: 'Mate corto + dejar pieza en prise yendo perdido es Error', phase: 5, rule: (m, e) => (judged(m) && leavesPiece(m, e) ? 'mistake' : shortMate(m, e)) },
  { id: 'grave-material', name: 'Error grave exige perder material o permitir mate', phase: 5, rule: (m, e) => (m.cls === 'blunder' && !costsMaterial(m, e) ? 'mistake' : m.cls) },
  { id: 'miss-030', name: 'Oportunidad perdida desde 0,30 (hoy 0,40)', phase: 5, tuning: { missAfter: 0.3 } },
  // winProb(+6,00) = 0,901.
  { id: 'brillante-6', name: 'Brillante: «ya ganado» desde +6 (hoy +7)', phase: 6, tuning: { brilliantDecided: 0.901 } },
]
