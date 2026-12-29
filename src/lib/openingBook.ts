import type { Color } from './chess.ts'
import { Chess } from './chessjs.ts'
import type { MoveTuple } from './explorer.ts'
import { guideTurn, prefix, sansOf, startsOf, type Guide, type GuideLine, type GuideStats, type GuideTrap } from './guide.ts'
import { cardHealth, healthTone } from './memory.ts'
import { fenKey, SLOT_COLOR, type RepLine, type RepOption } from './repertoire.ts'
import type { SrsCard } from './srs.ts'
import type { ImportedGame } from './types.ts'

/**
 * Practicar y mantener una apertura (docs/plan-aperturas.md, propuestas 11, 12 y 13), sin pantalla: qué dominas ya, con qué te
 * puede sorprender el rival y dónde te saliste en tus partidas. Vale para las guías y para los repertorios del curso.
 * Todo va por posición, no por orden de jugadas.
 */

const START = new Chess().fen()
const normSan = (s: string) => s.replace(/[+#]/g, '')

// ── El libro de una apertura ───────────────────────────────────────────────────────────────────────────────────

/**
 * Nombre de una línea de repertorio en inglés. Los del curso están en español («3…Cf6: Dos Caballos»), así que se
 * queda con sus jugadas, en inglés («3…Nf6»); null si no lleva ninguna.
 */
export function englishLineName(name: string): string | null {
  const moves = name.match(/\d+(?:\.|…)[A-Za-z][\w-]*/g)
  return moves && moves.map((m) => m.replace(/(?<=[.…=])[RDTAC](?=[a-h1-8x]|$)/g, (c) => ({ R: 'K', D: 'Q', T: 'R', A: 'B', C: 'N' })[c]!)).join(' ')
}

/** Un repertorio del curso con la forma de una guía: así se juega con las mismas pantallas. */
export function repAsGuide(rep: Omit<RepOption, 'lines'> & { lines: (RepLine & { id?: string })[] }): Guide {
  const lines: GuideLine[] = []
  for (const [i, l] of rep.lines.entries()) {
    // La respuesta que da nombre a la línea: la primera jugada que no está en ninguna de las anteriores.
    const sans = sansOf(l.san)
    const common = (o: string) => {
      const other = sansOf(o)
      const k = sans.findIndex((s, j) => s !== other[j])
      return k < 0 ? sans.length : k
    }
    lines.push({ id: l.id ?? String(i), depth: 1, group: 'rep', name: l.name, san: l.san, from: Math.max(0, ...lines.map((o) => common(o.san))) })
  }
  const notes = Object.fromEntries(Object.entries(rep.notes ?? {}).map(([k, text]) => [k, { text }]))
  return { id: rep.id, repId: rep.id, name: rep.name, eco: rep.eco, color: SLOT_COLOR[rep.slot], start: '', lead: rep.idea, honest: '', groups: [], lines, notes, plans: [], avoid: [] }
}

export interface BookMove {
  san: string
  /** Línea que la enseña y media jugada. */
  line: GuideLine
  ply: number
}

export interface Book {
  guide: Guide
  color: Color
  /** Tu jugada en cada posición (`fenKey`). */
  moves: Map<string, BookMove>
  /** Posiciones que contestan las líneas añadidas por el usuario y no la guía: ahí no hay nada que enseñar. */
  extra: Set<string>
  /** Otras que también valen. */
  also: Map<string, Set<string>>
  /** Los cebos de tus trampas, por posición: jugarlos no es salirse. */
  baits: Map<string, GuideTrap[]>
  /** Posiciones de camino a la apertura: jugar ahí otra cosa es elegir otra apertura, no salirse de esta. */
  way: Set<string>
  /** Posiciones a las que se llega con las jugadas que definen la apertura. */
  roots: Set<string>
  /** Medias jugadas de la línea más larga. */
  plies: number
}

/** Posiciones de las líneas ya recorridas (jugadas → clave): casi todas comparten el principio. */
const walked = new Map<string, string>()

/** Recorre unas jugadas; `each` recibe la posición anterior y la jugada. Devuelve la posición final. */
function walk(san: string, each: (key: string, san: string, ply: number) => void): string {
  const sans = sansOf(san)
  let chess: Chess | null = null
  let path = ''
  let key = fenKey(START)
  for (const [i, s] of sans.entries()) {
    each(key, s, i)
    path += ` ${s}`
    let next = walked.get(path)
    if (!next) {
      if (!chess) {
        chess = new Chess()
        for (const m of sans.slice(0, i)) chess.move(m)
      }
      chess.move(s)
      next = fenKey(chess.fen())
      walked.set(path, next)
    } else chess?.move(s)
    key = next
  }
  return key
}

/** `starts`: las jugadas que definen la apertura, en todos sus órdenes. `extra`: respuestas que ha añadido el usuario (SAN). */
export function openingBook(guide: Guide, starts: string[] = startsOf(guide), extra: string[] = []): Book {
  const book: Book = { guide, color: guide.color, moves: new Map(), extra: new Set(), also: new Map(), baits: new Map(), way: new Set(), roots: new Set(), plies: 0 }
  // Sin nada escrito, lo que comparten todas las líneas.
  const first = sansOf(guide.lines[0].san)
  let shared = first.findIndex((s, i) => guide.lines.some((l) => sansOf(l.san)[i] !== s))
  if (shared < 0) shared = first.length
  for (const s of starts.some(Boolean) ? starts : [first.slice(0, shared).join(' ')]) book.roots.add(walk(s, (key) => book.way.add(key)))
  for (const line of guide.lines) {
    book.plies = Math.max(book.plies, sansOf(line.san).length)
    walk(line.san, (key, san, ply) => {
      if (guideTurn(guide.color, ply) && !book.moves.has(key)) book.moves.set(key, { san, line, ply })
      for (const a of line.also?.[prefix(line.san, ply)] ?? []) book.also.set(key, (book.also.get(key) ?? new Set()).add(normSan(a)))
    })
  }
  for (const trap of guide.traps ?? []) {
    if (trap.theirs) continue
    const key = walk(trap.after, () => {})
    book.baits.set(key, [...(book.baits.get(key) ?? []), trap])
  }
  for (const san of extra) walk(san, (key, _san, ply) => guideTurn(guide.color, ply) && !book.moves.has(key) && book.extra.add(key))
  return book
}

// ── Lo que ya dominas ──────────────────────────────────────────────────────────────────────────────────────────

/** `solid`: la recuerdas de un día para otro. `weak`: aprendida, pero toca repasarla o aún no se ha asentado. `new`: sin ver. */
export type Mastery = 'solid' | 'weak' | 'new'

/** Días de recuerdo que FSRS da a una jugada bien contestada en dos días distintos; repetirla el mismo día no llega. */
export const SOLID_DAYS = 7

type Card = Pick<SrsCard, 'card' | 'due'>

/** Cómo llevas una línea. `cards`: las suyas; `need`: cuántas jugadas tuyas se repasan en ella. */
export function lineMastery(cards: Card[], need: number, now = Date.now()): { state: Mastery; health: number } {
  if (!cards.length || cards.length < need) return { state: 'new', health: 0 }
  const health = Math.min(...cards.map((c) => cardHealth(c, now)))
  const settled = cards.every((c) => c.card.reps >= 2 && c.card.stability >= SOLID_DAYS)
  return { state: settled && healthTone(health) === 'fresh' ? 'solid' : 'weak', health }
}

/** Jugadas tuyas que se repasan en una línea. En una guía, las de antes de la respuesta ya se repasan en la principal. */
export const reviewedPlies = (color: Color, line: Pick<GuideLine, 'san' | 'from'>, all: boolean): number[] =>
  sansOf(line.san)
    .map((_, i) => i)
    .filter((i) => guideTurn(color, i) && (all || i >= line.from))

/** La que toca: primero la más floja; si no hay, la siguiente sin ver. */
export function nextLine<T extends { state: Mastery; health: number }>(lines: T[]): T | undefined {
  const weak = lines.filter((l) => l.state === 'weak').sort((a, b) => a.health - b.health)
  return weak[0] ?? lines.find((l) => l.state === 'new')
}

// ── El rival se sale del guion ─────────────────────────────────────────────────────────────────────────────────

/** Qué responden las personas en cada posición (`fenKey`): [jugada sin jaques, partidas]. */
export type Replies = Map<string, [string, number][]>

/** De las frecuencias de una guía, sumando los órdenes de jugadas que llegan a lo mismo. */
export function guideReplies(stats: GuideStats): Replies {
  const out: Replies = new Map()
  for (const [san, p] of Object.entries(stats.pos)) {
    const key = walk(san, () => {})
    const at = new Map(out.get(key))
    for (const [m, n] of p.moves) at.set(m, (at.get(m) ?? 0) + n)
    out.set(key, [...at])
  }
  return out
}

/** De las estadísticas de los repertorios, solo las posiciones de este. */
export function explorerReplies(book: Book, pos: Record<string, MoveTuple[]>): Replies {
  const out: Replies = new Map()
  for (const l of book.guide.lines)
    walk(l.san, (key, _san, ply) => {
      if (!guideTurn(book.color, ply) && pos[key]) out.set(key, pos[key].map(([m, n]) => [m, n]))
    })
  return out
}

export interface Surprise {
  /** `s:<jugadas>`: con ella se apunta que ya ha salido. */
  key: string
  /** Jugadas hasta la posición, sin la del rival. */
  before: string
  reply: string
  /** Línea conocida por la que se llega. */
  path: GuideLine
  /** De cada 100 rivales, cuántos la juegan, y con cuántas partidas se sabe. */
  pct: number
  of: number
  /** Línea que ya la contesta; sin ella, está fuera del guion. */
  line?: GuideLine
}

/** Con menos partidas de esa jugada no se sabe si es natural o un despiste. */
const MIN_GAMES = 5
/** Posición con muy pocas partidas: el porcentaje no dice nada. */
const MIN_AT = 20

/**
 * Con qué te puede salir el rival, desde las líneas que conoces (`known`): lo que juega la gente en esas posiciones, esté
 * o no contestado. No cuenta su primera jugada: ahí aún no hay apertura.
 */
export function surprises(book: Book, replies: Replies, known: GuideLine[]): Surprise[] {
  const out = new Map<string, Surprise>()
  const seen = new Set<string>()
  const lines = book.guide.lines.map((line) => ({ line, sans: normSan(line.san) + ' ' }))
  /** La línea que contesta a eso; mejor, la que lleva su nombre. */
  const answers = (before: string, reply: string) => {
    const start = `${normSan(before)} ${reply} `
    const found = lines.filter((l) => l.sans.startsWith(start))
    return (found.find((l) => l.line.from === sansOf(before).length) ?? found[0])?.line
  }
  for (const l of known)
    walk(l.san, (key, _san, ply) => {
      if (guideTurn(book.color, ply) || ply < 2 || seen.has(key)) return
      seen.add(key)
      const at = replies.get(key) ?? []
      const of = at.reduce((a, [, n]) => a + n, 0)
      if (of < MIN_AT) return
      const before = prefix(l.san, ply)
      for (const [reply, n] of at) {
        if (n < MIN_GAMES) continue
        const c = new Chess(`${key} 0 1`)
        let after: string
        try {
          c.move(reply)
          after = fenKey(c.fen())
        } catch {
          continue // una jugada mal escrita en los datos
        }
        if (c.isGameOver() || book.extra.has(after)) continue
        const line = answers(before, reply)
        // Contestada, pero por otro orden de jugadas: ya saldrá por el suyo.
        if (!line && book.moves.has(after)) continue
        const s: Surprise = { key: `s:${before} ${reply}`, before, reply, path: l, pct: Math.round((100 * n) / of), of, ...(line && { line }) }
        out.set(s.key, s)
      }
    })
  return [...out.values()]
}

/**
 * La siguiente sorpresa. Pesa lo que se juega, pero suavizado para que también salga lo raro; lo que está fuera del guion
 * y lo que aún no ha salido, más; lo que ya dominas, menos.
 */
export function pickSurprise(list: Surprise[], opts: { seen: (key: string) => boolean; state: (line: GuideLine) => Mastery; avoid?: ReadonlySet<string>; rnd?: () => number }): Surprise | undefined {
  const left = list.filter((s) => !opts.avoid?.has(s.key))
  const weight = (s: Surprise) => {
    const kind = !s.line ? 3 : { new: 1.5, weak: 1.5, solid: 0.5 }[opts.state(s.line)]
    return Math.sqrt(Math.max(1, s.pct)) * kind * (opts.seen(s.key) ? 0.2 : 1)
  }
  let r = (opts.rnd ?? Math.random)() * left.reduce((a, s) => a + weight(s), 0)
  for (const s of left) if ((r -= weight(s)) < 0) return s
  return left.at(-1)
}

// ── Tus partidas ───────────────────────────────────────────────────────────────────────────────────────────────

type GameLike = Pick<ImportedGame, 'id' | 'moves' | 'userColor' | 'startFen' | 'playedAt'>

export interface Slip {
  /** Posición (`fenKey`). */
  at: string
  /** Media jugada de la partida. */
  ply: number
  played: string
  move: BookMove
}

/** Una trampa de la guía puesta en una partida. */
export interface TrapHit {
  trap: GuideTrap
  /** Media jugada del cebo. */
  ply: number
  /** El rival picó. */
  fell: boolean
}

export const trapHit = (trap: GuideTrap, moves: string[], ply: number): TrapHit => ({
  trap,
  ply,
  fell: sansOf(trap.fall).slice(0, (trap.miss ?? 0) + 1).every((san, i) => normSan(moves[ply + 1 + i] ?? '') === normSan(san)),
})

/**
 * Cómo se siguió la apertura en una partida: null si no llegó a ella. `trap`: pusiste una de sus trampas. `slip`: tu primera jugada distinta de la que se
 * enseña, salvo que también valga o la enseñe otra de tus aperturas (`others`).
 * `cache`: posiciones ya calculadas (jugadas → clave), para no repetir las de otras partidas.
 */
export function followBook(book: Book, game: GameLike, others?: (at: string, san: string) => boolean, cache = new Map<string, string>()): { slip?: Slip; trap?: TrapHit } | null {
  if (game.userColor !== book.color || game.startFen) return null
  let chess: Chess | null = new Chess()
  let done = 0
  let path = ''
  let key = fenKey(chess.fen())
  let reached = false
  for (const [ply, san] of game.moves.slice(0, book.plies + 2).entries()) {
    reached ||= book.roots.has(key) || (book.moves.has(key) && !book.way.has(key))
    if (guideTurn(book.color, ply)) {
      const trap = book.baits.get(key)?.find((t) => normSan(t.bait) === normSan(san))
      if (trap) return { trap: trapHit(trap, game.moves, ply) }
      const move = book.moves.get(key)
      if (move && !book.way.has(key) && normSan(move.san) !== normSan(san)) {
        const fine = book.also.get(key)?.has(normSan(san)) || others?.(key, normSan(san))
        return fine ? {} : { slip: { at: key, ply, played: san, move } }
      }
    }
    path += ` ${san}`
    const known = cache.get(path)
    if (known === undefined) {
      try {
        // Se pone al día solo si hace falta: casi todas las partidas empiezan igual que otra.
        chess ??= new Chess()
        for (; done <= ply; done++) chess.move(game.moves[done])
        key = fenKey(chess.fen())
      } catch {
        return reached ? {} : null
      }
      cache.set(path, key)
    } else key = known
  }
  return reached || book.roots.has(key) ? {} : null
}

export interface SlipGroup {
  at: string
  move: BookMove
  /** Lo que jugaste, de lo más repetido a lo menos. */
  played: { san: string; n: number }[]
  /** Partidas, de la más reciente a la más antigua. */
  games: { id: string; ply: number; playedAt: number }[]
}

/** Las salidas de tus partidas, juntas por posición: primero las más repetidas y, a igualdad, las más recientes. */
export function groupSlips(slips: { game: Pick<GameLike, 'id' | 'playedAt'>; slip: Slip }[]): SlipGroup[] {
  const by = new Map<string, SlipGroup>()
  for (const { game, slip } of slips) {
    const g = by.get(slip.at) ?? { at: slip.at, move: slip.move, played: [], games: [] }
    const had = g.played.find((p) => p.san === slip.played)
    if (had) had.n++
    else g.played.push({ san: slip.played, n: 1 })
    g.games.push({ id: game.id, ply: slip.ply, playedAt: game.playedAt })
    by.set(slip.at, g)
  }
  for (const g of by.values()) {
    g.played.sort((a, b) => b.n - a.n)
    g.games.sort((a, b) => b.playedAt - a.playedAt)
  }
  return [...by.values()].sort((a, b) => b.games.length - a.games.length || b.games[0].playedAt - a.games[0].playedAt)
}
