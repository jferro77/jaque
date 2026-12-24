import type { MoveReview } from '../../lib/review'
import type { BoardArrow } from '../board/Board'

/**
 * Flechas de la revisión: tu jugada (fina), la mejor (gruesa, con estrella) y la amenaza que se escapó (a rayas, con
 * aviso). Se distinguen por el trazo y el dibujo, no solo por el color. Los pinceles están en `board/Board.tsx`.
 */
export type ArrowKind = 'played' | 'best' | 'threat'

const STAR = 'M50 33l5.2 10.6 11.7 1.7-8.5 8.2 2 11.6L50 59.6l-10.4 5.5 2-11.6-8.5-8.2 11.7-1.7z'
/** Dibujo sobre la flecha, en una casilla de 100×100. */
export const ARROW_MARK: Record<ArrowKind, string> = {
  played: '',
  best: `<circle cx="50" cy="50" r="21" fill="#15781B" stroke="#fff" stroke-width="4"/><path d="${STAR}" fill="#fff"/>`,
  threat: '<path d="M50 27L75 71H25z" fill="#c62828" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M50 42v13M50 62v1" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
}
export const ARROW_COLOR: Record<ArrowKind, string> = { played: '#1c4fa8', best: '#15781B', threat: '#c62828' }

/**
 * Qué flechas tocan. `before`: el tablero enseña la posición de antes («Ver la mejor»), donde la amenaza aún no existe.
 * Tu jugada solo lleva flecha si hay otra con la que compararla: sola, ya la marcan las casillas y la insignia.
 */
export function reviewArrows(m: Pick<MoveReview, 'uci' | 'bestUci' | 'cls'>, threat: string | undefined, before: boolean): { kind: ArrowKind; uci: string }[] {
  const best = m.bestUci && m.bestUci !== m.uci && (before || (m.cls !== 'book' && m.cls !== 'forced')) ? m.bestUci : undefined
  const danger = before ? undefined : threat
  if (!best && !danger) return []
  return [
    { kind: 'played', uci: m.uci },
    ...(danger ? [{ kind: 'threat' as const, uci: danger }] : []),
    ...(best ? [{ kind: 'best' as const, uci: best }] : []),
  ]
}

export const toBoardArrows = (list: { kind: ArrowKind; uci: string }[]): BoardArrow[] =>
  list.map(({ kind, uci }) => ({ uci, brush: kind, hilite: true, mark: ARROW_MARK[kind] || undefined }))
