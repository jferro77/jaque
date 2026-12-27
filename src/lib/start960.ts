import { Chess, startPosition } from './chessjs.ts'
import { gameStatus, type Color } from './chess.ts'

/** Posiciones iniciales de 960 y «Salidas de 960»: las 10 primeras jugadas, miradas con tres preguntas. */

/** La número 518 es la de siempre. */
const USUAL = 518

/** Primera fila de la posición `n` (0–959), con la numeración de Scharnagl. */
function backRank(n: number): string {
  const row: string[] = Array(8).fill('')
  const free = () => row.flatMap((p, i) => (p ? [] : [i]))
  row[(n % 4) * 2 + 1] = 'B'
  n = Math.floor(n / 4)
  row[(n % 4) * 2] = 'B'
  n = Math.floor(n / 4)
  row[free()[n % 6]] = 'Q'
  n = Math.floor(n / 6)
  const [a, b] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]][n]
  const f = free()
  row[f[a]] = 'N'
  row[f[b]] = 'N'
  free().forEach((i, k) => (row[i] = 'RKR'[k]))
  return row.join('')
}

const fenOf = (row: string) => startPosition(`${row.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${row} w KQkq - 0 1`)!

export const fen960 = (n: number): string => fenOf(backRank(n))

/** Posición inicial con esa primera fila («RNBQKBNR»); null si no es de 960: alfiles en colores distintos y rey entre torres. */
export function fenOfRow(row: string): string | null {
  if ([...row].sort().join('') !== 'BBKNNQRR') return null
  const king = row.indexOf('K')
  if (row.indexOf('B') % 2 === row.lastIndexOf('B') % 2 || row.indexOf('R') > king || row.lastIndexOf('R') < king) return null
  return fenOf(row)
}

/** Una al azar, nunca la de siempre. */
export function random960(rnd: () => number = Math.random): { n: number; fen: string } {
  const k = Math.floor(rnd() * 959)
  const n = k >= USUAL ? k + 1 : k
  return { n, fen: fen960(n) }
}

/** Jugadas tuyas que dura una salida. */
export const START_MOVES = 10
/** Ventaja del rival (centipeones) con la que ya no has salido bien. */
const WORSE = 100

export interface StartCheck {
  king: boolean
  pieces: boolean
  even: boolean
}
export const startStars = (c: StartCheck) => Number(c.king) + Number(c.pieces) + Number(c.even)

/**
 * Cómo has salido tras tus 10 jugadas (o si la partida acaba antes); null mientras sigue. `evals`: la del rival, desde su
 * lado, por índice de posición.
 */
export function checkStart(g: { fens: string[]; sans: string[]; evals: Record<number, number> }, color: Color): StartCheck | null {
  const me = color === 'white' ? 'w' : 'b'
  const status = gameStatus(g.fens.at(-1)!, g.fens)
  /** Posición tras tu última jugada de la salida. */
  const at = START_MOVES * 2 - (me === 'w' ? 1 : 0)
  if (!status.over && (g.sans.length < at || g.evals[at] === undefined)) return null
  const end = Math.min(at, g.fens.length - 1)
  const board = new Chess(g.fens[end]).board().flat()
  const mine = board.flatMap((p) => (p?.color === me ? [p] : []))
  const home = me === 'w' ? '1' : '8'
  const waiting = mine.filter((p) => (p.type === 'n' || p.type === 'b') && p.square[1] === home).length
  const castled = g.sans.slice(0, end).some((s, i) => (i % 2 === 0) === (me === 'w') && s.startsWith('O-O'))
  return {
    king: !lost(status, color) && (castled || sheltered(mine, home)),
    pieces: waiting <= 1,
    even: status.over ? !lost(status, color) : g.evals[at] <= WORSE,
  }
}

const lost = (s: ReturnType<typeof gameStatus>, color: Color) => s.over && s.reason === 'checkmate' && s.winner !== color

/** En 960 el rey puede empezar ya en su rincón: vale si sigue ahí con dos peones delante. */
function sheltered(mine: { type: string; square: string }[], home: string): boolean {
  const king = mine.find((p) => p.type === 'k')!.square
  if (king[1] !== home || !'abcgh'.includes(king[0])) return false
  const near = (sq: string) => Math.abs(sq.charCodeAt(0) - king.charCodeAt(0)) <= 1 && Math.abs(Number(sq[1]) - Number(home)) <= 2
  return mine.filter((p) => p.type === 'p' && near(p.square)).length >= 2
}
