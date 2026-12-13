import { useEffect, useRef, useState } from 'react'
import { Chess, type Square } from 'chess.js'
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { DrawShape } from 'chessground/draw'
import type { Key } from 'chessground/types'
import { isPromotion, legalDests, turnColor, type Color } from '../../lib/chess'
import { moveSound } from '../../ui/sound'

export interface BoardProps {
  fen: string
  orientation?: Color
  /** Bando que puede mover el usuario; 'none' = solo mirar. */
  movable?: Color | 'both' | 'none'
  lastMove?: string
  /** Flechas "e2e4" y casillas "e4" a resaltar (círculo). */
  arrows?: string[]
  highlights?: string[]
  /** Flechas en rojo (p. ej. jugada correcta tras un error). */
  redArrows?: string[]
  onMove?: (uci: string) => void
  /** Insignia en la esquina superior derecha de una casilla (p. ej. la clasificación de la última jugada). */
  badge?: { square: string; node: React.ReactNode }
}

const PROMO = [
  { p: 'q', w: '♕', b: '♛' },
  { p: 'r', w: '♖', b: '♜' },
  { p: 'b', w: '♗', b: '♝' },
  { p: 'n', w: '♘', b: '♞' },
]

/** Tablero interactivo (chessground) que solo permite jugadas legales (chess.js). */
export default function Board(props: BoardProps) {
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const onMoveRef = useRef(props.onMove)
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null)

  useEffect(() => {
    onMoveRef.current = props.onMove
  })

  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      animation: { duration: 200 },
      highlight: { lastMove: true, check: true },
      premovable: { enabled: false },
      drawable: { enabled: true },
    })
    return () => api.current?.destroy()
  }, [])

  const { fen, orientation = 'white', movable = 'none', lastMove, arrows, highlights, redArrows } = props
  // Se re-sincroniza en cada render: si el padre rechaza una jugada, la pieza vuelve atrás.
  useEffect(() => {
    const chess = new Chess(fen)
    const color = turnColor(chess)
    const canMove = movable === 'both' || movable === color
    const shapes: DrawShape[] = [
      ...(arrows ?? []).map((a) => ({ orig: a.slice(0, 2) as Key, dest: a.slice(2, 4) as Key, brush: 'green' })),
      ...(redArrows ?? []).map((a) => ({ orig: a.slice(0, 2) as Key, dest: a.slice(2, 4) as Key, brush: 'red' })),
      ...(highlights ?? []).map((s) => ({ orig: s as Key, brush: 'yellow' })),
    ]
    api.current?.set({
      fen,
      orientation,
      turnColor: color,
      check: chess.inCheck(),
      lastMove: lastMove ? [lastMove.slice(0, 2) as Key, lastMove.slice(2, 4) as Key] : undefined,
      movable: {
        free: false,
        color: canMove ? color : undefined,
        dests: canMove ? (legalDests(chess) as Map<Key, Key[]>) : new Map(),
        showDests: true,
        events: {
          after: (from, to) => {
            if (isPromotion(chess, from as Square, to as Square)) setPromo({ from: from as Square, to: to as Square })
            else onMoveRef.current?.(from + to)
          },
        },
      },
      drawable: { autoShapes: shapes },
    })
  })

  // Suena cada jugada nueva (no al abrir la posición).
  const previous = useRef(fen)
  useEffect(() => {
    const before = previous.current
    previous.current = fen
    const pieces = (f: string) => f.split(' ')[0].replace(/[^a-z]/gi, '').length
    if (before !== fen && lastMove) moveSound(pieces(fen) < pieces(before))
  }, [fen, lastMove])

  const color = fen.split(' ')[1] === 'w' ? 'w' : 'b'
  return (
    <div className="relative w-full aspect-square">
      <div ref={el} className="cg-wrap w-full h-full" />
      {props.badge && <SquareBadge square={props.badge.square} orientation={orientation}>{props.badge.node}</SquareBadge>}
      {promo && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60">
          <div className="flex gap-2 rounded-lg bg-gray-800 p-3">
            {PROMO.map((x) => (
              <button
                key={x.p}
                className="h-14 w-14 rounded-lg bg-gray-200 text-4xl text-gray-900 hover:bg-white"
                onClick={() => {
                  setPromo(null)
                  onMoveRef.current?.(promo.from + promo.to + x.p)
                }}
              >
                {x[color]}
              </button>
            ))}
            <button className="px-2 text-gray-300" onClick={() => setPromo(null)} aria-label="Cancelar">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Coloca su contenido sobre la esquina superior derecha de la casilla, sin salirse del tablero. */
function SquareBadge({ square, orientation, children }: { square: string; orientation: Color; children: React.ReactNode }) {
  const f = square.charCodeAt(0) - 97
  const r = Number(square[1]) - 1
  const col = orientation === 'white' ? f : 7 - f
  const row = orientation === 'white' ? 7 - r : r
  const SIZE = 5.6 // % del tablero
  const left = Math.min((col + 1) * 12.5 - SIZE * 0.62, 100 - SIZE)
  const top = Math.max(row * 12.5 - SIZE * 0.38, 0)
  return (
    <span
      key={square}
      className="pointer-events-none absolute z-10 animate-pop"
      style={{ left: `${left}%`, top: `${top}%`, width: `${SIZE}%`, height: `${SIZE}%`, minWidth: 18, minHeight: 18 }}
    >
      {children}
    </span>
  )
}
