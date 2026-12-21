import type { CSSProperties } from 'react'
import { tierOf } from '../../lib/playerLevel'
import type { Item } from '../../lib/collection'
import MiniBoard from '../board/MiniBoard'
import Coach from '../../ui/Coach'
import { LevelBadge } from '../../ui/game'

/** Diversión F7: cómo se dibuja cada desbloqueable (vista previa). */

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w'
/** Cuatro piezas de cada color en a–d (filas 2 y 1): se recorta ese trozo de un tablero al doble de tamaño. */
const PIECES_FEN = '8/8/8/8/8/8/NBQK4/nbqk4 w'

/** Dibujo de un desbloqueable (vista previa con lo suyo, aunque no esté equipado). */
export function ItemArt({ item, size = 72, level = 1 }: { item: Item; size?: number; level?: number }) {
  if (item.kind === 'board')
    return (
      // «Del tema» con los colores del tema, no con el tablero equipado (que va en línea en `:root`).
      <span style={{ '--board-light': item.light ?? 'var(--theme-board-light)', '--board-dark': item.dark ?? 'var(--theme-board-dark)' } as CSSProperties}>
        <MiniBoard fen={START} size={size} />
      </span>
    )
  if (item.kind === 'pieces')
    return (
      <span data-pieces={item.value} className="block overflow-hidden rounded-[8px]" style={{ width: size, height: size / 2 }}>
        <span className="block" style={{ marginTop: -size * 1.5 }}>
          <MiniBoard fen={PIECES_FEN} size={size * 2} />
        </span>
      </span>
    )
  if (item.kind === 'coach') return <Coach mood="celebra" size={size} acc={item.value} />
  const tier = tierOf(level)
  return <LevelBadge level={level} glyph={tier.glyph} color={tier.color} frame={item.value} size={Math.round(size * 0.82)} />
}
