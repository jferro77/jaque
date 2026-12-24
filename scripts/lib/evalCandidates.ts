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

/** Tabla «Mate» de los criterios (sección 4), sin la regla de permitir mate corto, que va aparte. */
function mates(m: MoveReview, e: Evals): MoveClass {
  if (!judged(m)) return m.cls
  const b = e.before.mate
  const a = e.after.mate
  if (b !== undefined && b > 0) {
    if (a !== undefined && a > 0) return m.cls === 'good' && a - (b - 1) <= 6 ? 'excellent' : m.cls
    if (a !== undefined) return m.cls
    if (b <= 2) return 'miss'
    if (b >= 5 ? cp(e.after) >= 500 : cp(e.after) >= 1000) return 'good'
    return m.cls
  }
  if (b === undefined && a !== undefined && a < -3 && cp(e.before) <= -1000 && ['inaccuracy', 'mistake', 'blunder'].includes(m.cls)) return 'good'
  return m.cls
}

export const CANDIDATES: Candidate[] = [
  { id: 'mate-corto', name: 'Permitir mate en 3 o menos yendo perdido es Error', phase: 5, rule: shortMate },
  { id: 'pieza', name: 'Mate corto + dejar pieza en prise yendo perdido es Error', phase: 5, rule: (m, e) => (judged(m) && leavesPiece(m, e) ? 'mistake' : shortMate(m, e)) },
  { id: 'grave-material', name: 'Error grave exige perder material o permitir mate', phase: 5, rule: (m, e) => (m.cls === 'blunder' && !costsMaterial(m, e) ? 'mistake' : m.cls) },
  { id: 'miss-030', name: 'Oportunidad perdida desde 0,30 (hoy 0,40)', phase: 5, tuning: { missAfter: 0.3 } },
  { id: 'mates', name: 'Resto de la tabla de mates', phase: 4, rule: mates },
  { id: 'bandas', name: 'Bandas oficiales (0,02 / 0,05 / 0,10 / 0,20)', phase: 4, tuning: { excellent: 0.02, good: 0.05, inaccuracy: 0.1, mistake: 0.2 } },
  // winProb(+6,00) = 0,901.
  { id: 'brillante-6', name: 'Brillante: «ya ganado» desde +6 (hoy +7)', phase: 6, tuning: { brilliantDecided: 0.901 } },
]
