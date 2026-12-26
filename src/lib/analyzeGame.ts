import { Chess } from './chessjs.ts'
import type { ImportedGame } from './types.ts'
import { bookPliesOf, reviewInput, trimEval } from './gameEvals.ts'
import { buildReview, type GameReview, type PositionEval } from './review.ts'

export interface SearchOptions {
  /** Vaciar antes la memoria del motor: empieza un tramo nuevo. */
  fresh?: boolean
  /** Buscar solo esta jugada (UCI) y dar una única línea. */
  only?: string
  /** Es el repaso (tiene su propio tope). */
  deep?: boolean
}

/**
 * Evalúa una posición (FEN) a la profundidad pedida y devuelve sus mejores líneas desde el bando que mueve.
 * `lane` (0…`lanes`-1) dice qué motor usar cuando se analizan varias posiciones a la vez.
 */
export type Analyser = (fen: string, depth: number, lane: number, opts?: SearchOptions) => Promise<PositionEval>

/**
 * Posiciones seguidas que analiza un motor sin vaciar su memoria. El reparto es fijo, así que el resultado no depende de
 * cuántos motores haya, de cuál acabe antes ni de la partida anterior.
 */
export const CHUNK = 8

/** Tramos de `size` posiciones seguidas, contados desde el final. */
export function chunksOf(items: number[], size = CHUNK): number[][] {
  const out: number[][] = []
  for (let end = items.length; end > 0; end -= size) out.push(items.slice(Math.max(0, end - size), end))
  return out
}

/**
 * Reparte `chunks` entre `lanes` carriles que trabajan a la vez: cada uno coge el siguiente al acabar. Dentro del tramo se va
 * de atrás hacia delante: el motor ya tiene en memoria lo que viene después de cada jugada, y sale algo más exacto y más
 * rápido que hacia delante (banco Chess.com, prof. 16: 63,2 % frente a 62,6 %).
 * Si uno falla, los demás paran en cuanto terminan lo que tenían.
 */
export async function runInLanes(chunks: number[][], lanes: number, run: (item: number, lane: number, fresh: boolean) => Promise<void>): Promise<void> {
  const queue = [...chunks]
  let failed = false
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(lanes, chunks.length)) }, async (_, lane) => {
      for (let chunk = queue.shift(); chunk && !failed; chunk = queue.shift())
        for (let k = chunk.length - 1; k >= 0 && !failed; k--)
          try {
            await run(chunk[k], lane, k === chunk.length - 1)
          } catch (e) {
            failed = true
            throw e
          }
    }),
  )
}

export interface AnalyzeOptions {
  bookEpds: Set<string>
  depth: number
  /**
   * Profundidad adaptativa: la posición de antes de cada jugada candidata a «Gran jugada»/«Brillante» se vuelve a
   * analizar a esta profundidad (sus dos mejores líneas deciden la clase) y la partida se reclasifica. Sin ella
   * (o si no supera `depth`), una sola pasada.
   */
  deepDepth?: number
  /** Límites del repaso (por defecto, los de ordenador: 4 jugadas, incluidas las cercanas al umbral). */
  deepLimits?: DeepLimits
  /** Posiciones que se analizan a la vez (una por motor). Por defecto, 1. */
  lanes?: number
  /** Posiciones por tramo (por defecto, `CHUNK`). */
  chunk?: number
  /** Profundidad de las posiciones de teoría: su clase no depende del motor. Por defecto, `BOOK_DEPTH`. */
  bookDepth?: number
  onProgress?: (done: number, total: number) => void
  signal?: AbortSignal
}

/** Las jugadas de teoría no se juzgan con el motor: basta una evaluación rápida para el gráfico. */
export const BOOK_DEPTH = 10

/** Máximo de jugadas que se repasan por partida (acota el coste: la prof. 16 es ~20 veces más cara que la 12). */
export const MAX_DEEP_PLIES = 4
/** Diferencia entre la 1.ª y la 2.ª línea a partir de la que una jugada «mejor» podría ser «Gran jugada» (umbral 0,10–0,12). */
const NEAR_GREAT_GAP = 0.07

export interface DeepLimits {
  maxPlies: number
  /** ¿Repasar también las «mejores» cerca del umbral? (en el móvil, no: son la mayoría y doblan el coste) */
  nearGreat: boolean
  /** Tope de posiciones repasadas (contando las de después de los sacrificios); sin tope si falta. */
  maxPositions?: number
}

/** Repasos extra por partida reservados a las candidatas a «Brillante» (además de `maxPlies`). */
export const EXTRA_SACRIFICE_PLIES = 3
/**
 * Pérdida máxima (a la profundidad base) de un sacrificio para repasarlo. A prof. 12 el motor infravalora muchos
 * sacrificios buenos (los ve 0,03–0,10 peores que la mejor y a prof. 16–22 son la mejor o casi): con 0,05 se
 * perdían Brillantes reales de Chess.com (arreglo de 2026-12-21).
 */
export const SACRIFICE_DEEP_LOSS = 0.1

/** ¿Es la jugada `i` candidata a «Brillante»? (lo es, o entrega material perdiendo poco a la profundidad base) */
export function isSacrificeCandidate(review: GameReview, i: number): boolean {
  const m = review.moves[i]
  return m.cls === 'brilliant' || (!!m.sacrifice && m.wpBefore - m.wpAfter <= SACRIFICE_DEEP_LOSS)
}

/**
 * Jugadas que merece la pena repasar más hondo: las que salieron «Brillante» o entregan material casi sin perder
 * (candidatas a «Brillante», con `EXTRA_SACRIFICE_PLIES` repasos propios además del tope), luego las «Gran jugada»
 * (para quitar los falsos positivos por ruido del motor) y las «mejores» que se quedaron cerca del umbral de
 * «Gran jugada». Como mucho `max` + los extra.
 */
export function deepCandidates(review: GameReview, max = MAX_DEEP_PLIES, nearGreat = true): number[] {
  const sacrifice = (i: number) => isSacrificeCandidate(review, i)
  const rank = (i: number): number => {
    const m = review.moves[i]
    if (sacrifice(i)) return 0
    if (m.cls === 'great') return 1
    if (nearGreat && m.cls === 'best' && m.gap !== undefined && m.gap >= NEAR_GREAT_GAP) return 2
    return -1
  }
  const ranked = review.moves
    .map((_, i) => i)
    .filter((i) => rank(i) >= 0)
    .sort((a, b) => rank(a) - rank(b) || a - b)
  const sacs = ranked.filter(sacrifice).length
  return ranked
    .slice(0, max + Math.min(EXTRA_SACRIFICE_PLIES, sacs))
    .sort((a, b) => a - b)
}

/** Analiza todas las posiciones de una partida y construye su revisión. */
export const analyzeGame = async (game: ImportedGame, analyse: Analyser, opts: AnalyzeOptions): Promise<GameReview> => (await analyzeWithEvals(game, analyse, opts)).review

/** Como `analyzeGame`, y además devuelve las evaluaciones usadas, para guardarlas (`packEvals`). */
export async function analyzeWithEvals(game: ImportedGame, analyse: Analyser, opts: AnalyzeOptions): Promise<{ review: GameReview; evals: PositionEval[] }> {
  const chess = new Chess(game.startFen)
  const fens = [chess.fen()]
  const moves: string[] = []
  const ucis: string[] = []
  for (const san of game.moves) {
    try {
      const m = chess.move(san)
      ucis.push(m.from + m.to + (m.promotion ?? ''))
    } catch {
      break
    }
    moves.push(san)
    fens.push(chess.fen())
  }
  const checkAbort = () => {
    if (opts.signal?.aborted) throw new DOMException('Análisis cancelado', 'AbortError')
  }
  const over = fens.map((f) => new Chess(f).isGameOver())
  const deep = opts.deepDepth !== undefined && opts.deepDepth > opts.depth ? opts.deepDepth : undefined
  // Con repaso, la primera pasada llega al 100 % menos un paso, que es el repaso.
  const total = fens.length + (deep ? 1 : 0)
  const lanes = opts.lanes ?? 1
  const evals: PositionEval[] = fens.map(() => ({ lines: [], depth: 0 }))
  const bookPlies = bookPliesOf(game, moves, opts.bookEpds)
  /** Las mejores líneas y, si la jugada hecha no está, esa jugada desde la misma posición y a la misma profundidad. */
  const evaluate = async (i: number, depth: number, lane: number, fresh: boolean, deep: boolean): Promise<PositionEval> => {
    checkAbort()
    const e = await analyse(fens[i], depth, lane, { fresh, deep })
    const uci = ucis[i]
    if (!uci || over[i + 1] || i < bookPlies || !e.lines.length || e.lines.some((l) => l.pv[0] === uci)) return trimEval(e)
    checkAbort()
    const [played] = (await analyse(fens[i], e.depth, lane, { only: uci, deep })).lines
    return trimEval(played?.pv[0] === uci ? { ...e, played } : e)
  }
  let done = over.filter(Boolean).length
  await runInLanes(
    chunksOf(
      fens.map((_, i) => i).filter((i) => !over[i]),
      opts.chunk,
    ),
    lanes,
    async (i, lane, fresh) => {
      evals[i] = await evaluate(i, i < bookPlies ? Math.min(opts.depth, opts.bookDepth ?? BOOK_DEPTH) : opts.depth, lane, fresh, false)
      opts.onProgress?.(++done, total)
    },
  )
  const build = () =>
    buildReview(
      {
        ...reviewInput(game),
        moves,
        evals,
        bookPlies,
      },
      opts.depth,
    )
  const first = build()
  if (!deep) return { review: first, evals }
  const plies = deepCandidates(first, opts.deepLimits?.maxPlies ?? MAX_DEEP_PLIES, opts.deepLimits?.nearGreat ?? true)
  // La posición de antes: la diferencia entre sus dos líneas decide «Gran jugada» y, si la jugada es la mejor, su línea
  // da también la evaluación de después. En los sacrificios se repasa además la de después: si el motor no pone el
  // sacrificio entre sus líneas, su evaluación sale de ahí, y a la profundidad base suele estar infravalorado.
  // Con tope, los sacrificios van primero y se quedan con sus dos posiciones.
  const cap = opts.deepLimits?.maxPositions ?? Infinity
  const sac = (i: number) => (isSacrificeCandidate(first, i) ? 0 : 1)
  const wanted = new Set<number>()
  for (const i of [...plies].sort((a, b) => sac(a) - sac(b) || a - b)) {
    if (wanted.size >= cap) break
    wanted.add(i)
    if (wanted.size < cap && isSacrificeCandidate(first, i)) wanted.add(i + 1)
  }
  const positions = [...wanted].filter((i) => i < fens.length && !over[i]).sort((a, b) => a - b)
  // Con tope de tiempo puede no llegar a `deep`: se anota la menor profundidad alcanzada.
  let reached = deep
  let again = 0
  // Las seguidas van juntas (la de después de un sacrificio ayuda a la de antes); cada grupo, con la memoria vacía.
  const groups: number[][] = []
  for (const i of positions) {
    const g = groups.at(-1)
    if (g?.at(-1) === i - 1) g.push(i)
    else groups.push([i])
  }
  await runInLanes(groups, lanes, async (i, lane, fresh) => {
    const e = await evaluate(i, deep, lane, fresh, true)
    // Si el tope la cortó antes que en la primera pasada, vale la primera.
    if (e.depth >= evals[i].depth) {
      evals[i] = e
      reached = Math.min(reached, e.depth)
    }
    opts.onProgress?.(fens.length + ++again / positions.length, total)
  })
  if (!positions.length) opts.onProgress?.(total, total)
  const review = build()
  return { review: positions.length ? { ...review, deepDepth: Math.max(reached, opts.depth), deepPlies: positions.length } : review, evals }
}
