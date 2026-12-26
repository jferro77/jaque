import type { ImportedGame } from '../../lib/db'
import { kindsOf } from '../../lib/gameKind'
import RichIcon from '../../ui/RichIcon'
import { KIND_LOOK } from './kindLook'

/** Qué tipo de partida es (960, contra un bot…). En una normal no sale nada. */
export default function KindChips({ game }: { game: ImportedGame }) {
  return kindsOf(game).map((k) => {
    if (k === 'normal') return null
    const { icon, label } = KIND_LOOK[k]
    return (
      <span key={k} className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gray-700 px-2 py-0.5 text-xs font-bold text-gray-100" data-testid={`kind-${k}`}>
        <RichIcon name={icon} size={14} /> {label}
      </span>
    )
  })
}
