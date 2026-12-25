import { lazy, Suspense, useMemo, useState } from 'react'
import type { ImportedGame } from '../../lib/db'
import { openingName } from '../../lib/openingNames'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { useGameOpenings } from './gameOpenings'

const OpeningSheet = lazy(() => import('./OpeningSheet'))

interface Props {
  game: ImportedGame
  level: number
  onPlay: (fen: string, title: string) => void
  onLine: (lineId: string) => void
}

/** La apertura de la partida que se está viendo; al tocarla, se practica. Sin apertura conocida no sale nada. */
export default function GameOpeningBar({ game, level, onPlay, onLine }: Props) {
  const list = useMemo(() => [game], [game])
  const opening = useGameOpenings(list)(game.id)
  const [open, setOpen] = useState(false)
  const name = opening === undefined ? game.opening : opening?.name
  if (!name) return null
  const label = (
    <>
      <RichIcon name="book" color="var(--color-openings)" size={24} />
      <span className="line-clamp-3 min-w-0 flex-1 text-sm font-bold leading-tight" data-testid="game-opening">
        {openingName(name)}
      </span>
    </>
  )
  // Mientras no se sabe dónde acaba la teoría, solo el nombre.
  if (!opening) return <p className="flex min-h-12 items-center gap-2.5 px-3">{label}</p>
  return (
    <>
      <button
        className="flex min-h-12 w-full items-center gap-2.5 rounded-[14px] bg-gray-800 px-3 py-1.5 text-left hover:bg-gray-700 md:w-auto"
        onClick={() => setOpen(true)}
      >
        {label}
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand">
          {t('Practicar')} <Icon name="arrow" size={16} />
        </span>
      </button>
      {open && (
        <Suspense fallback={null}>
          <OpeningSheet game={game} opening={opening} level={level} onPlay={onPlay} onLine={onLine} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
