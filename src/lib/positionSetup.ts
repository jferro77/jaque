import { Chess, SQUARES, startPosition, type Square } from './chessjs.ts'

/** Posición que se monta a mano: letra FEN de la pieza de cada casilla ocupada. */
export type Placement = Partial<Record<Square, string>>

export interface Setup {
  pieces: Placement
  turn: 'w' | 'b'
  /** Enroques que se conceden, si rey y torre están en su sitio («KQkq» o parte). */
  castling: string
}

export type SetupIssue = 'whiteKing' | 'blackKing' | 'pawnRank' | 'whiteMany' | 'blackMany' | 'whitePawns' | 'blackPawns' | 'rivalInCheck'

export function parsePlacement(board: string): Placement {
  const out: Placement = {}
  board.split(' ')[0].split('/').forEach((row, i) => {
    let f = 0
    for (const c of row) {
      if (/\d/.test(c)) f += Number(c)
      else out[(String.fromCharCode(97 + f++) + (8 - i)) as Square] = c
    }
  })
  return out
}

export function boardFen(pieces: Placement): string {
  // SQUARES va de a8 a h1, el mismo orden que un FEN.
  const rows = Array.from({ length: 8 }, (_, r) => SQUARES.slice(r * 8, r * 8 + 8).map((s) => pieces[s] ?? '1').join(''))
  return rows.join('/').replace(/1+/g, (ones) => String(ones.length))
}

export function setupFromFen(fen: string): Setup {
  const [board, turn, castling] = fen.split(' ')
  return { pieces: parsePlacement(board), turn: turn === 'b' ? 'b' : 'w', castling: castling === '-' ? '' : (castling ?? '') }
}

/** De cada rey solo hay uno: si aparece otro, se queda el nuevo. */
export function keepOneKing(before: Placement, after: Placement): Placement {
  const out = { ...after }
  for (const k of ['K', 'k']) {
    const at = SQUARES.filter((s) => out[s] === k)
    if (at.length > 1) for (const s of at) if (before[s] === k) delete out[s]
  }
  return out
}

/** Pone una pieza en la casilla; la misma otra vez, o `null`, la quita. */
export function putPiece(pieces: Placement, square: Square, piece: string | null): Placement {
  const out = { ...pieces }
  if (!piece || out[square] === piece) delete out[square]
  else out[square] = piece
  return keepOneKing(pieces, out)
}

const CORNER: Record<string, [Square, Square, string, string]> = { K: ['e1', 'h1', 'K', 'R'], Q: ['e1', 'a1', 'K', 'R'], k: ['e8', 'h8', 'k', 'r'], q: ['e8', 'a8', 'k', 'r'] }
/** Enroques posibles según dónde están reyes y torres. */
export const castlingRoom = (pieces: Placement): string => ['K', 'Q', 'k', 'q'].filter((c) => { const [ks, rs, k, r] = CORNER[c]; return pieces[ks] === k && pieces[rs] === r }).join('')

export function setupFen({ pieces, turn, castling }: Setup): string {
  // De 960 (columna de la torre): se quedan los que sigan teniendo rey y torre.
  const kept = /[a-h]/i.test(castling) ? startPosition(`${boardFen(pieces)} ${turn} ${castling} - 0 1`) : null
  if (kept) return kept
  const rights = [...castlingRoom(pieces)].filter((c) => castling.includes(c)).join('')
  return `${boardFen(pieces)} ${turn} ${rights || '-'} - 0 1`
}

/** Lo primero que impide analizar la posición, o null. El motor puede fallar con posiciones imposibles: no se le pasan. */
export function setupIssue(setup: Setup): SetupIssue | null {
  const all = Object.values(setup.pieces)
  const count = (p: string) => all.filter((x) => x === p).length
  if (count('K') !== 1) return 'whiteKing'
  if (count('k') !== 1) return 'blackKing'
  if (SQUARES.some((s) => setup.pieces[s]?.toLowerCase() === 'p' && (s[1] === '1' || s[1] === '8'))) return 'pawnRank'
  if (count('P') > 8) return 'whitePawns'
  if (count('p') > 8) return 'blackPawns'
  const white = all.filter((p) => p !== p?.toLowerCase()).length
  if (white > 16) return 'whiteMany'
  if (all.length - white > 16) return 'blackMany'
  const king = SQUARES.find((s) => setup.pieces[s] === (setup.turn === 'w' ? 'k' : 'K'))!
  if (new Chess(setupFen(setup)).isAttacked(king, setup.turn)) return 'rivalInCheck'
  return null
}
