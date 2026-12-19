import { SQUARES } from '../../lib/vision'

const NAMES: Record<string, string> = { p: 'pawn', N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' }
/** Clase de pieza de chessground para `wN`, `bp`… */
const pieceClass = (pc: string) => `${NAMES[pc[1]]} ${pc[0] === 'w' ? 'white' : 'black'}`

export type Mark = 'ok' | 'bad' | 'target' | 'from' | 'path' | 'hint'

const MARK: Record<Mark, string> = {
  ok: 'bg-[#c6f432]/70',
  bad: 'bg-[#ff4d94]/70 shake',
  target: 'ring-4 ring-inset ring-[#c6f432]',
  from: 'bg-[#c6f432]/55',
  path: 'bg-[#c6f432]/35',
  hint: 'ring-4 ring-inset ring-[#ff4d94]',
}

/** Pieza suelta (botones de respuesta, enunciados). */
export function PieceImg({ piece, size = 40 }: { piece: string; size?: number }) {
  return (
    <span className="cg-wrap piece-icon inline-block shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <cg-board dangerouslySetInnerHTML={{ __html: `<piece class="${pieceClass(piece)}"></piece>` }} />
    </span>
  )
}

/**
 * Tablero de casillas tocables (sin chessground): para los minijuegos de visión y los modos a ciegas.
 * `pieces`: casilla → pieza (`wN`); `faded`: casillas cuya pieza se pinta translúcida (tablero fantasma).
 */
type Pieces = Map<string, string>
type SquareSet = Set<string>
type Marks = Partial<Record<string, Mark>>
type Labels = Partial<Record<string, string>>

export interface GridBoardProps {
  pieces?: Pieces
  faded?: SquareSet
  /** Piezas fantasma (semitransparentes, con borde discontinuo). */
  ghosts?: Pieces
  marks?: Marks
  /** Texto pequeño dentro de una casilla (p. ej. el número de salto). */
  labels?: Labels
  orientation?: 'white' | 'black'
  coords?: boolean
  onTap?: (sq: string) => void
  /** Nombre accesible del tablero. */
  label: string
}

export default function GridBoard({
  pieces,
  faded,
  ghosts,
  marks,
  labels,
  orientation = 'white',
  coords = false,
  onTap,
  label,
}: GridBoardProps) {
  const pos = (sq: string) => {
    const f = sq.charCodeAt(0) - 97
    const r = Number(sq[1]) - 1
    return orientation === 'white' ? { x: f, y: 7 - r } : { x: 7 - f, y: r }
  }
  const html = [
    ...[...(pieces ?? [])].map(([sq, pc]) => {
      const { x, y } = pos(sq)
      return `<piece class="${pieceClass(pc)}" style="transform:translate(${x * 100}%,${y * 100}%)${faded?.has(sq) ? ';opacity:.28' : ''}"></piece>`
    }),
    ...[...(ghosts ?? [])].map(([sq, pc]) => {
      const { x, y } = pos(sq)
      return `<piece class="${pieceClass(pc)}" style="transform:translate(${x * 100}%,${y * 100}%);opacity:.5"></piece>`
    }),
  ].join('')
  return (
    <div className="cg-wrap mini-board relative aspect-square w-full touch-manipulation select-none" role="group" aria-label={label}>
      <cg-board dangerouslySetInnerHTML={{ __html: html }} />
      <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
        {SQUARES.map((sq) => {
          const { x, y } = pos(sq)
          const m = marks?.[sq]
          const ghost = ghosts?.has(sq)
          const edgeFile = y === 7
          const edgeRank = x === 0
          return (
            <button
              key={sq}
              type="button"
              tabIndex={onTap ? 0 : -1}
              disabled={!onTap}
              aria-label={coords ? sq : undefined}
              className={`relative outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white ${m ? MARK[m] : ''} ${ghost ? 'outline-2 -outline-offset-4 outline-dashed outline-[#c6f432]' : ''}`}
              style={{ gridColumn: x + 1, gridRow: y + 1 }}
              onClick={() => onTap?.(sq)}
            >
              {labels?.[sq] && (
                <span className="figure absolute inset-0 grid place-items-center text-[clamp(12px,5cqw,26px)] text-[#14121f] drop-shadow-[0_1px_0_rgb(255_255_255/0.6)]">
                  {labels[sq]}
                </span>
              )}
              {coords && edgeFile && <span className="absolute bottom-0 right-0.5 text-[clamp(8px,2.3cqw,12px)] font-extrabold leading-none text-[#14121f]/60">{sq[0]}</span>}
              {coords && edgeRank && <span className="absolute left-0.5 top-0 text-[clamp(8px,2.3cqw,12px)] font-extrabold leading-none text-[#14121f]/60">{sq[1]}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
