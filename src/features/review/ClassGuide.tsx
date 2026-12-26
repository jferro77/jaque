import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { guideExample } from '../../lib/classGuide'
import { landing, playUci } from '../../lib/chess'
import { escapedThreat } from '../../lib/classWhy'
import { localSan } from '../../lib/openings'
import { CLASS_INFO, CLASS_ORDER, explain, type MoveClass } from '../../lib/review'
import { Chess } from '../../lib/chessjs'
import { t } from '../../i18n'
import { trapFocus } from '../../ui/focus'
import Icon from '../../ui/Icon'
import Board from '../board/Board'
import ArrowLegend from './ArrowLegend'
import { reviewArrows, toBoardArrows } from './arrows'
import MoveBadge from './MoveBadge'
import WhyBar from './WhyBar'

/** Qué significa cada clase, en una frase. */
const MEANS: Record<MoveClass, string> = {
  brilliant: t('Un sacrificio que funciona.'),
  great: t('La única buena, y no era obvia.'),
  best: t('No había nada mejor.'),
  excellent: t('Casi tan buena como la mejor.'),
  good: t('Vale, pero había algo mejor.'),
  tricky: t('Pierde un poco, pero pone una trampa.'),
  book: t('Apertura conocida.'),
  forced: t('No había otra legal.'),
  inaccuracy: t('Un fallo pequeño.'),
  mistake: t('Un fallo claro.'),
  miss: t('El rival falla y no lo aprovechas.'),
  blunder: t('Pierdes material o permites mate.'),
}

/**
 * Guía de las 12 clases: se elige una y se ve en el tablero, con una jugada real que la app clasifica así. El diálogo no
 * crece al abrirse (`animate-pop`): el tablero se mide al montarse y saldría pequeño.
 */
export default function ClassGuide({ initial, onClose }: { initial: MoveClass; onClose: () => void }) {
  const [cls, setCls] = useState(initial)
  /** Clase cuya jugada ya se ha hecho: primero se ve la posición y al momento, la jugada. */
  const [done, setDone] = useState<MoveClass | null>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    dialog.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      } else if (e.key === 'Tab') trapFocus(e, dialog.current)
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        const d = e.key === 'ArrowRight' ? 1 : CLASS_ORDER.length - 1
        setCls((c) => CLASS_ORDER[(CLASS_ORDER.indexOf(c) + d) % CLASS_ORDER.length])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => setDone(cls), 650)
    return () => window.clearTimeout(id)
  }, [cls])

  const { m, after, why, arrows } = useMemo(() => {
    const { move: m, prev } = guideExample(cls)
    const c = new Chess(m.fenBefore)
    playUci(c, m.uci)
    return { m, after: c.fen(), why: explain(m, undefined, true, prev), arrows: reviewArrows(m, escapedThreat(m), false) }
  }, [cls])
  const played = done === cls

  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-2 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 animate-fade bg-gray-950/70 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="class-guide-title"
        className="relative max-h-[calc(100dvh-1rem)] w-full max-w-3xl animate-fade overflow-y-auto rounded-[18px] bg-gray-800 p-3 shadow-2xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="class-guide-title" className="text-xl font-extrabold">
            {t('Las 12 clases')}
          </h2>
          <button className="btn btn-ghost min-h-10 px-3" onClick={onClose} aria-label={t('Cerrar')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-6 gap-1 md:grid-cols-12" role="group" aria-label={t('Clases')}>
          {CLASS_ORDER.map((c) => (
            <button
              key={c}
              className={`grid h-11 place-items-center rounded-[10px] transition-transform ${c === cls ? 'scale-105 bg-gray-600 ring-2 ring-brand' : 'hover:bg-gray-700'}`}
              aria-pressed={c === cls}
              onClick={() => setCls(c)}
            >
              <MoveBadge cls={c} size={30} />
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start md:gap-5">
          <div className="mx-auto w-full max-w-[min(100%,46dvh)] space-y-2 md:max-w-none">
            <Board
              key={cls}
              fen={played ? after : m.fenBefore}
              orientation={m.color === 'w' ? 'white' : 'black'}
              lastMove={played ? m.uci : undefined}
              brushArrows={played ? toBoardArrows(arrows) : undefined}
              badge={played ? { square: landing(m.uci, m.san), node: <MoveBadge cls={m.cls} size="fill" /> } : undefined}
            />
            <ArrowLegend kinds={played ? arrows.map((a) => a.kind) : []} mine />
          </div>
          <div className="space-y-2.5" aria-live="polite">
            <div>
              <p className="text-2xl font-extrabold leading-tight" style={{ color: CLASS_INFO[m.cls].ink }} data-testid="guide-class">
                {CLASS_INFO[m.cls].name}
              </p>
              <p className="font-semibold">{MEANS[cls]}</p>
            </div>
            <WhyBar m={m} />
            <p className="text-sm text-gray-300">
              <b className="text-gray-100">
                {m.fenBefore.split(' ')[5]}
                {m.color === 'w' ? '.' : '…'} {localSan(m.san)}
              </b>{' '}
              {why}
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
