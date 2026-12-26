import { useEffect, useRef, useState } from 'react'
import { Chess, SQUARES, type Square } from '../../lib/chessjs'
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { MouchEvent } from 'chessground/types'
import { pieceName, type Color } from '../../lib/chess'
import { boardFen, castlingRoom, keepOneKing, parsePlacement, putPiece, setupFen, setupFromFen, setupIssue, type Placement, type Setup, type SetupIssue } from '../../lib/positionSetup'
import { PieceImg } from '../vision/GridBoard'
import { GameButton } from '../../ui/game'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'

const ROLES = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'] as const
const LETTERS = ['k', 'q', 'r', 'b', 'n', 'p'] as const
/** Mover piezas, borrar o la pieza que se pone al tocar (letra FEN). */
type Tool = 'move' | 'erase' | (string & {})

/** Movimiento a partir del cual es un arrastre y no un toque. */
const DRAG_PX = 8

const isWhite = (p: string) => p !== p.toLowerCase()
const label = (p: string) => (isWhite(p) ? t('{piece} (blancas)', { piece: pieceName(p.toLowerCase()) }) : t('{piece} (negras)', { piece: pieceName(p.toLowerCase()) }))
/** `P` → `wp`, `n` → `bN` (nombres de `PieceImg`). */
const imgCode = (p: string) => (isWhite(p) ? 'w' : 'b') + (p.toLowerCase() === 'p' ? 'p' : p.toUpperCase())

const ISSUE: Record<SetupIssue, string> = {
  whiteKing: t('Falta el rey blanco.'),
  blackKing: t('Falta el rey negro.'),
  pawnRank: t('Un peón no puede estar en la primera ni en la última fila.'),
  whitePawns: t('Hay más de 8 peones blancos.'),
  blackPawns: t('Hay más de 8 peones negros.'),
  whiteMany: t('Hay más de 16 piezas blancas.'),
  blackMany: t('Hay más de 16 piezas negras.'),
  rivalInCheck: t('Le toca a quien ya podría comerse al rey: cambia el turno o mueve una pieza.'),
}

/** Monta una posición a mano: tocar una pieza y luego las casillas, o arrastrarla al tablero. */
export default function PositionEditor({ fen, orientation, onDone, onCancel }: { fen: string; orientation: Color; onDone: (fen: string) => void; onCancel: () => void }) {
  const [setup, setSetup] = useState<Setup>(() => setupFromFen(fen))
  const [tool, setTool] = useState<Tool>('move')
  const [side, setSide] = useState(orientation)
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const pieces = setup.pieces
  const setPieces = (next: (p: Placement) => Placement) => setSetup((s) => ({ ...s, pieces: next(s.pieces) }))
  const issue = setupIssue(setup)
  const room = castlingRoom(pieces)
  const canCastle = [...room].some((c) => setup.castling.includes(c)) || /[a-h]/i.test(setup.castling)

  useEffect(() => {
    if (!el.current) return
    const cg = Chessground(el.current, {
      autoCastle: false,
      animation: { enabled: false },
      highlight: { lastMove: false, check: false },
      movable: { free: true, color: 'both', showDests: false },
      premovable: { enabled: false },
      draggable: { deleteOnDropOff: true },
      drawable: { enabled: false },
      events: { change: () => setSetup((s) => ({ ...s, pieces: keepOneKing(s.pieces, parsePlacement(cg.getFen())) })) },
    })
    api.current = cg
    return () => cg.destroy()
  }, [])

  const board = boardFen(pieces)
  // Sin dependencias: si al soltar se quita un rey repetido, el tablero tiene que volver a lo que dice el estado.
  useEffect(() => {
    if (!api.current) return
    api.current.set({ orientation: side, ...(api.current.getFen() !== board && { fen: board }) })
  })

  /**
   * Arrastrar desde la paleta. Hasta que el dedo no se mueve no se le pasa nada a chessground: al soltar anula el «click», y con
   * el dedo un toque nunca llegaba a elegir la pieza.
   */
  const press = useRef<{ x: number; y: number; dragged: boolean } | null>(null)
  const grab = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      press.current = e.button === 0 ? { x: e.clientX, y: e.clientY, dragged: false } : null
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      const at = press.current
      if (!at || at.dragged || !e.buttons || Math.hypot(e.clientX - at.x, e.clientY - at.y) < DRAG_PX) return
      at.dragged = true
      const p = e.currentTarget.dataset.piece!
      const role = ROLES[LETTERS.indexOf(p.toLowerCase() as (typeof LETTERS)[number])]
      api.current?.dragNewPiece({ role, color: isWhite(p) ? 'white' : 'black' }, e.nativeEvent as unknown as MouchEvent, true)
    },
  }
  const load = (next: string) => setSetup(setupFromFen(next))
  const squares = side === 'white' ? SQUARES : [...SQUARES].reverse()
  const toolClass = (on: boolean) => `grid aspect-square min-h-11 w-full place-items-center rounded-[10px] border-2 ${on ? 'border-brand bg-brand-soft text-gray-50' : 'border-gray-700 bg-gray-800 text-gray-300'}`
  // Sobre el color del tablero, para que se vean las blancas y las negras en todos los temas.
  const pieceClass = (on: boolean) => `grid aspect-square min-h-11 w-full touch-none place-items-center rounded-[10px] border-2 bg-[var(--board-light)] ${on ? 'border-brand ring-2 ring-brand' : 'border-gray-700'}`

  const row = (white: boolean) =>
    LETTERS.map((l) => {
      const p = white ? l.toUpperCase() : l
      return (
        <button key={p} type="button" className={pieceClass(tool === p)} aria-pressed={tool === p} aria-label={label(p)} data-piece={p} {...grab} onClick={() => !press.current?.dragged && setTool(tool === p ? 'move' : p)}>
          <PieceImg piece={imgCode(p)} size={36} />
        </button>
      )
    })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <div className="md:w-[clamp(300px,calc(100dvh-245px),min(560px,55vw))]">
        <div className="relative aspect-square w-full">
          <div className="absolute inset-0">
            <div ref={el} className="cg-wrap h-full w-full" />
          </div>
          {tool !== 'move' && (
            <div className="absolute inset-0 z-10 grid grid-cols-8 grid-rows-8" role="group" aria-label={t('Casillas')}>
              {squares.map((s: Square) => (
                <button key={s} type="button" className="hover:bg-white/20 focus-visible:bg-white/30" aria-label={pieces[s] ? `${s}: ${label(pieces[s])}` : s} onClick={() => setPieces((p) => putPiece(p, s, tool === 'erase' ? null : tool))} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="grid grid-cols-7 gap-1 md:max-w-md" role="group" aria-label={t('Piezas')}>
          {row(true)}
          <button type="button" className={toolClass(tool === 'move')} aria-pressed={tool === 'move'} aria-label={t('Mover piezas')} title={t('Mover piezas')} onClick={() => setTool('move')}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v18M3 12h18M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5" />
            </svg>
          </button>
          {row(false)}
          <button type="button" className={toolClass(tool === 'erase')} aria-pressed={tool === 'erase'} aria-label={t('Borrar piezas')} title={t('Borrar piezas')} onClick={() => setTool('erase')}>
            <Icon name="trash" size={24} />
          </button>
        </div>
        <p className="text-sm text-gray-400">
          {tool === 'move' ? t('Toca una pieza y luego el tablero, o arrástrala.') : tool === 'erase' ? t('Toca las piezas que quieras quitar.') : t('Toca las casillas donde la quieras.')}
        </p>

        <div className="grid grid-cols-2 gap-2 md:max-w-md" role="radiogroup" aria-label={t('Quién mueve')}>
          {(['w', 'b'] as const).map((c) => (
            <button key={c} type="button" role="radio" aria-checked={setup.turn === c} className={`flex min-h-12 items-center justify-center gap-2 rounded-[12px] border-2 bg-gray-800 px-1 text-[13px] font-bold ${setup.turn === c ? 'border-brand' : 'border-gray-700'}`} onClick={() => setSetup((s) => ({ ...s, turn: c }))}>
              <span className="grid place-items-center rounded-lg bg-[var(--board-light)] p-0.5"><PieceImg piece={`${c}K`} size={24} /></span>
              {c === 'w' ? t('Mueven blancas') : t('Mueven negras')}
            </button>
          ))}
        </div>
        {issue && <p className="text-sm font-semibold text-coral" role="status">{ISSUE[issue]}</p>}
        <GameButton icon="target" className="w-full md:max-w-md" disabled={!!issue} onClick={() => onDone(setupFen(setup))}>{t('Ver la mejor jugada')}</GameButton>
        {room && (
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="h-5 w-5" checked={canCastle} onChange={(e) => setSetup((s) => ({ ...s, castling: e.target.checked ? 'KQkq' : '' }))} />
            {t('Todavía se puede enrocar')}
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => load('4k3/8/8/8/8/8/8/4K3 w - - 0 1')}>{t('Vaciar')}</button>
          <button type="button" className="btn" onClick={() => load(new Chess().fen())}>{t('Posición inicial')}</button>
          <button type="button" className="btn" aria-label={t('Girar el tablero')} onClick={() => setSide(side === 'white' ? 'black' : 'white')}><Icon name="refresh" size={20} /></button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>{t('Cancelar')}</button>
        </div>
      </div>
    </div>
  )
}
