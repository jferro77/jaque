import { Chess, type Move, type PieceSymbol, type Square } from './chessjs.ts'
import { attackTargets, enPrise, hasMateIn1, material, nullMove, numberedLine, seeGain, THE_PIECE, VALUE } from './review.ts'
import { moveIdea, type Idea, type IdeaKind } from './moveWhy.ts'
import { playUci } from './chess.ts'
import { fileOf, passedPawns, pawnFlaws, pawnsOf, pieces, rankFor, shield } from './posCause.ts'
import { t } from '../i18n/index.ts'

/**
 * El fondo de las jugadas tranquilas: qué cambian en la posición (casillas, columnas, peones, rey) y qué plan sigue en la línea del
 * motor. Cada rasgo se comprueba comparando el tablero de antes y el de después; si no hay ninguno, no se dice nada.
 */

type Color = 'w' | 'b'
const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
const FILES = 'abcdefgh'
const fact = (kind: IdeaKind, text: string): Idea => ({ kind, text, plies: 1 })

/** ¿Se ven dos casillas de la misma fila o columna, sin nada en medio? */
function sees(chess: Chess, a: Square, b: Square): boolean {
  if (a === b || (a[0] !== b[0] && a[1] !== b[1])) return false
  const df = Math.sign(fileOf(b) - fileOf(a))
  const dr = Math.sign(Number(b[1]) - Number(a[1]))
  for (let f = fileOf(a) + df, r = Number(a[1]) + dr; FILES[f] + r !== b; f += df, r += dr) if (chess.get((FILES[f] + r) as Square)) return false
  return true
}

const rooks = (chess: Chess, c: Color) => pieces(chess).filter((p) => p.type === 'r' && p.color === c)
const kingOf = (chess: Chess, c: Color) => pieces(chess).find((p) => p.type === 'k' && p.color === c)!.square
/** ¿Aguanta en su casilla la pieza que acaba de llegar? `gained`: lo que comió al llegar. */
const holds = (chess: Chess, m: Move) => seeGain(chess, m.to) - (m.captured ? VALUE[m.captured] : 0) <= 0

/** Una casilla avanzada con el apoyo de un peón, de la que ningún peón contrario puede echar a la pieza. */
export function isOutpost(chess: Chess, sq: Square, c: Color): boolean {
  const rank = rankFor(sq, c)
  if (rank < 4 || rank > 6) return false
  return (
    pawnsOf(chess, c).some((p) => Math.abs(fileOf(p.square) - fileOf(sq)) === 1 && rankFor(p.square, c) === rank - 1) &&
    !pawnsOf(chess, other(c)).some((p) => Math.abs(fileOf(p.square) - fileOf(sq)) === 1 && rankFor(p.square, c) > rank)
  )
}

/** Dobles ataques de caballo o de peón que puede hacer el bando al que le toca. */
function forkMoves(pos: Chess): Move[] {
  const c = pos.turn()
  const squares = pieces(pos).filter((p) => p.color === c && (p.type === 'n' || (p.type === 'p' && rankFor(p.square, c) >= 3)))
  return squares.flatMap((p) => pos.moves({ square: p.square, verbose: true })).filter((x) => {
    if (x.captured || x.promotion) return false
    pos.move(x)
    const ok = seeGain(pos, x.to) === 0 && attackTargets(pos, x.to).length >= 2
    pos.undo()
    return ok
  })
}

/** El rival amenazaba mate en una y ya no. `before`: le toca a quien juega. */
export function stopsMate(before: Chess, after: Chess): boolean {
  const idle = nullMove(before.fen())
  return !!idle && hasMateIn1(idle) && !hasMateIn1(after)
}

const OFFER: Partial<Record<PieceSymbol, string>> = { q: t('propone cambiar las damas'), r: t('propone cambiar las torres'), b: t('propone cambiar los alfiles'), n: t('propone cambiar los caballos') }

/**
 * Lo que consigue una jugada tranquila, de lo más importante a lo menos. `m` va de `before` a `after`, y la pieza no se puede
 * ganar en su casilla; `line`: la línea entera, para saber si un peón o una pieza se recapturan. Va de una en una: casi siempre basta la primera.
 */
export function* quietFacts(before: Chess, m: Move, after: Chess, line: string[]): Generator<Idea> {
  const me = m.color
  const them = other(me)
  const wasCheck = before.isCheck()
  /** Le toca al rival antes de la jugada (como si se pasara) y a uno mismo después. */
  const idle = wasCheck ? null : nullMove(before.fen())
  const again = nullMove(after.fen())
  const pawnMove = m.piece === 'p'
  const attacksNew = (sq: Square) => after.attackers(sq, me).includes(m.to) && !before.attackers(sq, me).includes(m.from)

  if (wasCheck) {
    if (m.captured) yield fact('escape', t('come la pieza que daba jaque'))
    else if (m.piece === 'k') yield fact('escape', t('saca el rey del jaque'))
    else yield fact('escape', t('tapa el jaque con {piece}', { piece: THE_PIECE[m.piece] }))
  }

  if (idle) {
    // Un peón que se podía perder y ya no.
    const pawn = enPrise(before, me).find((p) => p.type === 'p' && !enPrise(after, me).some((x) => x.sq === (p.sq === m.from ? m.to : p.sq)))
    if (pawn && pawn.sq === m.from && !m.captured) yield fact('save', t('pone a salvo {piece}', { piece: THE_PIECE.p }))
    else if (pawn && pawn.sq !== m.from && after.get(pawn.sq)?.color === me) yield fact('defend', t('protege {piece} de {sq}', { piece: THE_PIECE.p, sq: pawn.sq }))
    const fork = forkMoves(idle)[0]
    if (fork && !forkMoves(after).length) yield fact('stopFork', t('evita el doble ataque en {sq}', { sq: fork.to }))
  }

  // Un pasado nuevo, y que no se pueda comer ya.
  const old = passedPawns(before, me)
  if (passedPawns(after, me).some((sq) => !old.includes(sq === m.to ? m.from : sq) && seeGain(after, sq) === 0)) yield fact('passed', t('consigue un peón pasado'))
  if (!pawnMove) {
    const front = passedPawns(after, them).find((sq) => sq[0] === m.to[0] && rankFor(m.to, them) === rankFor(sq, them) + 1)
    if (front && rankFor(front, them) >= 4) yield fact('blockade', t('bloquea el peón pasado de {sq}', { sq: front }))
  }
  if (m.piece === 'n' && !m.captured && isOutpost(after, m.to, me)) yield fact('outpost', t('planta el caballo en {sq}, donde ningún peón lo puede echar', { sq: m.to }))

  if (m.captured) {
    const reply = line[1] ? playUci(new Chess(after.fen()), line[1]) : null
    const taken = reply?.to === m.to && !!reply.captured
    if (pawnMove && m.captured === 'p' && taken) yield fact('swap', t('cambia peones en {sq}', { sq: m.to }))
    if (taken) {
      // El peón que recaptura queda doblado, o deja otro aislado.
      const end = new Chess(after.fen())
      playUci(end, line[1])
      const was = pawnFlaws(before, them)
      const now = pawnFlaws(end, them)
      const doubled = now.doubled.find((f) => !was.doubled.includes(f))
      const isolated = now.isolated.find((f) => !was.isolated.includes(f))
      if (reply.piece === 'p' && doubled) yield fact('damage', t('dobla los peones de la columna {file}', { file: doubled }))
      else if (reply.piece === 'p' && isolated) yield fact('damage', t('deja un peón aislado en la columna {file}', { file: isolated }))
      if (!pawnMove && m.piece !== 'q' && VALUE[m.piece] === VALUE[m.captured] && material(before, me) - material(before, them) >= 3) yield fact('simplify', t('simplifica con más material'))
      // La pieza desaparece del tablero: lo que ataque o defienda desde ahí ya no cuenta.
      return
    } else if (!wasCheck) yield fact('capture', t('come {piece} de {sq}', { piece: THE_PIECE[m.captured], sq: m.to }))
  }

  if (m.piece === 'r') {
    const mate = rooks(after, me).find((r) => r.square !== m.to && r.square[0] === m.to[0] && sees(after, r.square, m.to))
    if (mate && m.from[0] !== m.to[0]) yield fact('double', t('dobla las torres en la columna {file}', { file: m.to[0] }))
    const runner = passedPawns(after, me).find((sq) => sq[0] === m.to[0] && rankFor(sq, me) > rankFor(m.to, me) && sees(after, m.to, sq))
    if (runner && m.from[0] !== m.to[0]) yield fact('behind', t('apoya desde atrás el peón pasado de {sq}', { sq: runner }))
    const half = !pawnsOf(after, me).some((p) => p.square[0] === m.to[0]) && pawnsOf(after, them).find((p) => p.square[0] === m.to[0] && after.attackers(p.square, me).includes(m.to))
    if (half && m.from[0] !== m.to[0]) yield fact('file', t('presiona el peón de {sq} por la columna semiabierta', { sq: half.square }))
  }

  if (again && idle) {
    const castles = (pos: Chess) => pos.moves({ square: kingOf(pos, me) }).some((x) => x.startsWith('O-O'))
    if (m.piece !== 'k' && !castles(before) && castles(again)) yield fact('ready', t('deja libre el enroque'))
  }
  if (pawnMove && !m.captured && ['d4', 'e4', 'd5', 'e5'].includes(m.to) && Number(before.fen().split(' ')[5]) <= 12) yield fact('center', t('ocupa el centro con un peón'))

  if (pawnMove && idle && again) {
    // Casilla que el peón le quita a un caballo o a un alfil: antes podían ir sin perderse.
    const minor = pieces(idle).filter((p) => p.color === them && (p.type === 'n' || p.type === 'b'))
    const denied = minor.flatMap((p) => idle.moves({ square: p.square, verbose: true })).find((x) => {
      if (x.captured || rankFor(x.to, me) > 5 || rankFor(x.to, them) <= rankFor(x.from, them) || !after.attackers(x.to, me).includes(m.to)) return false
      const try_ = (pos: Chess) => {
        const c = new Chess(pos.fen())
        const y = playUci(c, x.from + x.to)
        return y ? seeGain(c, x.to) : null
      }
      const now = try_(after)
      return try_(idle) === 0 && now !== null && now >= 2
    })
    if (denied) yield fact('deny', t('no deja que {piece} vaya a {sq}', { piece: THE_PIECE[denied.piece], sq: denied.to }))
  }

  if (m.piece === 'k' && !wasCheck) {
    const foe = kingOf(after, them)
    const onlyPawns = pieces(after).every((p) => 'pk'.includes(p.type))
    const [df, dr] = [Math.abs(fileOf(foe) - fileOf(m.to)), Math.abs(Number(foe[1]) - Number(m.to[1]))]
    if (onlyPawns && ((df === 0 && dr === 2) || (df === 2 && dr === 0))) yield fact('opposition', t('gana la oposición'))
    const queen = pieces(after).some((p) => p.type === 'q' && p.color === them)
    if (queen && shield(after, me) > shield(before, me)) yield fact('shelter', t('lleva el rey detrás de sus peones'))
  }

  if (again) {
    const count = (pos: Chess, sq: Square) => pos.moves({ square: sq }).length
    // Un peón (o una pieza) que se aparta y abre paso a otra.
    if (!wasCheck) {
      const freed = pieces(after).sort((x, y) => VALUE[x.type] - VALUE[y.type]).find((p) => p.color === me && 'bq'.includes(p.type) && p.square !== m.to && count(before, p.square) <= 1 && count(again, p.square) >= 3)
      if (freed) yield fact('open', t('abre paso {piece}', { piece: freed.type === 'b' ? t('al alfil de {sq}', { sq: freed.square }) : t('a la dama') }))
    }
    // Atacar algo defendido solo «presiona» si hay tantos atacantes como defensores.
    const target = pieces(after)
      .filter((p) => p.color === them && p.type !== 'k' && attacksNew(p.square) && after.attackers(p.square, me).length >= Math.max(1, after.attackers(p.square, them).length))
      .sort((x, y) => VALUE[y.type] - VALUE[x.type])[0]
    if (target && !pawnMove && target.type === m.piece && VALUE[m.piece] >= 3) yield fact('offer', OFFER[m.piece]!)
    else if (target && !pawnMove) yield fact('press', t('presiona {piece} de {sq}', { piece: THE_PIECE[target.type], sq: target.square }))
    const connected = (pos: Chess) => {
      const [a, b] = rooks(pos, me)
      return !!b && rankFor(a.square, me) === 1 && rankFor(b.square, me) === 1 && sees(pos, a.square, b.square)
    }
    if (m.piece !== 'r' && connected(after) && !connected(before)) yield fact('connect', t('conecta las torres'))
    if (!wasCheck && 'nbrq'.includes(m.piece) && !m.captured) {
      const [a, b] = [count(before, m.from), count(again, m.to)]
      if (b - a >= 4) yield fact('active', t('activa {piece}: pasa de {a} a {b} casillas', { piece: THE_PIECE[m.piece], a, b }))
    }
    const guarded = pieces(after)
      .filter((p) => p.color === me && p.square !== m.to && p.type !== 'k' && attacksNew(p.square) && after.attackers(p.square, them).length > 0 && after.attackers(p.square, me).length <= after.attackers(p.square, them).length)
      .sort((x, y) => VALUE[y.type] - VALUE[x.type])[0]
    if (guarded) yield fact('guard', t('refuerza {piece} de {sq}', { piece: THE_PIECE[guarded.type], sq: guarded.square }))
  }
  if (pawnMove && !m.captured && rankFor(m.to, me) === 5 && after.attackers(m.to, me).length > 0) yield fact('space', t('gana espacio'))
  if (after.isCheck() && !after.isCheckmate()) {
    const replies = after.moves({ verbose: true })
    if (replies.length === 1) yield fact('check', t('da jaque y solo deja una respuesta'))
    else if (replies.every((x) => x.piece === 'k')) yield fact('check', t('da jaque y obliga al rey a moverse'))
  }
}

/** Rasgos que se pueden añadir a otra idea («desarrolla el caballo y deja libre el enroque»). */
const EXTRAS: IdeaKind[] = ['stopFork', 'defend', 'passed', 'blockade', 'outpost', 'damage', 'simplify', 'ready', 'center', 'deny', 'open', 'press', 'connect', 'double', 'behind']

/** Otra cosa que hace la misma jugada, además de `idea`; null si no hay ninguna que merezca decirse. */
export function extraFact(fen: string, pv: string[], idea: Idea): Idea | null {
  const before = new Chess(fen)
  const after = new Chess(fen)
  const m = pv[0] ? playUci(after, pv[0]) : null
  if (!m || after.isGameOver() || !holds(after, m)) return null
  for (const f of quietFacts(before, m, after, pv)) if (EXTRAS.includes(f.kind) && f.kind !== idea.kind && !related(f, idea)) return f
  return null
}
/** Dos formas de decir lo mismo: la misma casilla, o el mismo ataque. */
const related = (a: Idea, b: Idea) => {
  const squares = (x: Idea): string[] => x.text.match(/\b[a-h][1-8]\b/g) ?? []
  return squares(a).some((s) => squares(b).includes(s))
}

export interface PlanStep {
  /** Con su número: «13. O-O». */
  move: string
  uci: string
  idea: Idea
  /** Jugada del rival de la que depende («12… Ae7»): sin ella, el paso no vale. */
  after?: string
}

/** Ideas que son un objetivo y no una reacción a lo que hace el rival. */
const GOALS: IdeaKind[] = [
  'mate', 'win', 'promote', 'threatMate', 'fork', 'attack', 'discover', 'pin', 'castle', 'passed', 'trade', 'simplify', 'develop', 'file', 'break', 'center', 'king', 'seventh', 'pawn', 'checks',
  'blockade', 'outpost', 'double', 'behind', 'press', 'connect', 'active', 'ready', 'shelter', 'opposition', 'space', 'swap', 'open', 'offer',
]
/** Dependen de toda la línea: solo valen si el rival contesta así. */
const BY_LINE: IdeaKind[] = ['mate', 'win', 'promote', 'trade', 'swap', 'checks', 'simplify']

/**
 * El plan que sigue a la jugada `uci`: las dos jugadas siguientes del mismo bando en la línea del motor, con lo que consigue cada una.
 * Un paso sale sin condición solo si se podría jugar igual, y para lo mismo, aunque el rival pasara; si no, va con la respuesta de la que depende.
 */
export function planAfter(fen: string, uci: string, replyPv: string[], skip: string[] = []): PlanStep[] {
  const chess = new Chess(fen)
  if (!playUci(chess, uci)) return []
  const free = nullMove(chess.fen())
  const line = replyPv
  const said = new Set(skip)
  const steps: PlanStep[] = []
  const start = chess.fen()
  for (let i = 0; i + 1 < line.length && i <= 2; i += 2) {
    const reply = playUci(chess, line[i])
    if (!reply) break
    const pos = chess.fen()
    const own = playUci(chess, line[i + 1])
    if (!own) break
    const idea = moveIdea(pos, line.slice(i + 1), reply.captured ? reply.to : undefined)
    if (!idea || !GOALS.includes(idea.kind) || said.has(idea.text)) continue
    const move = numberedLine(pos, [line[i + 1]], 1)
    let alone = false
    if (free && !BY_LINE.includes(idea.kind)) {
      const same = moveIdea(free.fen(), [line[i + 1]])
      alone = same?.text === idea.text
    }
    if (!alone && i > 0) continue
    said.add(idea.text)
    steps.push({ move, uci: line[i + 1], idea, ...(alone ? {} : { after: numberedLine(start, [line[0]], 1) }) })
    // Tras un paso condicionado, el siguiente también lo estaría.
    if (!alone) break
  }
  return steps
}

/** «Plan: 13. O-O, enroca y resguarda el rey; y 14. f4, …» o «Si 12… Ae7, sigue 13. Cd5: ataca la dama de c7». */
export function planText(steps: PlanStep[]): string {
  if (!steps.length) return ''
  const [a, b] = steps
  if (a.after) return t('Si {reply}, sigue {move}: {idea}.', { reply: a.after, move: a.move, idea: a.idea.text })
  return b && !b.after ? t('Plan: {a}: {ideaA}; y {b}: {ideaB}.', { a: a.move, ideaA: a.idea.text, b: b.move, ideaB: b.idea.text }) : t('Plan: {move}: {idea}.', { move: a.move, idea: a.idea.text })
}
