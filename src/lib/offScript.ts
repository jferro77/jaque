import { lineScore } from './bot.ts'
import { playUci } from './chess.ts'
import { Chess } from './chessjs.ts'
import { GUIDE_TOLERANCE } from './guide.ts'
import { planAfter, planText } from './moveFacts.ts'
import { moveIdea } from './moveIdea.ts'
import { ownIdea, type EngineLine } from './review.ts'

/**
 * Cuando el rival se sale del guion ya no hay nada escrito: dice el motor si tu jugada vale (mismo listón que las guías), y
 * el porqué sale de lo que se ve en el tablero, con las mismas explicaciones que la revisión de partidas.
 */

/** Desde aquí vas ganando: cualquier jugada que lo mantenga vale. */
const WINNING = 300
/** Lo que tiene que perder una jugada del rival para llamarla error (centipeones). */
export const RIVAL_ERROR = 100

/** ¿Vale una jugada que deja `played` cuando se podía tener `best`? (centipeones, desde el lado del alumno). */
export const goodEnough = (best: number, played: number) => best - played <= (played >= WINNING ? WINNING : GUIDE_TOLERANCE)

/** ¿Se ha equivocado el rival? `before`: sus líneas antes de mover; `after`: las del alumno después. */
export function rivalSlipped(before: EngineLine[], after: EngineLine[]): boolean {
  if (!before.length || !after.length) return false
  const best = Math.max(...before.map(lineScore))
  const kept = -Math.max(...after.map(lineScore))
  // Aunque la jugada sea floja, solo es un error que aprovechar si deja al alumno mejor.
  return best - kept >= RIVAL_ERROR && kept <= -GUIDE_TOLERANCE
}

export interface Shown {
  san: string
  uci: string
}

/** Qué consigue una jugada, en una o dos frases. `pv`: cómo sigue; `prev`, la jugada anterior; `plan`, contar también qué viene después. */
export function tellMove(fen: string, uci: string, pv: string[], prev?: Shown, plan = false): string {
  const main = ownIdea({ fenBefore: fen, uci, replyPv: pv }, prev) || moveIdea(fen, uci)
  if (!plan) return main
  const c = new Chess(fen)
  if (!playUci(c, uci) || c.isGameOver()) return main
  return [main, planText(planAfter(fen, uci, pv))].filter(Boolean).join(' ')
}
