import { Chess, type Move, type PieceSymbol, type Square } from './chessjs.ts'
import { playUci } from './chess.ts'
import { attackTargets, enPrise, hasMateIn1, material, nullMove, numberedLine, PIECE_NAME, seeGain, THE_PIECE, VALUE } from './review.ts'
import { isOutpost, quietFacts, stopsMate } from './moveFacts.ts'
import { discovered, passedPawns, pinsOn, rankFor } from './posCause.ts'
import { t } from '../i18n/index.ts'

/**
 * El porqué de una jugada, contando el intercambio entero: lo que se pierde es el saldo desde ANTES de la jugada
 * hasta que se acaban las capturas, no solo la primera captura del rival. Así un cambio de alfil por caballo no se
 * cuenta como «alfil sin defensa». Todo sale de la línea del motor y de chess.js: si no hay una causa clara, no se
 * inventa (devuelve null).
 */

type Color = 'w' | 'b'
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')

interface Capture {
  /** Media jugada de la línea (0 = la primera). */
  i: number
  square: Square
  piece: PieceSymbol
  by: Color
}

export interface LineBalance {
  /** Material neto (peón 1 … dama 9) que gana quien empieza la línea. */
  net: number
  /** Piezas que pierde y que gana, ya sin las que se compensan entre sí (alfil por caballo). */
  lost: PieceSymbol[]
  got: PieceSymbol[]
  captures: Capture[]
  /** Media jugada en la que el saldo ya es el definitivo. */
  settled: number
  /** Bando que corona por el camino, si alguno. */
  promoted?: Color
}

/** Quita de las dos listas lo que se compensa: primero piezas iguales y luego alfil por caballo. */
function cancel(lost: PieceSymbol[], got: PieceSymbol[]): [PieceSymbol[], PieceSymbol[]] {
  const l = [...lost]
  const g = [...got]
  for (const same of [(a: PieceSymbol, b: PieceSymbol) => a === b, (a: PieceSymbol, b: PieceSymbol) => VALUE[a] === VALUE[b]])
    for (let i = l.length - 1; i >= 0; i--) {
      const j = g.findIndex((x) => same(l[i], x))
      if (j >= 0) {
        g.splice(j, 1)
        l.splice(i, 1)
      }
    }
  const byValue = (a: PieceSymbol, b: PieceSymbol) => VALUE[b] - VALUE[a]
  return [l.sort(byValue), g.sort(byValue)]
}

/**
 * Saldo de material de una línea para quien la empieza, medido en el último momento tranquilo (la jugada siguiente no
 * captura ni corona, ni queda una pieza por recuperar). Null si la línea se corta en medio de un intercambio y nunca hubo un
 * momento tranquilo.
 */
export function lineBalance(fen: string, ucis: string[]): LineBalance | null {
  const chess = new Chess(fen)
  const me = chess.turn()
  const balance = () => material(chess, me) - material(chess, other(me))
  const start = balance()
  const moves: Move[] = []
  const nets: number[] = []
  /** Tras cada jugada: el rival de quien capturó puede recuperar material en esa casilla. */
  const open: boolean[] = []
  for (const u of ucis) {
    const m = playUci(chess, u)
    if (!m) break
    moves.push(m)
    nets.push(balance() - start)
    open.push(!chess.isCheckmate() && (!!m.captured || !!m.promotion) && seeGain(chess, m.to) > 0)
  }
  // Con una jugada intermedia (…Cxe5, Te1, Dd6, Txe5), entre la captura y la recaptura la pieza no está perdida todavía. Solo si
  // ya se podía recuperar: si no, estaba perdida y es el rival quien la devuelve después.
  const pending = new Set<number>()
  moves.forEach((m, i) => {
    if (!m.captured || m.captured === 'p' || !open[i]) return
    const k = moves.findIndex((x, j) => j > i && (x.from === m.to || x.to === m.to))
    if (k > 0 && moves[k].captured && moves[k].to === m.to && moves[k].color !== m.color) for (let j = i; j < k; j++) pending.add(j)
  })
  const calm = (i: number) => !pending.has(i) && (i + 1 < moves.length ? !moves[i + 1].captured && !moves[i + 1].promotion : !open[i])
  const quiet = moves.map((_, i) => i).filter(calm)
  if (!quiet.length) return null
  const net = nets[quiet[quiet.length - 1]]
  // El primer momento tranquilo desde el que el saldo ya no cambia.
  let settled = quiet[quiet.length - 1]
  for (let k = quiet.length - 1; k >= 0 && nets[quiet[k]] === net; k--) settled = quiet[k]
  const line = moves.slice(0, settled + 1)
  const captures = line.flatMap((m, i): Capture[] =>
    m.captured ? [{ i, square: m.isEnPassant() ? ((m.to[0] + m.from[1]) as Square) : m.to, piece: m.captured, by: m.color }] : [],
  )
  const [lost, got] = cancel(
    captures.filter((c) => c.by !== me).map((c) => c.piece),
    captures.filter((c) => c.by === me).map((c) => c.piece),
  )
  return { net, lost, got, captures, settled, promoted: line.find((m) => m.promotion)?.color }
}

/** «la torre y un peón», «dos peones»… */
export function piecesText(list: PieceSymbol[]): string {
  const pawns = list.filter((p) => p === 'p').length
  const pieces = list.filter((p) => p !== 'p')
  if (new Set(pieces).size !== pieces.length || pieces.length > 2) return t('material')
  const parts = pieces.map((p) => THE_PIECE[p])
  if (pawns) parts.push(pawns === 1 ? t('un peón') : pawns === 2 ? t('dos peones') : t('{n} peones', { n: pawns }))
  if (parts.length > 2) return t('material')
  return parts.length === 2 ? t('{a} y {b}', { a: parts[0], b: parts[1] }) : (parts[0] ?? t('material'))
}

/** Cuántas medias jugadas de la respuesta hacen falta para ver el resultado (como mucho 6, lo que guarda la revisión). */
const shown = (settled: number) => Math.max(1, Math.min(6, settled))

export type LossKind = 'free' | 'badTrade' | 'undefended' | 'opened' | 'ignored' | 'fork' | 'attacked' | 'pinned' | 'mateThreat' | 'promotion' | 'line'

export interface Loss {
  kind: LossKind
  text: string
}

/** «Pierdes el caballo», «Das la torre a cambio de el alfil»: el saldo en palabras. */
function balanceText(b: LineBalance, mine: boolean, line?: string): string {
  const lost = piecesText(b.lost)
  const got = b.got.length ? piecesText(b.got) : ''
  const tail = line ? `: ${line}` : ''
  if (!got) return `${mine ? t('Pierdes {lost}', { lost }) : t('El rival pierde {lost}', { lost })}${tail}.`
  return `${mine ? t('Das {lost} y solo recibes {got}', { lost, got }) : t('El rival da {lost} y solo recibe {got}', { lost, got })}${tail}.`
}

/**
 * Material que cuesta la jugada `uci` y cómo se pierde, o null si no cuesta material (un cambio igualado, o algo que
 * también se perdía con la mejor jugada). `mine`: la jugada es del usuario.
 */
export function materialCost(fen: string, uci: string, replyPv: string[], bestPv: string[] = [], mine = true): Loss | null {
  const b = lineBalance(fen, [uci, ...replyPv])
  if (!b || b.net > -1) return null
  // Lo que se pierde de todos modos no es culpa de esta jugada.
  const best = bestPv.length ? lineBalance(fen, bestPv) : null
  if (best && best.net - b.net < 1) return null
  const before = new Chess(fen)
  const me = before.turn()
  const them = other(me)
  const after = new Chess(fen)
  const played = playUci(after, uci)
  if (!played) return null
  const afterFen = after.fen()
  const line = numberedLine(afterFen, replyPv, shown(b.settled))
  if (b.promoted === them) return { kind: 'promotion', text: mine ? t('El rival corona un peón: {line}.', { line }) : t('Tú coronas un peón: {line}.', { line }) }
  if (!b.lost.length) return null
  const main = b.lost[0]
  const plain = !b.got.length && b.lost.length === 1
  const sum = plain ? '' : ` ${balanceText(b, mine)}`
  const c = b.captures.find((x) => x.by === them && x.piece === main)
  const fallback: Loss = { kind: 'line', text: balanceText(b, mine, line) }
  if (!c) return fallback
  const the = THE_PIECE[main]
  const name = PIECE_NAME[main]
  const sq = c.square

  if (c.i === 1 && sq === played.to) {
    // «Gratis» solo si de verdad no hay forma de recuperar nada en esa casilla.
    if (!plain || played.captured || seeGain(after, sq) < VALUE[main]) return { kind: 'badTrade', text: balanceText(b, mine, line) }
    return {
      kind: 'free',
      text: mine ? t('Tu {piece} en {sq} se puede comer gratis: {line}.', { piece: name, sq, line }) : t('Su {piece} en {sq} se puede comer gratis: {line}.', { piece: name, sq, line }),
    }
  }
  // La misma pieza tiene que estar ya en esa casilla antes de la jugada para culpar a lo que cambió alrededor.
  const there = before.get(sq)
  if (c.i === 1 && there?.color === me && there.type === main) {
    const taker = replyPv[0].slice(0, 2) as Square
    if (!before.isCheck() && enPrise(before, me).some((p) => p.sq === sq && p.gain >= Math.min(2, VALUE[main])))
      return { kind: 'ignored', text: (mine ? t('Había que salvar {piece} de {sq}: {line}.', { piece: the, sq, line }) : t('El rival tenía que salvar {piece} de {sq}: {line}.', { piece: the, sq, line })) + sum }
    const mover = THE_PIECE[played.piece]
    if (!before.attackers(sq, them).includes(taker) && after.attackers(sq, them).includes(taker))
      return { kind: 'opened', text: t('Al mover {mover} se abre el camino hacia {piece} de {sq}: {line}.', { mover, piece: the, sq, line }) + sum }
    if (before.attackers(sq, me).includes(played.from) && !after.attackers(sq, me).length)
      return { kind: 'undefended', text: t('Al mover {mover} queda sin defensa {piece} de {sq}: {line}.', { mover, piece: the, sq, line }) + sum }
  }
  if (c.i === 3) {
    const pos = new Chess(afterFen)
    const r = playUci(pos, replyPv[0])
    const target = pos.get(sq)
    if (r && target?.color === me && target.type === main && replyPv[2]?.slice(0, 2) === r.to && pos.attackers(sq, them).includes(r.to)) {
      const move = numberedLine(afterFen, replyPv, 1)
      const targets = attackTargets(pos, r.to)
      const second = targets.find((x) => x.sq !== sq)
      if (second)
        return { kind: 'fork', text: `${t('Doble ataque con {move}: {a} y {b}.', { move, a: THE_PIECE[second.type], b: the })} ${balanceText(b, mine, line)}` }
      return { kind: 'attacked', text: `${t('{move} ataca {piece} de {sq}.', { move, piece: the, sq })} ${balanceText(b, mine, line)}` }
    }
  }
  if (c.i >= 3) {
    // La jugada del rival justo antes de comer: qué hizo para poder ganar la pieza.
    const pos = new Chess(afterFen)
    for (const u of replyPv.slice(0, c.i - 3)) playUci(pos, u)
    const calmBefore = new Chess(pos.fen())
    const r = playUci(pos, replyPv[c.i - 3])
    const target = pos.get(sq)
    // La pieza ya estaba ahí, no se podía ganar antes, y ahora sí.
    if (r && !r.captured && target?.color === me && target.type === main && !calmBefore.isCheck() && seeGain(calmBefore, sq) < 1) {
      const move = numberedLine(calmBefore.fen(), [replyPv[c.i - 3]], 1)
      const taker = replyPv[c.i - 1].slice(0, 2)
      const say = (kind: LossKind, text: string): Loss => ({ kind, text: `${text} ${balanceText(b, mine, line)}` })
      const second = attackTargets(pos, r.to).find((x) => x.sq !== sq)
      if (taker === r.to && pos.attackers(sq, them).includes(r.to) && second) return say('fork', t('Doble ataque con {move}: {a} y {b}.', { move, a: THE_PIECE[second.type], b: the }))
      const pass = nullMove(pos.fen())
      if (pass && hasMateIn1(pass)) return say('mateThreat', t('{move} amenaza mate y no da tiempo a salvar {piece}.', { move, piece: the }))
      const pin = pinsOn(pos, me).find((p) => p.pinned.square === sq && !pinsOn(calmBefore, me).some((x) => x.pinned.square === sq))
      if (pin) return say('pinned', t('{move} clava {piece} de {sq}.', { move, piece: the, sq }))
      if (pass && taker === r.to && pos.attackers(sq, them).includes(r.to) && seeGain(pass, sq) >= Math.min(2, VALUE[main])) return say('attacked', t('{move} ataca {piece} de {sq}.', { move, piece: the, sq }))
    }
  }
  return fallback
}

/** Si la jugada solo cambia piezas del mismo valor, lo que se cambia («alfil por caballo»); si no, null. */
export function evenTrade(fen: string, uci: string, replyPv: string[]): { gave: PieceSymbol; took: PieceSymbol } | null {
  const chess = new Chess(fen)
  const m = playUci(chess, uci)
  const r = replyPv[0] ? playUci(chess, replyPv[0]) : null
  if (!m?.captured || !r?.captured || r.to !== m.to || m.promotion || VALUE[m.piece] !== VALUE[m.captured] || m.piece === 'p') return null
  return { gave: m.piece, took: m.captured }
}

export type IdeaKind = 'mate' | 'retake' | 'win' | 'promote' | 'save' | 'defend' | 'threatMate' | 'fork' | 'attack' | 'castle' | 'passed' | 'trade' | 'develop' | 'file'
  | 'discover' | 'pin' | 'checks' | 'simplify' | 'break' | 'luft' | 'center' | 'king' | 'seventh' | 'prevent' | 'pawn' | 'taker' | 'take'
  | 'stopMate' | 'stopFork' | 'escape' | 'blockade' | 'outpost' | 'swap' | 'damage' | 'capture' | 'double' | 'behind' | 'ready' | 'deny' | 'opposition' | 'shelter'
  | 'open' | 'press' | 'connect' | 'active' | 'guard' | 'space' | 'check' | 'offer'

export interface Idea {
  kind: IdeaKind
  /** En tercera persona y minúscula, para seguir a «Mejor era Cd5: …». */
  text: string
  /** Medias jugadas que hay que enseñar para que se vea. */
  plies: number
}

const distance = (a: string, b: string) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(Number(a[1]) - Number(b[1])))
/** Casillas hasta el centro (0 = d4, d5, e4 o e5). */
const toCenter = (sq: string) => Math.min(...['d4', 'd5', 'e4', 'e5'].map((c) => distance(sq, c)))
const heavy = (chess: Chess) => chess.board().flat().reduce((n, p) => n + (p && p.type !== 'p' ? VALUE[p.type] : 0), 0)

const firstFact = (before: Chess, m: Move, after: Chess, pv: string[]): Idea | null => quietFacts(before, m, after, pv).next().value ?? null

/** Las últimas ideas calculadas: para explicar una jugada se pregunta varias veces por la misma. */
const ideas = new Map<string, Idea | null>()

/**
 * Para qué sirve la primera jugada de `pv`, comprobado sobre el tablero; null si no hay una idea concreta.
 * `lastTake`: casilla donde el otro bando acaba de capturar (comer ahí es recuperar, no ganar).
 */
export function moveIdea(fen: string, pv: string[], lastTake?: Square): Idea | null {
  const key = `${fen}|${pv.join(' ')}|${lastTake ?? ''}`
  const known = ideas.get(key)
  if (known !== undefined) return known
  const idea = findIdea(fen, pv, lastTake)
  if (ideas.size > 200) ideas.clear()
  ideas.set(key, idea)
  return idea
}

function findIdea(fen: string, pv: string[], lastTake?: Square): Idea | null {
  const before = new Chess(fen)
  const me = before.turn()
  const after = new Chess(fen)
  const m = pv[0] ? playUci(after, pv[0]) : null
  if (!m) return null
  const end = new Chess(fen)
  let checks = 0
  const legal = pv.every((u, i) => {
    const ok = playUci(end, u)
    if (ok && i % 2 === 0 && end.isCheck()) checks++
    return ok
  })
  if (legal && end.isCheckmate() && end.turn() !== me) {
    const n = Math.ceil(pv.length / 2)
    return { kind: 'mate', text: n > 1 ? t('da mate en {n}', { n }) : t('da mate'), plies: Math.min(5, pv.length) }
  }
  if (m.captured && m.to === lastTake) return { kind: 'retake', text: t('recupera {piece}', { piece: THE_PIECE[m.captured] }), plies: 1 }
  const b = lineBalance(fen, pv)
  if (b && b.net >= 1) {
    // Hasta donde se ve lo que se gana, aunque la línea sea larga.
    const plies = b.settled + 1
    if (b.promoted === me) return { kind: 'promote', text: t('acaba coronando'), plies }
    if (b.got.length && !b.lost.length) return { kind: 'win', text: t('gana {piece}', { piece: piecesText(b.got) }), plies }
    if (b.got.length) return { kind: 'win', text: t('da {lost} y gana {got}', { lost: piecesText(b.lost), got: piecesText(b.got) }), plies }
  }
  // En jaque no se puede «pasar»: mirar qué hay en prise daría capturas que no existen.
  const hung = (before.isCheck() ? [] : enPrise(before, me))
    .filter((p) => p.gain >= 2)
    .sort((x, y) => y.gain - x.gain)[0]
  if (hung) {
    const still = enPrise(after, me)
    const safe = (sq: Square) => !still.some((p) => p.sq === sq && p.gain >= 2)
    if (m.from === hung.sq && !m.captured && safe(m.to)) return { kind: 'save', text: t('pone a salvo {piece}', { piece: THE_PIECE[hung.type] }), plies: 1 }
    if (m.captured && before.attackers(hung.sq, other(me)).includes(m.to) && safe(hung.sq))
      return { kind: 'defend', text: t('come la pieza que atacaba {piece}', { piece: THE_PIECE[hung.type] }), plies: 1 }
    if (m.from !== hung.sq && !m.captured && safe(hung.sq) && after.get(hung.sq)) return { kind: 'defend', text: t('protege {piece} de {sq}', { piece: THE_PIECE[hung.type], sq: hung.sq }), plies: 1 }
  }
  const moverSafe = seeGain(after, m.to) === 0
  const pass = after.isCheck() ? null : nullMove(after.fen())
  if (pass && hasMateIn1(pass)) return { kind: 'threatMate', text: t('amenaza mate'), plies: 1 }
  if (moverSafe) {
    const targets = attackTargets(after, m.to)
    if (targets.length >= 2) return { kind: 'fork', text: t('ataca a la vez {a} y {b}', { a: THE_PIECE[targets[0].type], b: THE_PIECE[targets[1].type] }), plies: 1 }
    const open = discovered(before, m, after)
    if (open) return { kind: 'discover', text: t('abre el ataque contra {piece} de {sq}', { piece: THE_PIECE[open.type], sq: open.square }), plies: 1 }
    const hit = pass
      ?.moves({ verbose: true })
      .filter((c) => c.from === m.to && c.captured && VALUE[c.captured] >= 3 && seeGain(pass, c.to) >= 2)
      .sort((x, y) => VALUE[y.captured!] - VALUE[x.captured!])[0]
    if (hit) return { kind: 'attack', text: t('ataca {piece} de {sq}', { piece: THE_PIECE[hit.captured!], sq: hit.to }), plies: 1 }
  }
  const them = other(me)
  // Tres jaques seguidos o casi: el ataque es al rey.
  if (after.isCheck() && checks >= 3) return { kind: 'checks', text: t('ataca al rey con varios jaques'), plies: 5 }
  if (stopsMate(before, after)) return { kind: 'stopMate', text: t('evita un mate'), plies: 1 }
  const pin = moverSafe ? pinsOn(after, them).find((p) => p.by.square === m.to && !pinsOn(before, them).some((x) => x.pinned.square === p.pinned.square)) : undefined
  if (pin) return { kind: 'pin', text: t('clava {piece} de {sq}', { piece: THE_PIECE[pin.pinned.type], sq: pin.pinned.square }), plies: 1 }
  if (m.isKingsideCastle() || m.isQueensideCastle()) return { kind: 'castle', text: t('enroca y resguarda el rey'), plies: 1 }
  if (m.piece === 'p' && !m.captured && rankFor(m.to, me) >= 5 && passedPawns(after, me).includes(m.to))
    return { kind: 'passed', text: t('avanza el peón pasado'), plies: 1 }
  const trade = evenTrade(fen, pv[0], pv.slice(1))
  if (trade?.gave === 'q' && material(before, me) - material(before, them) >= 2) return { kind: 'simplify', text: t('cambia las damas con ventaja de material'), plies: 2 }
  if (trade) return { kind: 'trade', text: t('cambia {a} por {b}', { a: PIECE_NAME[trade.gave], b: PIECE_NAME[trade.took] }), plies: 2 }
  if (moverSafe && pass && !m.captured) {
    // Un peón que ahora se puede ganar y antes no.
    const idle = before.isCheck() ? null : before
    const prey = pass.moves({ verbose: true }).find((c) => c.from === m.to && c.captured === 'p' && !c.isEnPassant() && seeGain(pass, c.to) >= 1 && idle && seeGain(idle, c.to) === 0)
    if (prey) return { kind: 'pawn', text: t('ataca {piece} de {sq}', { piece: THE_PIECE.p, sq: prey.to }), plies: 1 }
  }
  const home = me === 'w' ? '1' : '8'
  if ((m.piece === 'n' || m.piece === 'b') && !m.captured && m.from[1] === home && m.to[1] !== home && Number(fen.split(' ')[5]) <= 12)
    return { kind: 'develop', text: t('desarrolla {piece}', { piece: THE_PIECE[m.piece] }), plies: 1 }
  if (m.piece === 'r' && !m.captured && m.from[0] !== m.to[0] && !after.board().flat().some((p) => p && p.type === 'p' && p.square[0] === m.to[0]))
    return { kind: 'file', text: t('lleva la torre a una columna abierta'), plies: 1 }
  // En un cambio la pieza se recaptura, pero no se pierde nada: aún se puede decir qué deja.
  if (!moverSafe) return m.captured && seeGain(after, m.to) <= VALUE[m.captured] ? firstFact(before, m, after, pv) : null
  if (m.piece === 'r' && rankFor(m.to, me) === 7 && rankFor(m.from, me) !== 7) return { kind: 'seventh', text: t('mete la torre en la séptima fila'), plies: 1 }
  if (m.piece === 'p' && !m.captured) {
    // Un peón que ataca a otro peón (o a una pieza): la ruptura.
    const target = after.board().flat().find((p) => p && p.color === them && p.type !== 'k' && after.attackers(p.square, me).includes(m.to))
    if (target) return { kind: 'break', text: t('ataca {piece} de {sq} con un peón', { piece: THE_PIECE[target.type], sq: target.square }), plies: 1 }
    const king = before.board().flat().find((p) => p && p.type === 'k' && p.color === me)!.square
    const stuck = nullMove(after.fen())
    if (stuck && !before.isCheck() && rankFor(king, me) === 1 && !'de'.includes(king[0]) && distance(king, m.from) === 1 && !before.moves({ square: king }).length && stuck.moves({ square: king }).length)
      return { kind: 'luft', text: t('da una salida al rey'), plies: 1 }
  }
  if (m.piece === 'n' && toCenter(m.to) === 0 && toCenter(m.from) > 0 && (m.captured || !isOutpost(after, m.to, me))) return { kind: 'center', text: t('lleva el caballo al centro'), plies: 1 }
  if (m.piece === 'k' && !before.isCheck() && heavy(before) <= 20) {
    const pawn = passedPawns(before, them).find((sq) => distance(m.to, sq) < distance(m.from, sq))
    if (pawn) return { kind: 'king', text: t('acerca el rey al peón pasado de {sq}', { sq: pawn }), plies: 1 }
    if (toCenter(m.to) < toCenter(m.from)) return { kind: 'king', text: t('acerca el rey al centro'), plies: 1 }
  }
  return firstFact(before, m, after, pv)
}

/**
 * Lo que la mejor jugada evita y la hecha permite: la respuesta que el motor da a la hecha (`reply`) ya no se puede jugar
 * bien tras la mejor, o un peón que se quedaba en prise queda protegido. También, si la diferencia es qué se come o con qué. Null si no se puede comprobar.
 */
export function preventIdea(fen: string, best: string, uci: string, reply?: string): Idea | null {
  const before = new Chess(fen)
  const me = before.turn()
  const good = new Chess(fen)
  const bad = new Chess(fen)
  const m = playUci(good, best)
  const played = playUci(bad, uci)
  if (!m || !played) return null
  // Las dos comen en la misma casilla, pero con otra pieza.
  if (m.captured && played.captured && m.to === played.to && m.piece !== played.piece) return { kind: 'taker', text: t('come con {piece}', { piece: THE_PIECE[m.piece] }), plies: 1 }
  // Había algo que comer ya, y la jugada hecha no come nada.
  const take: Idea | null = m.captured && !m.isEnPassant() && !played.captured && seeGain(before, m.to) >= 1 && seeGain(good, m.to) < VALUE[m.captured] ? { kind: 'take', text: t('come ya {piece} de {sq}', { piece: THE_PIECE[m.captured], sq: m.to }), plies: 1 } : null
  if (take || good.isCheck() || before.isCheck()) return take
  if (reply) {
    const afterBad = new Chess(bad.fen())
    const r = playUci(afterBad, reply)
    const again = r && new Chess(good.fen())
    const same = again && playUci(again, reply)
    // Se compara el riesgo de la pieza que llega a esa casilla: solo cuenta si antes iba bien y ahora se pierde.
    if (r && same && same.piece === r.piece && same.captured === r.captured && !afterBad.isCheck() && seeGain(afterBad, r.to) === 0) {
      const gain = seeGain(again, r.to) - (r.captured ? VALUE[r.captured] : 0)
      if (gain >= 1 && again.attackers(r.to, me).includes(m.to)) return { kind: 'prevent', text: t('evita {move}', { move: numberedLine(bad.fen(), [reply], 1) }), plies: 1 }
    }
  }
  const pawn = enPrise(before, me).find((p) => p.type === 'p' && p.sq !== m.from && good.get(p.sq)?.type === 'p' && !enPrise(good, me).some((x) => x.sq === p.sq) && enPrise(bad, me).some((x) => x.sq === p.sq))
  return pawn ? { kind: 'defend', text: t('protege {piece} de {sq}', { piece: THE_PIECE.p, sq: pawn.sq }), plies: 1 } : null
}
