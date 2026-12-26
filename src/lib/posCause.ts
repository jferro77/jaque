import { Chess, type Color, type Move, type PieceSymbol, type Square } from './chessjs.ts'
import { playUci } from './chess.ts'
import { material, nullMove, numberedLine, pieceValue, seeGain, THE_PIECE, VALUE } from './review.ts'
import { t } from '../i18n/index.ts'

/**
 * Causas de un fallo que no cuesta material: enroque, rey, peones, clavadas, piezas sin salida… Cada una es un hecho
 * que se ve en la línea del motor tras la jugada hecha y que NO pasa en la línea de la mejor jugada. Si no hay
 * ninguna, devuelve null: no se inventa.
 */

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const FILES = 'abcdefgh'
type Placed = { square: Square; type: PieceSymbol; color: Color }

export const pieces = (chess: Chess): Placed[] => chess.board().flatMap((r) => r.filter((p) => p !== null))
export const fileOf = (sq: Square) => FILES.indexOf(sq[0])
/** Fila contada desde el bando `c` (1 = la suya de atrás). */
export const rankFor = (sq: Square, c: Color) => (c === 'w' ? Number(sq[1]) : 9 - Number(sq[1]))
export const pawnsOf = (chess: Chess, c: Color) => pieces(chess).filter((p) => p.type === 'p' && p.color === c)
const hasQueen = (chess: Chess, c: Color) => pieces(chess).some((p) => p.type === 'q' && p.color === c)
const canCastle = (chess: Chess, c: Color) => Object.values(chess.getCastlingRights(c)).some(Boolean)

/** Peones pasados de `c`: ningún peón contrario delante, ni en su columna ni en las de al lado. */
export function passedPawns(chess: Chess, c: Color): Square[] {
  const theirs = pawnsOf(chess, other(c))
  return pawnsOf(chess, c)
    .filter((p) => !theirs.some((e) => Math.abs(fileOf(e.square) - fileOf(p.square)) <= 1 && rankFor(e.square, c) > rankFor(p.square, c)))
    .map((p) => p.square)
}

/** Columnas con peones doblados y con un peón aislado. */
export function pawnFlaws(chess: Chess, c: Color): { doubled: string[]; isolated: string[] } {
  const n = Array.from({ length: 8 }, () => 0)
  for (const p of pawnsOf(chess, c)) n[fileOf(p.square)]++
  return {
    doubled: [...FILES].filter((_, i) => n[i] >= 2),
    isolated: [...FILES].filter((_, i) => n[i] > 0 && !n[i - 1] && !n[i + 1]),
  }
}

export interface Pin {
  /** Pieza clavada, la que la clava y la que hay detrás (rey, o una que vale más que las dos). */
  pinned: Placed
  by: Placed
  behind: Placed
}

const DIRS: Record<string, [number, number][]> = {
  b: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  r: [[1, 0], [-1, 0], [0, 1], [0, -1]],
}

/** Piezas (no peones) de `c` clavadas contra el rey, o contra la dama por una pieza de menos valor. */
export function pinsOn(chess: Chess, c: Color): Pin[] {
  const out: Pin[] = []
  for (const by of pieces(chess)) {
    if (by.color === c || !'brq'.includes(by.type)) continue
    for (const [df, dr] of by.type === 'q' ? [...DIRS.b, ...DIRS.r] : DIRS[by.type]) {
      const seen: Placed[] = []
      for (let f = fileOf(by.square) + df, r = Number(by.square[1]) + dr; f >= 0 && f < 8 && r >= 1 && r <= 8 && seen.length < 2; f += df, r += dr) {
        const square = (FILES[f] + r) as Square
        const p = chess.get(square)
        if (p) seen.push({ ...p, square })
      }
      const [pinned, behind] = seen
      if (!behind || pinned.color !== c || behind.color !== c || pinned.type === 'p' || pinned.type === 'k') continue
      // Si la clavada puede comerse a la que clava, no está clavada de verdad.
      if (chess.attackers(by.square, c).includes(pinned.square)) continue
      const matters = behind.type === 'k' || (behind.type === 'q' && VALUE[by.type] < 9 && pinned.type !== 'q')
      if (matters) out.push({ pinned, by, behind })
    }
  }
  return out
}

/** ¿Tiene la pieza de `sq` alguna casilla donde no se pierda? `chess`: le toca a su bando. */
function hasSafeMove(chess: Chess, sq: Square): boolean {
  return chess.moves({ square: sq, verbose: true }).some((m) => {
    chess.move(m)
    const lost = seeGain(chess, m.to) - (m.captured ? VALUE[m.captured] : 0)
    chess.undo()
    return lost < 2
  })
}

/** Piezas de `c` ya desarrolladas que no tienen ninguna casilla segura (ni están clavadas al rey), con `c` al turno. */
export function stuckPieces(chess: Chess, c: Color): Placed[] {
  const pos = chess.turn() === c ? (chess.isCheck() ? null : chess) : nullMove(chess.fen())
  if (!pos) return []
  const pinned = pinsOn(pos, c).map((p) => p.pinned.square)
  return pieces(pos).filter((p) => p.color === c && p.type !== 'p' && p.type !== 'k' && rankFor(p.square, c) > 1 && !pinned.includes(p.square) && !hasSafeMove(pos, p.square))
}

/** Peones propios delante del rey (su columna y las de al lado, a una o dos filas). */
export function shield(chess: Chess, c: Color): number {
  const k = pieces(chess).find((p) => p.type === 'k' && p.color === c)!.square
  return pawnsOf(chess, c).filter((p) => {
    const d = rankFor(p.square, c) - rankFor(k, c)
    return Math.abs(fileOf(p.square) - fileOf(k)) <= 1 && d >= 1 && d <= 2
  }).length
}

/** Piezas contrarias (sin peones) que atacan alguna casilla pegada al rey de `c`. */
function besiegers(chess: Chess, c: Color): number {
  const k = pieces(chess).find((p) => p.type === 'k' && p.color === c)!.square
  const from = new Set<Square>()
  for (let f = -1; f <= 1; f++)
    for (let r = -1; r <= 1; r++) {
      const file = FILES[fileOf(k) + f]
      const rank = Number(k[1]) + r
      if (file && rank >= 1 && rank <= 8) for (const a of chess.attackers((file + rank) as Square, other(c))) from.add(a)
    }
  return [...from].filter((s) => !'pk'.includes(chess.get(s)!.type)).length
}

interface Line {
  moves: Move[]
  /** `at[i]`: posición tras la media jugada i. */
  at: Chess[]
  /** Última media jugada tranquila (la siguiente no captura) entre las primeras `WINDOW`; −1 si no hay. */
  end: number
}

/** Medias jugadas de cada línea que se miran: más allá, el motor ya no es fiable. */
const WINDOW = 6

function playLine(fen: string, ucis: string[]): Line {
  const chess = new Chess(fen)
  const moves: Move[] = []
  const at: Chess[] = []
  for (const u of ucis.slice(0, WINDOW + 1)) {
    const m = playUci(chess, u)
    if (!m) break
    moves.push(m)
    at.push(new Chess(chess.fen()))
  }
  let end = Math.min(WINDOW, moves.length - 1) - 1
  while (end >= 0 && moves[end + 1].captured) end--
  return { moves, at, end }
}

export type PosCauseKind = 'castling' | 'tempo' | 'pinned' | 'stuck' | 'exposed' | 'invasion' | 'passer' | 'doubled' | 'isolated' | 'queens' | 'bishops' | 'behind'

export interface PosCause {
  kind: PosCauseKind
  text: string
}

/** Caballos y alfiles que siguen en su casilla de salida. */
const undeveloped = (chess: Chess, c: Color) =>
  pieces(chess).filter((p) => p.color === c && rankFor(p.square, c) === 1 && ((p.type === 'n' && 'bg'.includes(p.square[0])) || (p.type === 'b' && 'cf'.includes(p.square[0])))).length

/** Pérdida (puntos esperados) a partir de la cual un detalle de peones o de alfiles no basta para explicar el fallo. */
const BIG_LOSS = 0.15

/**
 * Lo que la jugada `uci` estropea aunque no pierda material, o null si no hay nada comprobable. `mine`: es del usuario;
 * `loss`: puntos esperados que pierde.
 */
export function positionalCause(fen: string, uci: string, replyPv: string[], bestPv: string[], mine = true, loss = 0): PosCause | null {
  const before = new Chess(fen)
  const me = before.turn()
  const them = other(me)
  const a = playLine(fen, [uci, ...replyPv])
  const b = playLine(fen, bestPv)
  // Sin las dos líneas no hay con qué comparar.
  if (a.end < 1 || b.end < 1) return null
  const endA = a.at[a.end]
  const endB = b.at[b.end]
  /** La línea hasta la media jugada `i` (0 = la propia jugada, que ya está en la cabecera). */
  const upTo = (i: number) => (i < 1 ? '' : `: ${numberedLine(a.at[0].fen(), replyPv, i)}`)
  /** Primera media jugada desde la que `has` se cumple hasta el final. */
  const since = (has: (c: Chess) => boolean) => {
    let i = a.end
    while (i > 0 && has(a.at[i - 1])) i--
    return i
  }
  const balance = (c: Chess) => material(c, me) - material(c, them)
  // Una compensación en material pesa más que cualquier defecto de la posición: entonces esa no es la causa.
  if (balance(endA) > balance(endB)) return null

  // Perder el enroque, con damas.
  if (canCastle(before, me) && hasQueen(endA, them) && !canCastle(endA, me)) {
    const lost = since((c) => !canCastle(c, me))
    const castled = (l: Line) => l.moves.slice(0, l.end + 1).some((m) => m.color === me && (m.isKingsideCastle() || m.isQueensideCastle()))
    if (!castled(a) && (canCastle(endB, me) || castled(b)))
      return { kind: 'castling', text: mine ? t('Te quedas sin enrocar{line}.', { line: upTo(lost) }) : t('El rival se queda sin enrocar{line}.', { line: upTo(lost) }) }
  }

  // Pieza recién movida que hay que volver a mover porque la atacan.
  const [played, reply, again] = a.moves
  const piece = THE_PIECE[played.piece]
  if (played.piece !== 'p' && !played.captured && again && again.from === played.to && !again.captured && reply.to !== played.to && !before.isCheck()) {
    const chased = !a.at[0].attackers(played.to, them).includes(reply.to) && a.at[1].attackers(played.to, them).includes(reply.to)
    const bestAgain = b.moves[2]?.from === b.moves[0].to && b.moves[0].piece !== 'p'
    // Con la jugada nula se ve si el ataque iba en serio: comerla tenía que ganar algo.
    const pass = nullMove(a.at[1].fen())
    if (chased && !bestAgain && played.piece !== 'k' && pass && seeGain(pass, played.to) >= 1) {
      const line = numberedLine(a.at[0].fen(), replyPv, 2)
      return { kind: 'tempo', text: mine ? t('Pierdes un tiempo: te atacan {piece} y hay que volver a mover ({line}).', { piece, line }) : t('El rival pierde un tiempo: le atacas {piece} y tiene que volver a mover ({line}).', { piece, line }) }
    }
  }

  // Una pieza queda clavada con la respuesta, y sigue así al final de la línea.
  const same = (x: Pin, y: Pin) => x.pinned.square === y.pinned.square && x.by.type === y.by.type
  const pin = pinsOn(a.at[1], me).find(
    (p) => p.by.square === reply.to && pinsOn(endA, me).some((x) => same(x, p)) && !pinsOn(before, me).some((x) => same(x, p)) && !b.at.slice(0, b.end + 1).some((c) => pinsOn(c, me).some((x) => x.pinned.square === p.pinned.square)),
  )
  if (pin) {
    const params = { piece: THE_PIECE[pin.pinned.type], sq: pin.pinned.square, line: numberedLine(a.at[0].fen(), replyPv, 1) }
    return { kind: 'pinned', text: mine ? t('Te clavan {piece} de {sq}: {line}.', params) : t('Le clavas {piece} de {sq}: {line}.', params) }
  }

  // Una pieza que tenía casillas se queda sin ninguna segura.
  const stuckAt = (c: Chess) => stuckPieces(c, me)
  const stuck = stuckAt(endA).find((p) => {
    const from = p.square === played.to ? played.from : p.square
    return [0, 1].every((i) => a.at[i].get(p.square)?.type === p.type && stuckAt(a.at[i]).some((x) => x.square === p.square)) && !stuckAt(before).some((x) => x.square === from) && !stuckAt(endB).some((x) => x.type === p.type)
  })
  if (stuck && !before.isCheck()) {
    const params = { piece: THE_PIECE[stuck.type], sq: stuck.square }
    return { kind: 'stuck', text: mine ? t('Dejas {piece} de {sq} sin casillas seguras.', params) : t('El rival deja {piece} de {sq} sin casillas seguras.', params) }
  }

  // Rey con menos peones delante y más piezas rivales cerca que en la línea buena.
  const kingAt = (c: Chess) => pieces(c).find((p) => p.type === 'k' && p.color === me)!.square
  const i = since((c) => shield(c, me) < shield(before, me))
  // Si el rey se ha ido él solo, o el peón lo avanza su dueño, no es que se lo hayan abierto.
  if (kingAt(endA) === kingAt(before) && a.moves[i].captured && hasQueen(endA, them) && shield(endA, me) < shield(before, me) && shield(endA, me) < shield(endB, me) && besiegers(endA, me) > besiegers(endB, me) && besiegers(endA, me) >= 2) {
    return { kind: 'exposed', text: mine ? t('Tu rey queda con menos peones que lo cubran{line}.', { line: upTo(i) }) : t('Su rey queda con menos peones que lo cubran{line}.', { line: upTo(i) }) }
  }

  // Una torre rival se mete en la segunda fila.
  const inside = (c: Chess) => pieces(c).filter((p) => p.type === 'r' && p.color === them && rankFor(p.square, me) === 2).length
  if (inside(endA) > inside(before) && !b.at.slice(0, b.end + 1).some((c) => inside(c) > inside(before))) {
    const line = upTo(since((c) => inside(c) > inside(before)))
    return { kind: 'invasion', text: mine ? t('Una torre rival entra en tu segunda fila{line}.', { line }) : t('Tu torre entra en su segunda fila{line}.', { line }) }
  }

  // El otro bando consigue un peón pasado.
  const passers = (c: Chess) => passedPawns(c, them).length
  if (passers(endA) > passers(before) && passers(endA) > passers(endB)) {
    const line = upTo(since((c) => passers(c) > passers(before)))
    return { kind: 'passer', text: mine ? t('El rival consigue un peón pasado{line}.', { line }) : t('Consigues un peón pasado{line}.', { line }) }
  }

  // Las dos líneas, a la misma altura: quién va por delante en el desarrollo.
  const quiet = (l: Line, k: number) => !l.moves[k + 1]?.captured && !l.moves[k].captured
  let e = Math.min(a.end, b.end)
  while (e > 0 && !(quiet(a, e) && quiet(b, e))) e--
  if (e >= 2) {
    const [ca, cb] = [a.at[e], b.at[e]]
    const lag = (c: Chess) => undeveloped(c, me) - undeveloped(c, them)
    if (Number(fen.split(' ')[5]) <= 14 && lag(ca) - lag(cb) >= 1 && lag(ca) >= 2) {
      const params = { n: undeveloped(ca, me), m: undeveloped(ca, them) }
      return { kind: 'behind', text: mine ? t('Te retrasas en el desarrollo: dentro de unas jugadas te quedan {n} piezas sin sacar y al rival, {m}.', params) : t('El rival se retrasa en el desarrollo: dentro de unas jugadas le quedan {n} piezas sin sacar y a ti, {m}.', params) }
    }
  }

  if (loss > BIG_LOSS) return null

  // Peones doblados o aislados que no había y que la mejor evita.
  const now = pawnFlaws(endA, me)
  const was = pawnFlaws(before, me)
  const would = pawnFlaws(endB, me)
  for (const flaw of ['doubled', 'isolated'] as const) {
    if (now[flaw].length <= was[flaw].length || now[flaw].length <= would[flaw].length) continue
    const file = now[flaw].find((f) => !was[flaw].includes(f) && !would[flaw].includes(f))
    if (!file) continue
    const params = { file, line: upTo(since((c) => pawnFlaws(c, me)[flaw].includes(file))) }
    if (flaw === 'doubled') return { kind: flaw, text: mine ? t('Te quedan peones doblados en la columna {file}{line}.', params) : t('Al rival le quedan peones doblados en la columna {file}{line}.', params) }
    return { kind: flaw, text: mine ? t('Te queda un peón aislado en la columna {file}{line}.', params) : t('Al rival le queda un peón aislado en la columna {file}{line}.', params) }
  }

  // Cambiar las damas con bastante menos material.
  if (balance(before) <= -2 && hasQueen(before, me) && hasQueen(before, them) && !hasQueen(endA, me) && !hasQueen(endA, them) && hasQueen(endB, me)) {
    const line = upTo(since((c) => !hasQueen(c, me) && !hasQueen(c, them)))
    return { kind: 'queens', text: mine ? t('Se cambian las damas y tienes menos material{line}.', { line }) : t('Se cambian las damas y el rival tiene menos material{line}.', { line }) }
  }

  // La pareja de alfiles.
  const bishops = (c: Chess, col: Color) => pieces(c).filter((p) => p.type === 'b' && p.color === col).length
  if (bishops(before, me) === 2 && bishops(endA, me) < 2 && bishops(endB, me) === 2 && bishops(endA, them) >= bishops(before, them) && balance(endA) === balance(before)) {
    const line = upTo(since((c) => bishops(c, me) < 2))
    return { kind: 'bishops', text: mine ? t('Pierdes la pareja de alfiles{line}.', { line }) : t('El rival pierde la pareja de alfiles{line}.', { line }) }
  }
  return null
}

/** Pieza que gana `color` por un ataque a la descubierta: la jugada `m` abre el camino a otra pieza suya. */
export function discovered(before: Chess, m: Move, after: Chess): Placed | null {
  const me = m.color
  const pass = after.turn() === me ? after : nullMove(after.fen())
  if (!pass) return null
  const hits = pieces(after)
    .filter((p) => p.color !== me && VALUE[p.type] >= 3 && p.square !== m.to)
    .filter((p) => {
      const old = before.attackers(p.square, me)
      return pass.attackers(p.square, me).some((s) => s !== m.to && !old.includes(s)) && !pass.attackers(p.square, me).includes(m.to) && seeGain(pass, p.square) >= 2
    })
  return hits.sort((x, y) => pieceValue(y.type) - pieceValue(x.type))[0] ?? null
}
