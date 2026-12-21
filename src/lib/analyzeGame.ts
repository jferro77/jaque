import { Chess } from 'chess.js'
import type { ImportedGame } from './types.ts'
import { buildReview, countBookPlies, type GameReview, type PositionEval } from './review.ts'

/**
 * Evalúa una posición (FEN) a la profundidad pedida y devuelve sus mejores líneas desde el bando que mueve.
 * `lane` (0…`lanes`-1) dice qué motor usar cuando se analizan varias posiciones a la vez.
 */
export type Analyser = (fen: string, depth: number, lane: number) => Promise<PositionEval>

/**
 * Reparte `items` entre `lanes` carriles que trabajan a la vez. Cada carril recorre un tramo seguido de la partida
 * de atrás hacia delante: su motor ya tiene en la tabla hash lo que viene después de cada jugada, y sale algo más
 * exacto y más rápido que hacia delante (banco Chess.com, prof. 16: 63,2 % frente a 62,6 %). Al acabar, ayuda al que
 * más tenga por el otro extremo de su tramo.
 * Si uno falla, los demás paran en cuanto terminan lo que tenían.
 */
export async function runInLanes(items: number[], lanes: number, run: (item: number, lane: number) => Promise<void>): Promise<void> {
  const n = Math.max(1, Math.min(lanes, items.length))
  const queues = Array.from({ length: n }, (_, k) => items.slice(Math.floor((k * items.length) / n), Math.floor(((k + 1) * items.length) / n)))
  let failed = false
  await Promise.all(
    queues.map(async (own, lane) => {
      while (!failed) {
        let item = own.pop()
        if (item === undefined) item = queues.reduce((a, b) => (b.length > a.length ? b : a)).shift()
        if (item === undefined) return
        try {
          await run(item, lane)
        } catch (e) {
          failed = true
          throw e
        }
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
  onProgress?: (done: number, total: number) => void
  signal?: AbortSignal
}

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

/** Analiza todas las posiciones de una partida (una búsqueda por posición) y construye su revisión. */
export async function analyzeGame(game: ImportedGame, analyse: Analyser, opts: AnalyzeOptions): Promise<GameReview> {
  const chess = new Chess()
  const fens = [chess.fen()]
  const moves: string[] = []
  for (const san of game.moves) {
    try {
      chess.move(san)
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
  let done = over.filter(Boolean).length
  await runInLanes(
    fens.map((_, i) => i).filter((i) => !over[i]),
    lanes,
    async (i, lane) => {
      checkAbort()
      evals[i] = await analyse(fens[i], opts.depth, lane)
      opts.onProgress?.(++done, total)
    },
  )
  const bookPlies = countBookPlies(moves, opts.bookEpds)
  const build = () =>
    buildReview(
      {
        gameId: game.id,
        moves,
        evals,
        bookPlies,
        clocks: game.clocks,
        initialTime: game.initialTime,
        openingName: game.opening,
        whiteRating: game.whiteRating,
        blackRating: game.blackRating,
        result: game.result,
      },
      opts.depth,
    )
  const first = build()
  if (!deep) return first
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
  await runInLanes(positions, lanes, async (i, lane) => {
    checkAbort()
    const e = await analyse(fens[i], deep, lane)
    evals[i] = e
    if (e.depth > 0) reached = Math.min(reached, e.depth)
    opts.onProgress?.(fens.length + ++again / positions.length, total)
  })
  if (!positions.length) opts.onProgress?.(total, total)
  const review = build()
  return positions.length ? { ...review, deepDepth: Math.max(reached, opts.depth), deepPlies: positions.length } : review
}
