import { Chess as Base, SQUARES, type Color, type Move, type Piece, type PieceSymbol, type Square } from 'chess.js'
import { is960Fen } from './uci.ts'

/**
 * chess.js con ajedrez 960. Toda la app importa `Chess` de aquí.
 *
 * Una posición de 960 se reconoce por su FEN: los enroques van con la columna de la torre («HAha», FEN de Shredder) en vez
 * de «KQkq». Así el modo viaja con la posición (tablero, motor, variantes…) y un FEN normal funciona como siempre. En esas
 * posiciones la jugada de enroque va del rey a SU TORRE (b1a1), como la escribe Stockfish con `UCI_Chess960`: con otra
 * casilla se confundiría con una jugada normal del rey.
 */

export { SQUARES }
export type { Color, Move, Piece, PieceSymbol, Square }

type Side = 'w' | 'b'
const KSIDE = 32
const QSIDE = 64
const HOME = { w: 7, b: 0 } as const

interface InternalMove {
  color: Side
  from: number
  to: number
  piece: PieceSymbol
  captured?: PieceSymbol
  promotion?: PieceSymbol
  flags: number
}

/** Lo que usamos por dentro de chess.js (versión fijada en package.json; `chessjs.test.ts` lo vigila). */
interface Internals {
  _board: (Piece | undefined)[]
  _turn: Side
  _kings: Record<Side, number>
  _castling: Record<Side, number>
  _epSquare: number
  _halfMoves: number
  _moveNumber: number
  _hash: bigint
  _history: { move: InternalMove; kings: Record<Side, number>; turn: Side; castling: Record<Side, number>; epSquare: number; halfMoves: number; moveNumber: number; hash?: bigint }[]
  _header: Record<string, string | null>
  /** Casillas de las torres de enroque ([lado de rey, lado de dama]; -1 si no hay). Sin ellas, ajedrez normal. */
  _rooks960?: Record<Side, [number, number]>
  _castlingKey(): bigint
  _computeHash(): bigint
  _attacked(color: Side, square: number): boolean
  _isKingAttacked(color: Side): boolean
  _push(move: InternalMove): void
  _makeMove(move: InternalMove): void
  _undoMove(): InternalMove | null
  _moves(o?: { legal?: boolean; piece?: PieceSymbol; square?: Square }): InternalMove[]
  _updateCastlingRights(): void
}

const base = Base.prototype as unknown as Internals
const square88 = (row: number, file: number) => row * 16 + file
const at = (sq: string) => square88(8 - Number(sq[1]), sq.charCodeAt(0) - 97)
const letter = (sq: number) => String.fromCharCode(65 + (sq & 7))

export class Chess extends Base {
  override load(fen: string, options: { skipValidation?: boolean; preserveHeaders?: boolean } = {}): void {
    const self = this as unknown as Internals
    self._rooks960 = undefined
    if (!is960Fen(fen)) return super.load(fen, options)
    const f = fen.split(/\s+/)
    const rooks = readRights(f[0], f[2])
    super.load([f[0], f[1], rightsText(rooks, () => '') || '-', ...f.slice(3)].join(' '), options)
    self._rooks960 = rooks
    self._header.FEN = this.fen()
  }

  override fen(options?: { forceEnpassantSquare?: boolean }): string {
    const fen = super.fen(options)
    const { _rooks960: rooks, _castling: rights } = this as unknown as Internals
    if (!rooks || !(rights.w | rights.b)) return fen
    const has = (c: Side): [number, number] => [rights[c] & KSIDE ? rooks[c][0] : -1, rights[c] & QSIDE ? rooks[c][1] : -1]
    const f = fen.split(' ')
    f[2] = rightsText({ w: has('w'), b: has('b') }, letter)
    return f.join(' ')
  }

  override loadPgn(pgn: string, options?: { strict?: boolean; newlineChar?: string }): void {
    super.loadPgn(
      pgn.replace(/^(\s*\[FEN\s+")([^"]+)("\s*\])/im, (all, a: string, fen: string, b: string) => {
        const ok = startPosition(fen)
        return ok ? a + ok + b : all
      }),
      options,
    )
  }

  /** Acepta el enroque escrito de las dos maneras: hasta la torre (e1h1) o hasta donde llega el rey (e1g1). */
  override move(move: Parameters<Base['move']>[0], options?: { strict?: boolean }): Move {
    if (move && typeof move === 'object') {
      const to = castleTo(this as unknown as Internals, move.from, move.to)
      if (to) move = { from: move.from, to }
    }
    return super.move(move, options)
  }
}

/** Casilla con la que esta posición escribe el enroque de `from` a `to`, si lo es y se escribió de la otra manera. */
function castleTo(c: Internals, from: string, to: string): string | undefined {
  const us = c._turn
  const [f, d] = [at(from), at(to)]
  if (c._kings[us] !== f || f >> 4 !== d >> 4 || f >> 4 !== HOME[us]) return undefined
  const target = c._board[d]
  const ontoRook = target?.color === us && target.type === 'r'
  if (!c._rooks960) return ontoRook && (f & 7) === 4 && [0, 7].includes(d & 7) ? (d > f ? 'g' : 'c') + to[1] : undefined
  if (ontoRook || Math.abs(d - f) < 2) return undefined
  const side = d > f ? 0 : 1
  if ((d & 7) !== (side ? 2 : 6) || !(c._castling[us] & (side ? QSIDE : KSIDE))) return undefined
  return letter(c._rooks960[us][side]).toLowerCase() + to[1]
}

/** Casillas de rey y torre tras enrocar. */
const castled = (us: Side, side: 0 | 1) => (side ? { king: square88(HOME[us], 2), rook: square88(HOME[us], 3) } : { king: square88(HOME[us], 6), rook: square88(HOME[us], 5) })

function canCastle(c: Internals, us: Side, side: 0 | 1): boolean {
  if (!c._rooks960 || !(c._castling[us] & (side ? QSIDE : KSIDE))) return false
  const king = c._kings[us]
  const rook = c._rooks960[us][side]
  const end = castled(us, side)
  const them = us === 'w' ? 'b' : 'w'
  // Todo lo que recorren rey y torre, vacío (salvo ellos).
  const squares = [king, rook, end.king, end.rook]
  for (let s = Math.min(...squares); s <= Math.max(...squares); s++) {
    const between = (a: number, b: number) => s >= Math.min(a, b) && s <= Math.max(a, b)
    if (s !== king && s !== rook && c._board[s] && (between(king, end.king) || between(rook, end.rook))) return false
    if (between(king, end.king) && c._attacked(them, s)) return false
  }
  return true
}

const isCastle960 = (c: Internals, m: InternalMove | undefined) => !!c._rooks960 && !!m && (m.flags & (KSIDE | QSIDE)) !== 0

const overrides: Pick<Internals, '_moves' | '_makeMove' | '_undoMove' | '_updateCastlingRights'> & ThisType<Internals> = {
  _moves(o = {}) {
    if (!this._rooks960) return base._moves.call(this, o)
    const us = this._turn
    const rights = this._castling[us]
    // Las jugadas normales, sin que chess.js pruebe sus enroques.
    this._castling = { ...this._castling, [us]: 0 }
    const moves = base._moves.call(this, o)
    this._castling = { ...this._castling, [us]: rights }
    const king = this._kings[us]
    if (!rights || king < 0 || (o.piece && o.piece.toLowerCase() !== 'k') || (o.square && at(o.square.toLowerCase()) !== king)) return moves
    for (const side of [0, 1] as const) {
      if (!canCastle(this, us, side)) continue
      const m: InternalMove = { color: us, from: king, to: this._rooks960[us][side], piece: 'k', flags: side ? QSIDE : KSIDE }
      // La torre podía estar tapando un jaque.
      this._makeMove(m)
      if (!this._isKingAttacked(us)) moves.push(m)
      this._undoMove()
    }
    return moves
  },

  _makeMove(m) {
    const rooks = this._rooks960
    if (!rooks) return base._makeMove.call(this, m)
    const us = m.color
    const them = us === 'w' ? 'b' : 'w'
    if (!isCastle960(this, m)) {
      const rights = { ...this._castling }
      const left = (c: Side, sq: number) => (rights[c] &= ~(sq === rooks[c][0] ? KSIDE : sq === rooks[c][1] ? QSIDE : 0))
      left(us, m.from)
      left(them, m.to)
      if (m.piece === 'k') rights[us] = 0
      base._makeMove.call(this, m)
      // chess.js solo mira las esquinas: se ponen los enroques que quedan de verdad.
      this._hash ^= this._castlingKey()
      this._castling = rights
      this._hash ^= this._castlingKey()
      return
    }
    const hash = this._hash
    this._push(m)
    this._history[this._history.length - 1].hash = hash
    const end = castled(us, m.flags & QSIDE ? 1 : 0)
    delete this._board[m.from]
    delete this._board[m.to]
    this._board[end.king] = { type: 'k', color: us }
    this._board[end.rook] = { type: 'r', color: us }
    this._kings[us] = end.king
    this._castling[us] = 0
    this._epSquare = -1
    this._halfMoves++
    if (us === 'b') this._moveNumber++
    this._turn = them
    this._hash = this._computeHash()
  },

  _undoMove() {
    const old = this._history.at(-1)
    if (!isCastle960(this, old?.move)) return base._undoMove.call(this)
    this._history.pop()
    const { move, hash } = old!
    const end = castled(move.color, move.flags & QSIDE ? 1 : 0)
    delete this._board[end.king]
    delete this._board[end.rook]
    this._board[move.from] = { type: 'k', color: move.color }
    this._board[move.to] = { type: 'r', color: move.color }
    this._kings = old!.kings
    this._turn = old!.turn
    this._castling = old!.castling
    this._epSquare = old!.epSquare
    this._halfMoves = old!.halfMoves
    this._moveNumber = old!.moveNumber
    this._hash = hash!
    return move
  },

  _updateCastlingRights() {
    const rooks = this._rooks960
    if (!rooks) return base._updateCastlingRights.call(this)
    this._hash ^= this._castlingKey()
    for (const c of ['w', 'b'] as const)
      for (const side of [0, 1] as const) {
        const r = this._board[rooks[c][side]]
        if (this._kings[c] >> 4 !== HOME[c] || r?.type !== 'r' || r.color !== c) this._castling[c] &= ~(side ? QSIDE : KSIDE)
      }
    this._hash ^= this._castlingKey()
  },
}
Object.assign(Chess.prototype, overrides)

type Rooks = Record<Side, [number, number]>

function rightsText(rooks: Rooks, name: (sq: number) => string): string {
  const one = (c: Side) => rooks[c].map((sq, i) => (sq < 0 ? '' : name(sq) || 'KQ'[i])).join('')
  return one('w') + one('b').toLowerCase()
}

/**
 * Torres con las que se puede enrocar según el texto del FEN: «KQkq» (la más alejada del rey por ese lado) o la columna.
 * Lo que no encaja con las piezas (una torre que no está, en las partidas con ventaja) se quita.
 */
function readRights(board: string, castling: string): Rooks {
  const out: Rooks = { w: [-1, -1], b: [-1, -1] }
  const rows = board.split('/')
  for (const ch of castling) {
    if (!/[a-hkq]/i.test(ch)) continue
    const c: Side = ch < 'a' ? 'w' : 'b'
    const row = (rows[HOME[c]] ?? '').replace(/\d/g, (n) => '.'.repeat(Number(n)))
    const [k, r] = c === 'w' ? ['K', 'R'] : ['k', 'r']
    const king = row.indexOf(k)
    if (king < 0) continue
    const u = ch.toUpperCase()
    const file = u === 'K' ? row.lastIndexOf(r) : u === 'Q' ? row.indexOf(r) : row[u.charCodeAt(0) - 65] === r ? u.charCodeAt(0) - 65 : -1
    if (file < 0 || (u === 'K' && file < king) || (u === 'Q' && file > king)) continue
    out[c][file > king ? 0 : 1] = square88(HOME[c], file)
  }
  return out
}

/**
 * Pone en regla el FEN de una posición de partida (Chess.com y Lichess los escriben distinto): enroques posibles con las
 * piezas que hay, «KQkq» si rey y torres están donde siempre y la columna de la torre si no. `null` si no vale.
 */
export function startPosition(fen: string): string | null {
  const [board, turn = 'w', castling = '-', ep = '-', half = '0', full = '1'] = fen.trim().split(/\s+/)
  const rooks = readRights(board, castling)
  const king = (c: Side) => (board.split('/')[HOME[c]] ?? '').replace(/\d/g, (n) => '.'.repeat(Number(n))).toLowerCase()[4] === 'k'
  const usual = (['w', 'b'] as const).every((c) => rooks[c].every((sq, i) => sq < 0 || (king(c) && (sq & 7) === (i ? 0 : 7))))
  const text = [board, turn, rightsText(rooks, usual ? () => '' : letter) || '-', ep, /^\d+$/.test(half) ? half : '0', /^[1-9]\d*$/.test(full) ? full : '1'].join(' ')
  try {
    return new Chess(text).fen()
  } catch {
    return null
  }
}
