import { moveNumber } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { NEEDS_BEST, type TryJudge, type TreeMove } from '../../lib/variationTree'

/** ¿La hicieron las blancas? (mueven las negras después) */
export const byWhite = (n: Pick<TreeMove, 'fen'>) => n.fen.split(' ')[1] === 'b'

/** Número y jugada: «18… Ab4». */
export const moveLabel = (n: TreeMove) => `${moveNumber(n.fen) - (byWhite(n) ? 0 : 1)}${byWhite(n) ? '.' : '…'} ${localSan(n.san)}`

/** Flechas de una jugada de la variante: la mejor del que movió (si era «buena» o peor) y tu mejor respuesta. */
export function variationArrows(node: TreeMove<TryJudge>, userIsWhite: boolean): { best?: string; reply?: string } {
  const d = node.data
  if (!d) return {}
  const rivalMoved = byWhite(node) !== userIsWhite
  return {
    best: NEEDS_BEST.includes(d.cls) && d.bestUci && d.bestUci !== node.uci ? d.bestUci : undefined,
    reply: rivalMoved && d.replyPv[0] ? d.replyPv[0] : undefined,
  }
}

