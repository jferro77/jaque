import { inputLetters } from './notation.ts'
import { Chess, SQUARES, type Move, type Square } from './chessjs.ts'
import { getLang, t } from '../i18n/index.ts'
import { is960Fen } from './uci.ts'

export type Color = 'white' | 'black'

/** Mapa casilla → destinos legales (formato que usa chessground). */
export function legalDests(chess: Chess): Map<Square, Square[]> {
  const dests = new Map<Square, Square[]>()
  for (const s of SQUARES) {
    const moves = chess.moves({ square: s, verbose: true })
    if (!moves.length) continue
    const to = moves.map((m) => m.to)
    // En 960 el enroque es «rey a su torre»; llevar el rey a donde acaba también vale, si no se confunde con un paso normal.
    if (is960Fen(chess.fen()))
      for (const m of moves) {
        const end = landing(moveToUci(m), m.san)
        if (end !== m.to && Math.abs(end.charCodeAt(0) - s.charCodeAt(0)) > 1) to.push(end)
      }
    dests.set(s, to)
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

/** Casilla en la que queda la pieza que mueve: en un enroque, la del rey (en 960 la jugada se escribe con la de la torre). */
export const landing = (uci: string, san: string): Square => (san.startsWith('O-O') ? `${san.startsWith('O-O-O') ? 'c' : 'g'}${uci[1]}` : uci.slice(2, 4)) as Square

/** La jugada como se enseña en el tablero: en un enroque de 960, hasta donde llega el rey (salvo si parecería un paso suyo). */
export function shownMove(uci: string, san: string): string {
  const to = landing(uci, san)
  return Math.abs(to.charCodeAt(0) - uci.charCodeAt(0)) > 1 ? uci.slice(0, 2) + to + uci.slice(4) : uci
}

/** Número de jugada de una posición. */
export const moveNumber = (fen: string): number => Number(fen.split(' ')[5]) || 1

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

const PROMO_LETTER: Record<string, string> = { D: 'q', Q: 'q', T: 'r', R: 'r', A: 'b', B: 'b', C: 'n', N: 'n' }

/**
 * Convierte lo que escribe el usuario en una jugada UCI legal en `fen`, o null si no lo es.
 * Acepta SAN en español (Cf3, Axb5, e8=D) o en inglés (Nf3, Bxb5, e8=Q), en minúsculas (cf3),
 * enroques con O o 0 (O-O, 0-0-0) y UCI (e2e4, e7e8q). Si una letra vale en los dos idiomas
 * (R = rey o torre), manda el idioma de la interfaz; una minúscula de columna se prueba antes como peón (cxd4).
 */
export function parseMoveInput(fen: string, input: string, lang: string = getLang()): string | null {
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
  for (const map of inputLetters(lang)) if (map[up] && !pieces.includes(map[up] + rest)) pieces.push(map[up] + rest)
  const pawn = /[a-h]/i.test(first) ? [first.toLowerCase() + rest + promo] : []
  const candidates = /[a-h]/.test(first) ? [...pawn, ...pieces] : [...pieces, ...pawn]
  for (const c of candidates) {
    const r = tryMove(c)
    if (r) return r
  }
  return null
}

export const pieceName = (p: string): string =>
  ({ k: t('rey'), q: t('dama'), r: t('torre'), b: t('alfil'), n: t('caballo'), p: t('peón') })[p] ?? p
const piecePlural = (p: string): string =>
  ({ k: t('rey'), q: t('damas'), r: t('torres'), b: t('alfiles'), n: t('caballos'), p: t('peones') })[p] ?? p

/** Una jugada SAN dicha en palabras: «Cxf3+» → «caballo captura en f3, jaque». */
export function spokenMove(san: string): string {
  if (san.startsWith('O-O-O')) return t('enroque largo') + checkSuffix(san)
  if (san.startsWith('O-O')) return t('enroque corto') + checkSuffix(san)
  const m = /^([NBRQK])?([a-h]?[1-8]?)(x)?([a-h][1-8])(?:=([NBRQ]))?/.exec(san)
  if (!m) return san
  const piece = pieceName((m[1] ?? 'p').toLowerCase())
  const from = m[2] ? ` ${t('de {square}', { square: m[2] })}` : ''
  const promo = m[5] ? `, ${t('corona {piece}', { piece: pieceName(m[5].toLowerCase()) })}` : ''
  return `${piece}${from} ${m[3] ? t('captura en') : t('a')} ${m[4]}${promo}${checkSuffix(san)}`
}

function checkSuffix(san: string): string {
  return san.endsWith('#') ? `, ${t('jaque mate')}` : san.endsWith('+') ? `, ${t('jaque')}` : ''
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
      .filter((p) => byType.has(p))
      .map((p) => {
        const squares = byType.get(p)!.sort()
        return t('{piece} en {squares}', { piece: squares.length > 1 ? piecePlural(p) : pieceName(p), squares: squares.join(', ') })
      })
      .join('; ')
  }
  const white = chess.turn() === 'w'
  const state = chess.isCheckmate()
    ? white
      ? t('Jaque mate: ganan las negras.')
      : t('Jaque mate: ganan las blancas.')
    : chess.isDraw()
      ? drawText(chess.isStalemate() ? 'stalemate' : chess.isInsufficientMaterial() ? 'insufficient' : 'fifty')
      : (white ? t('Juegan las blancas') : t('Juegan las negras')) + (chess.inCheck() ? `, ${t('en jaque')}` : '') + '.'
  return [
    t('Tablero.'),
    state,
    t('Blancas: {list}.', { list: side('w') || t('ninguna') }),
    t('Negras: {list}.', { list: side('b') || t('ninguna') }),
    lastSan ? t('Última jugada: {move}.', { move: spokenMove(lastSan) }) : '',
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

// ── Fin de partida ─────────────────────────────────────────────────────────────────────────

export type GameEnd =
  | { over: false }
  | { over: true; reason: 'checkmate'; winner: Color }
  | { over: true; reason: 'stalemate' | 'threefold' | 'fifty' | 'insufficient'; winner?: undefined }

/** Clave de posición para repeticiones: piezas, turno, enroques y al paso (sin relojes). */
export const positionKey = (fen: string): string => fen.split(' ').slice(0, 4).join(' ')

/**
 * ¿Ha terminado la partida en `fen` y por qué? Un FEN suelto no sabe de repeticiones: para la triple
 * repetición hay que pasar `history`, los FEN anteriores de la partida (el actual puede ir o no al final).
 */
export function gameStatus(fen: string, history: readonly string[] = []): GameEnd {
  const chess = new Chess(fen)
  if (chess.isCheckmate()) return { over: true, reason: 'checkmate', winner: chess.turn() === 'w' ? 'black' : 'white' }
  if (chess.isStalemate()) return { over: true, reason: 'stalemate' }
  if (chess.isInsufficientMaterial()) return { over: true, reason: 'insufficient' }
  const key = positionKey(fen)
  const past = history.at(-1) === fen ? history.slice(0, -1) : history
  if (past.filter((f) => positionKey(f) === key).length >= 2) return { over: true, reason: 'threefold' }
  if (chess.isDrawByFiftyMoves()) return { over: true, reason: 'fifty' }
  return { over: false }
}

/** Texto corto del motivo de tablas («Tablas por repetición.»). */
export function drawText(reason: 'stalemate' | 'threefold' | 'fifty' | 'insufficient'): string {
  return {
    stalemate: t('Tablas por ahogado.'),
    threefold: t('Tablas por triple repetición.'),
    fifty: t('Tablas por la regla de las 50 jugadas.'),
    insufficient: t('Tablas por material insuficiente.'),
  }[reason]
}
