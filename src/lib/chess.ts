import { Chess, SQUARES, type Move, type Square } from 'chess.js'

export type Color = 'white' | 'black'

/** Mapa casilla → destinos legales (formato que usa chessground). */
export function legalDests(chess: Chess): Map<Square, Square[]> {
  const dests = new Map<Square, Square[]>()
  for (const s of SQUARES) {
    const moves = chess.moves({ square: s, verbose: true })
    if (moves.length) dests.set(s, moves.map((m) => m.to))
  }
  return dests
}

export function turnColor(chess: Chess): Color {
  return chess.turn() === 'w' ? 'white' : 'black'
}

export function moveToUci(m: Pick<Move, 'from' | 'to' | 'promotion'>): string {
  return m.from + m.to + (m.promotion ?? '')
}

export function parseUci(uci: string) {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: uci.length > 4 ? uci[4] : undefined,
  }
}

/** Aplica una jugada UCI; devuelve el Move o null si es ilegal. */
export function playUci(chess: Chess, uci: string): Move | null {
  try {
    return chess.move(parseUci(uci))
  } catch {
    return null
  }
}

/** ¿Mover de `from` a `to` es una coronación en esta posición? */
export function isPromotion(chess: Chess, from: Square, to: Square): boolean {
  return chess.moves({ square: from, verbose: true }).some((m) => m.to === to && !!m.promotion)
}

/** Convierte una secuencia UCI en SAN partiendo de `fen`. Lanza si alguna es ilegal. */
export function uciLineToSan(fen: string, ucis: string[]): string[] {
  const chess = new Chess(fen)
  return ucis.map((u) => {
    const m = playUci(chess, u)
    if (!m) throw new Error(`Jugada ilegal ${u} en ${chess.fen()}`)
    return m.san
  })
}

/** Convierte una secuencia SAN en UCI partiendo de `fen`. Lanza si alguna es ilegal. */
export function sanLineToUci(fen: string, sans: string[]): string[] {
  const chess = new Chess(fen)
  return sans.map((s) => {
    try {
      return moveToUci(chess.move(s))
    } catch {
      throw new Error(`Jugada ilegal ${s} en ${chess.fen()}`)
    }
  })
}

export function isValidFen(fen: string): boolean {
  try {
    new Chess(fen)
    return true
  } catch {
    return false
  }
}
