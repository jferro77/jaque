/**
 * Reglas propuestas en `docs/criterios-analisis.md` que la app todavía NO aplica. `npm run eval:review -- --try` mide qué
 * pasaría con cada una, por separado, en el grupo de ajuste y en el de examen. Las de la Fase 5 ya están implantadas o
 * descartadas (cifras en `docs/plan-analisis-2.md`); queda la de la Fase 6.
 */
import type { MoveClass, MoveReview, Score, TUNING } from '../../src/lib/review.ts'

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

export const CANDIDATES: Candidate[] = [
  // winProb(+6,00) = 0,901.
  { id: 'brillante-6', name: 'Brillante: «ya ganado» desde +6 (hoy +7)', phase: 6, tuning: { brilliantDecided: 0.901 } },
]
