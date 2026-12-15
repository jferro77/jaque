import { localSan } from '../../lib/openings'
import { NEEDS_BEST, type TryJudge, type TreeMove } from '../../lib/variationTree'

/** Número y jugada: «18… Ab4». */
export const moveLabel = (n: TreeMove) => `${Math.floor(n.ply / 2) + 1}${n.ply % 2 ? '…' : '.'} ${localSan(n.san)}`

/** Flechas de una jugada de la variante: la mejor del que movió (si era «buena» o peor) y tu mejor respuesta. */
export function variationArrows(node: TreeMove<TryJudge>, userIsWhite: boolean): { best?: string; reply?: string } {
  const d = node.data
  if (!d) return {}
  const rivalMoved = (node.ply % 2 === 0) !== userIsWhite
  return {
    best: NEEDS_BEST.includes(d.cls) && d.bestUci && d.bestUci !== node.uci ? d.bestUci : undefined,
    reply: rivalMoved && d.replyPv[0] ? d.replyPv[0] : undefined,
  }
}

