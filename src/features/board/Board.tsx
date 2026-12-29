import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Chess, type Square } from '../../lib/chessjs'
import { Chessground } from 'chessground'
import type { Api } from 'chessground/api'
import type { DrawShape } from 'chessground/draw'
import type { Key } from 'chessground/types'
import { describeBoard, isPromotion, landing, legalDests, moveToUci, parseMoveInput, playUci, sanOf, spokenMove, turnColor, type Color } from '../../lib/chess'
import { is960Fen } from '../../lib/uci'
import { isKnightHop, knightArrowSvg } from '../../lib/knightArrow'
import { moveSound } from '../../ui/sound'
import { getSpeakMoves, speak } from '../../ui/speech'
import Icon from '../../ui/Icon'
import { useHotkeys } from '../../ui/hotkeys'
import { t } from '../../i18n'
import RichIcon from '../../ui/RichIcon'

export interface BoardArrow {
  uci: string
  brush: string
  /** Contorno claro, para que se vea sobre cualquier tablero. */
  hilite?: boolean
  /** Dibujo SVG sobre la flecha (casilla de 100×100). */
  mark?: string
}

/** Pinceles de la revisión (`review/arrows.ts`): la de rayas se pinta en `index.css`. */
const REVIEW_BRUSHES = {
  best: { key: 'best', color: '#15781B', opacity: 1, lineWidth: 11 },
  threat: { key: 'threat', color: '#c62828', opacity: 1, lineWidth: 7 },
}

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
  /** Flechas en azul (p. ej. tu mejor respuesta en una variante). */
  blueArrows?: string[]
  /** Flechas con pincel propio de chessground (p. ej. A en azul y B en amarillo en «¿Cuál no pierde?»). */
  brushArrows?: BoardArrow[]
  onMove?: (uci: string) => void
  /** Insignia en la esquina superior derecha de una casilla (p. ej. la clasificación de la última jugada). */
  badge?: { square: string; node: React.ReactNode }
  /** Texto para lectores de pantalla (p. ej. «Correcto», «Incorrecto»); se anuncia cuando cambia. */
  announce?: string
  /** MEJ-009: la jugada hecha en el tablero espera a «Confirmar» (Enter) o «Cancelar» (Esc) antes de enviarse. */
  confirm?: boolean
  /** F8: algo a la izquierda del tablero y de su misma altura (la barra de ventaja, `ui/EvalBar`). */
  side?: React.ReactNode
}

/** Casilla que se ilumina: la de llegada, o la del rey si fue un enroque de 960 (la jugada lleva la de la torre, ya vacía). */
function restSquare(after: Chess, uci: string): string {
  const to = uci.slice(2, 4) as Square
  return after.get(to) ? to : landing(uci, to > uci.slice(0, 2) ? 'O-O' : 'O-O-O')
}

/** Posición tras una jugada UCI, o null si no es legal. */
function fenAfter(fen: string, uci: string): string | null {
  try {
    const c = new Chess(fen)
    c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
    return c.fen()
  } catch {
    return null
  }
}

const PROMO = [
  { p: 'q', icon: 'queen', label: 'Dama' },
  { p: 'r', icon: 'rook', label: 'Torre' },
  { p: 'b', icon: 'bishop', label: 'Alfil' },
  { p: 'n', icon: 'knight', label: 'Caballo' },
] as const

/** Tablero interactivo (chessground) que solo permite jugadas legales (chess.js). */
export default function Board(props: BoardProps) {
  const el = useRef<HTMLDivElement>(null)
  const api = useRef<Api | null>(null)
  const onMoveRef = useRef(props.onMove)
  const [promo, setPromo] = useState<{ from: Square; to: Square } | null>(null)
  /** Última jugada hecha por el usuario: no se le vuelve a anunciar. */
  const ownMove = useRef<string | null>(null)
  const [live, setLive] = useState('')
  const [lastSan, setLastSan] = useState<{ uci: string; san: string } | null>(null)
  const send = (uci: string) => {
    ownMove.current = uci
    onMoveRef.current?.(uci)
  }
  /** Jugada a la espera de confirmar, en la posición en que se hizo (si la posición cambia, se olvida). */
  const [pending, setPending] = useState<{ fen: string; uci: string } | null>(null)
  const confirmRef = useRef(props.confirm)
  const userMove = (uci: string) => {
    if (confirmRef.current) setPending({ fen: fenRef.current, uci })
    else send(uci)
  }

  const fenRef = useRef(props.fen)
  useEffect(() => {
    onMoveRef.current = props.onMove
    confirmRef.current = props.confirm
    fenRef.current = props.fen
  })

  useEffect(() => {
    if (!el.current) return
    api.current = Chessground(el.current, {
      animation: { duration: 200 },
      highlight: { lastMove: true, check: true },
      premovable: { enabled: false },
      drawable: { enabled: true },
    })
    Object.assign(api.current.state.drawable.brushes, REVIEW_BRUSHES)
    return () => api.current?.destroy()
  }, [])
  // Al quitar el tablero puede quedar un dibujo pendiente; ya fuera de la página mide 0 y las flechas saldrían «NaN».
  // En `useLayoutEffect` porque el de arriba se limpia más tarde, cuando ya se ha dibujado.
  useLayoutEffect(() => () => {
    if (api.current) api.current.state.drawable.autoShapes = []
  }, [])

  const { fen: propFen, orientation = 'white', movable: propMovable = 'none', lastMove: propLast, arrows, highlights, redArrows, blueArrows, brushArrows } = props
  const waiting = pending && pending.fen === propFen ? pending : null
  const after = waiting ? fenAfter(propFen, waiting.uci) : null
  // Con una jugada por confirmar, el tablero la enseña hecha y no deja mover más.
  const fen = after ?? propFen
  const movable = after ? 'none' : propMovable
  const lastMove = after ? waiting!.uci : propLast
  const decide = (ok: boolean) => {
    if (!waiting) return
    setPending(null)
    if (ok) send(waiting.uci)
  }
  useHotkeys({ enter: !!waiting && (() => decide(true)), escape: !!waiting && (() => decide(false)) })
  // Se re-sincroniza en cada render: si el padre rechaza una jugada, la pieza vuelve atrás.
  useEffect(() => {
    const chess = new Chess(fen)
    const color = turnColor(chess)
    const canMove = movable === 'both' || movable === color
    const brushes = api.current?.state.drawable.brushes
    const arrow = ({ uci, brush, hilite, mark }: BoardArrow): DrawShape => {
      const orig = uci.slice(0, 2) as Key
      const b = brushes?.[brush as keyof typeof brushes]
      // El caballo, en L.
      if (b && isKnightHop(uci)) return { orig, customSvg: { html: knightArrowSvg(uci, orientation, { color: b.color, lineWidth: b.lineWidth, hilite, dashed: brush === 'threat' }, mark) } }
      return { orig, dest: uci.slice(2, 4) as Key, brush, ...(hilite && { modifiers: { hilite: true } }), ...(mark && { customSvg: { html: mark, center: 'label' as const } }) }
    }
    const shapes: DrawShape[] = [
      ...(arrows ?? []).map((uci) => arrow({ uci, brush: 'green' })),
      ...(redArrows ?? []).map((uci) => arrow({ uci, brush: 'red' })),
      ...(blueArrows ?? []).map((uci) => arrow({ uci, brush: 'blue' })),
      ...(brushArrows ?? []).map(arrow),
      ...(highlights ?? []).map((s) => ({ orig: s as Key, brush: 'yellow' })),
    ]
    api.current?.set({
      fen,
      orientation,
      turnColor: color,
      check: chess.inCheck(),
      lastMove: lastMove ? [lastMove.slice(0, 2) as Key, restSquare(chess, lastMove) as Key] : undefined,
      movable: {
        free: false,
        color: canMove ? color : undefined,
        dests: canMove ? (legalDests(chess) as Map<Key, Key[]>) : new Map(),
        showDests: true,
        events: {
          after: (from, to) => {
            const castle = is960Fen(fen) && playUci(new Chess(fen), from + to)
            if (castle) userMove(moveToUci(castle))
            else if (isPromotion(chess, from as Square, to as Square)) setPromo({ from: from as Square, to: to as Square })
            else userMove(from + to)
          },
        },
      },
      drawable: { autoShapes: shapes },
    })
  })

  // Suena cada jugada nueva (no al abrir la posición) y se anuncia la del rival.
  const previous = useRef(propFen)
  useEffect(() => {
    const before = previous.current
    previous.current = propFen
    const pieces = (f: string) => f.split(' ')[0].replace(/[^a-z]/gi, '').length
    if (before === propFen || !propLast) return
    moveSound(pieces(propFen) < pieces(before))
    const san = sanOf(before, propLast)
    if (san) setLastSan({ uci: propLast, san })
    // NEW-012: con «Anunciar las jugadas» la voz dice cada jugada («caballo captura en e5»).
    if (san && getSpeakMoves()) speak(spokenMove(san))
    const mine = ownMove.current === propLast
    ownMove.current = null
    const chess = new Chess(propFen)
    const parts: string[] = []
    if (san && !mine) parts.push(`${chess.turn() === 'w' ? t('Negras') : t('Blancas')}: ${spokenMove(san)}.`)
    else if (chess.isCheckmate()) parts.push(t('Jaque mate.'))
    if (parts.length) setLive((l) => parts.join(' ') + (l.endsWith('\u00a0') ? '' : '\u00a0'))
  }, [propFen, propLast])


  const color = fen.split(' ')[1] === 'w' ? 'w' : 'b'
  const turn: Color = color === 'w' ? 'white' : 'black'
  const canMove = movable === 'both' || movable === turn
  const label = describeBoard(fen, lastSan && lastSan.uci === lastMove ? lastSan.san : undefined)
  return (
    <div className="w-full">
    <div className={props.side ? 'flex gap-1.5 sm:gap-2' : undefined}>
    {props.side}
    <div className={`relative aspect-square ${props.side ? 'min-w-0 flex-1' : 'w-full'}`}>
      <div role="img" aria-label={label} className="absolute inset-0">
        <div ref={el} className="cg-wrap w-full h-full" />
      </div>
      {props.badge && <SquareBadge square={props.badge.square} orientation={orientation}>{props.badge.node}</SquareBadge>}
      {promo && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60">
          <div className="flex gap-2 rounded-lg bg-gray-800 p-3">
            {PROMO.map((x) => (
              <button
                key={x.p}
                className="grid h-14 w-14 place-items-center rounded-lg bg-gray-200 text-gray-900 hover:bg-white"
                aria-label={t(x.label)}
                onClick={() => {
                  setPromo(null)
                  userMove(promo.from + promo.to + x.p)
                }}
              >
                <RichIcon name={x.icon} color={color === 'w' ? '#f4f2ea' : '#2a2638'} size={44} />
              </button>
            ))}
            <button className="px-2 text-gray-300" onClick={() => setPromo(null)} aria-label={t('Cancelar')}>
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
    </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {props.announce ? `${props.announce} ${live}` : live}
      </p>
      {waiting ? (
        <div className="mt-2 grid grid-cols-2 gap-2 animate-pop" role="group" aria-label={t('¿Confirmas la jugada?')}>
          <button className="btn min-h-12 rounded-full text-base" onClick={() => decide(false)}>
            <Icon name="close" size={20} /> {t('Cancelar')}
          </button>
          <button className="btn btn-primary min-h-12 rounded-full text-base" onClick={() => decide(true)}>
            <Icon name="check" size={20} /> {t('Confirmar')}
          </button>
        </div>
      ) : (
        movable !== 'none' && props.onMove && <MoveInput fen={fen} myTurn={canMove} onMove={send} />
      )}
    </div>
  )
}

/** En pantallas táctiles el campo va plegado detrás del botón «Teclado»; en escritorio se ve siempre. */
const touch = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches

/**
 * B-05: última vez que se jugó escribiendo. Al pasar de puzzle el tablero se monta de nuevo y el campo perdía el
 * foco; si se estaba usando hace poco y el foco no está en otro sitio, el campo nuevo lo recupera.
 */
let typedAt = 0
const KEEP_TYPING_MS = 60_000

/** Campo «Escribe tu jugada»: SAN en español o inglés, o UCI. */
function MoveInput({ fen, myTurn, onMove }: { fen: string; myTurn: boolean; onMove: (uci: string) => void }) {
  const [open, setOpen] = useState(() => !touch() || sessionStorage.getItem('jaque:move-input') === '1')
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = input.current
    const idle = !document.activeElement || document.activeElement === document.body
    if (el && idle && Date.now() - typedAt < KEEP_TYPING_MS) el.focus()
  }, [open])
  if (!open)
    return (
      <div className="mt-2 flex justify-end">
        <button
          type="button"
          className="btn btn-ghost min-h-9 px-3 text-sm"
          onClick={() => {
            sessionStorage.setItem('jaque:move-input', '1')
            setOpen(true)
            requestAnimationFrame(() => input.current?.focus())
          }}
        >
          <Icon name="keyboard" size={16} /> {t('Teclado')}
        </button>
      </div>
    )
  return (
    <form
      className="mt-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!text.trim()) return
        if (!myTurn) {
          setError(t('Espera: ahora mueve el rival.'))
          return
        }
        const uci = parseMoveInput(fen, text)
        if (!uci) {
          setError(t('«{move}» no es una jugada legal aquí. Ejemplos: Cf3, e4, O-O, e2e4.', { move: text.trim() }))
          return
        }
        setError('')
        setText('')
        typedAt = Date.now()
        onMove(uci)
      }}
    >
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="move-input">
          {t('Escribe tu jugada')}
        </label>
        <input
          ref={input}
          id="move-input"
          className="input min-w-0 flex-1"
          placeholder={t('Tu jugada: Cf3, e4, O-O…')}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={text}
          aria-invalid={!!error}
          aria-describedby={error ? 'move-input-error' : undefined}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
        />
        <button type="submit" className="btn">
          {t('Jugar')}
        </button>
      </div>
      {error && (
        <p id="move-input-error" role="alert" className="mt-1 text-sm font-medium text-coral">
          {error}
        </p>
      )}
    </form>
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
