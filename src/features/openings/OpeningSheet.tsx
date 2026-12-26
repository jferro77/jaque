import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Chess } from '../../lib/chessjs'
import type { ImportedGame } from '../../lib/db'
import { openingFamily, theoryFen, type GameOpening } from '../../lib/gameOpening'
import { openingName } from '../../lib/openingNames'
import { t } from '../../i18n'
import { trapFocus } from '../../ui/focus'
import { GameButton } from '../../ui/game'
import Icon from '../../ui/Icon'
import MiniBoard from '../board/MiniBoard'
import { lineForGame } from './practiceLines'

interface Props {
  game: ImportedGame
  opening: GameOpening
  level: number
  onPlay: (fen: string, title: string) => void
  onLine: (lineId: string) => void
  onClose: () => void
}

/** Practicar la apertura de una partida: jugarla contra el entrenador desde donde acaba la teoría, o ensayar su línea. */
export default function OpeningSheet({ game, opening, level, onPlay, onLine, onClose }: Props) {
  const fen = useMemo(() => theoryFen(game.moves, opening.ply), [game, opening])
  const over = useMemo(() => new Chess(fen).isGameOver(), [fen])
  /** `undefined`: buscando; `null`: ni en tu repertorio ni en el curso. */
  const [found, setFound] = useState<Awaited<ReturnType<typeof lineForGame>>>()
  const dialog = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    lineForGame(game, opening, level).then(setFound, () => setFound(null))
  }, [game, opening, level])

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    dialog.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      } else if (e.key === 'Tab') trapFocus(e, dialog.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" onClick={onClose}>
      <div className="absolute inset-0 animate-fade bg-gray-950/70 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="opening-sheet-title"
        tabIndex={-1}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-sm animate-pop flex-col items-center gap-4 overflow-y-auto rounded-[22px] bg-gray-800 p-5 text-center shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="btn btn-ghost absolute right-2 top-2 px-2" aria-label={t('Cerrar')} onClick={onClose}>
          <Icon name="close" size={20} />
        </button>
        <h2 id="opening-sheet-title" className="px-8 text-lg font-extrabold leading-tight">
          {openingName(opening.name)}
        </h2>
        <MiniBoard fen={fen} orientation={game.userColor} size={200} className="shadow-lg" />
        {!over && (
          <GameButton icon="swords" className="w-full" onClick={() => onPlay(fen, openingFamily(opening.name))}>
            {t('Jugarla')}
          </GameButton>
        )}
        {found && (
          <button className="btn min-h-12 w-full" onClick={() => onLine(found.line.id)} data-testid="opening-line">
            <Icon name={found.own ? 'refresh' : 'lessons'} size={18} />
            <span className="min-w-0 text-left leading-tight">
              {found.own ? t('Repasar tu línea') : t('Aprender las jugadas')}
              <span className="line-clamp-2 block text-xs font-semibold text-gray-400">{found.line.name}</span>
            </span>
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}
