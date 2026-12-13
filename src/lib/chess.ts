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

// ── Accesibilidad: jugadas por teclado y descripción del tablero ──────────────────────────────

/** Letra de pieza (español o inglés) → letra de chess.js. La R española es el rey; la inglesa, la torre. */
const PIECE_ES: Record<string, string> = { C: 'N', A: 'B', T: 'R', D: 'Q', R: 'K' }
const PIECE_EN = 'NBRQK'
const PROMO_LETTER: Record<string, string> = { D: 'q', Q: 'q', T: 'r', R: 'r', A: 'b', B: 'b', C: 'n', N: 'n' }

/**
 * Convierte lo que escribe el usuario en una jugada UCI legal en `fen`, o null si no lo es.
 * Acepta SAN en español (Cf3, Axb5, e8=D) o en inglés (Nf3, Bxb5, e8=Q), en minúsculas (cf3),
 * enroques con O o 0 (O-O, 0-0-0) y UCI (e2e4, e7e8q). Si una letra vale en los dos idiomas
 * (R = rey o torre), manda el español; una minúscula de columna se prueba antes como peón (cxd4).
 */
export function parseMoveInput(fen: string, input: string): string | null {
  const s = input.trim().replace(/[\s+#!?]/g, '')
  if (!s) return null
  const tryMove = (m: string | { from: string; to: string; promotion?: string }): string | null => {
    try {
      return moveToUci(new Chess(fen).move(m))
    } catch {
      return null
    }
  }
  if (/^[0oO]-?[0oO](-?[0oO])?$/.test(s)) return tryMove(s.replace(/-/g, '').length === 3 ? 'O-O-O' : 'O-O')
  const uci = /^([a-h][1-8])-?([a-h][1-8])=?([qrbndtac])?$/i.exec(s)
  if (uci) {
    const r = tryMove({ from: uci[1].toLowerCase(), to: uci[2].toLowerCase(), promotion: uci[3] && PROMO_LETTER[uci[3].toUpperCase()] })
    if (r) return r
  }
  let body = s
  let promo = ''
  const p = /^(.*[a-h][18])=?([qrbndtac])$/i.exec(s)
  if (p) {
    body = p[1]
    promo = '=' + PROMO_LETTER[p[2].toUpperCase()].toUpperCase()
  }
  const first = body[0]
  const rest = body.slice(1).toLowerCase()
  const pieces: string[] = []
  const up = first.toUpperCase()
  if (PIECE_ES[up]) pieces.push(PIECE_ES[up] + rest)
  if (PIECE_EN.includes(up) && PIECE_ES[up] !== up) pieces.push(up + rest)
  const pawn = /[a-h]/i.test(first) ? [first.toLowerCase() + rest + promo] : []
  const candidates = /[a-h]/.test(first) ? [...pawn, ...pieces] : [...pieces, ...pawn]
  for (const c of candidates) {
    const r = tryMove(c)
    if (r) return r
  }
  return null
}

const PIECE_NAME: Record<string, string> = { k: 'rey', q: 'dama', r: 'torre', b: 'alfil', n: 'caballo', p: 'peón' }
const PIECE_PLURAL: Record<string, string> = { k: 'rey', q: 'damas', r: 'torres', b: 'alfiles', n: 'caballos', p: 'peones' }

/** Una jugada SAN dicha en palabras: «Cxf3+» → «caballo captura en f3, jaque». */
export function spokenMove(san: string): string {
  if (san.startsWith('O-O-O')) return 'enroque largo' + checkSuffix(san)
  if (san.startsWith('O-O')) return 'enroque corto' + checkSuffix(san)
  const m = /^([NBRQK])?([a-h]?[1-8]?)(x)?([a-h][1-8])(?:=([NBRQ]))?/.exec(san)
  if (!m) return san
  const piece = PIECE_NAME[(m[1] ?? 'p').toLowerCase()]
  const from = m[2] ? ` de ${m[2]}` : ''
  const promo = m[5] ? `, corona ${PIECE_NAME[m[5].toLowerCase()]}` : ''
  return `${piece}${from} ${m[3] ? 'captura en' : 'a'} ${m[4]}${promo}${checkSuffix(san)}`
}

function checkSuffix(san: string): string {
  return san.endsWith('#') ? ', jaque mate' : san.endsWith('+') ? ', jaque' : ''
}

/**
 * Texto para lectores de pantalla: turno, piezas de cada color y última jugada.
 * `lastSan`: la última jugada en SAN, si se conoce.
 */
export function describeBoard(fen: string, lastSan?: string): string {
  const chess = new Chess(fen)
  const side = (c: 'w' | 'b') => {
    const byType = new Map<string, string[]>()
    for (const row of chess.board())
      for (const sq of row) if (sq && sq.color === c) byType.set(sq.type, [...(byType.get(sq.type) ?? []), sq.square])
    return ['k', 'q', 'r', 'b', 'n', 'p']
      .filter((t) => byType.has(t))
      .map((t) => {
        const squares = byType.get(t)!.sort()
        return `${squares.length > 1 ? PIECE_PLURAL[t] : PIECE_NAME[t]} en ${squares.join(', ')}`
      })
      .join('; ')
  }
  const turn = chess.turn() === 'w' ? 'blancas' : 'negras'
  const state = chess.isCheckmate()
    ? `Jaque mate: ganan las ${turn === 'blancas' ? 'negras' : 'blancas'}.`
    : chess.isStalemate()
      ? 'Tablas por ahogado.'
      : `Juegan las ${turn}${chess.inCheck() ? ', en jaque' : ''}.`
  return [
    'Tablero.',
    state,
    `Blancas: ${side('w') || 'ninguna'}.`,
    `Negras: ${side('b') || 'ninguna'}.`,
    lastSan ? `Última jugada: ${spokenMove(lastSan)}.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

/** SAN de la jugada `uci` jugada desde `fenBefore`, o undefined si no encaja. */
export function sanOf(fenBefore: string, uci: string): string | undefined {
  try {
    return new Chess(fenBefore).move(parseUci(uci)).san
  } catch {
    return undefined
  }
}
