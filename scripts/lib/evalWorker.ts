/**
 * Proceso hijo del banco de la revisión: revisa una partida con un perfil y devuelve sus filas. Las evaluaciones salen de
 * la caché; lo que falte se calcula aquí. Lo lanza `scripts/eval-review.ts`.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { constants, setPriority } from 'node:os'
import { Chess } from 'chess.js'
import { analyzeGame, type Analyser, type AnalyzeOptions } from '../../src/lib/analyzeGame.ts'
import { deepLimits } from '../../src/lib/device.ts'
import { REVIEW_VERSION, TUNING, type GameReview, type MoveClass, type PositionEval, type Score } from '../../src/lib/review.ts'
import type { ImportedGame } from '../../src/lib/types.ts'
import { appEngines } from './appEngine.ts'
import { cachedEngine } from './engine.ts'
import { appPlan, CODE, loadBank, PROFILES, type AppPlan, type BankGame, type Group, type ProfileId } from './evalBank.ts'
import { CANDIDATES } from './evalCandidates.ts'

export const CACHE = '.cache/eval-review'

export interface Job {
  game: string
  profile: ProfileId
  /** Solo en `banco`. */
  depth: number
  deep: number
  full: boolean
  /** Medir también las reglas propuestas. */
  candidates: boolean
}
export interface Row {
  group: Group
  game: string
  ply: number
  san: string
  ref: MoveClass
  ours: MoveClass
  fenBefore: string
  wpBefore: number
  wpAfter: number
  rating: number
  /** Desde quien mueve: con la mejor jugada y tras la hecha. */
  before: Score
  after: Score
  gap?: number
  /** Clase que le daría cada regla propuesta. */
  tries?: Record<string, MoveClass>
}
export interface GameResult {
  job: Job
  version: number
  rows: Row[]
  /** Precisión nuestra (blancas, negras) y la de Chess.com. */
  accuracy: { ours: [number, number]; theirs?: [number, number] }
  /** Huella de las evaluaciones usadas: si cambia, cambió el motor y no solo las reglas. */
  evals: string
  /** Posiciones calculadas ahora (no estaban en la caché). */
  computed: number
  /** Solo en `banco`: evaluaciones nuevas, que guarda el proceso principal. */
  fresh?: Record<string, PositionEval>
}

type Evals = Record<string, PositionEval>
/** Caché de una partida como la app: la pasada base y, por conjunto de posiciones repasadas, el repaso. */
interface AppCache {
  plan: string
  base: Evals
  deep: Record<string, Evals>
}

const games = new Map(loadBank().map((g) => [g.id, g]))
let bookEpds: Set<string>
const banks = new Map<string, ReturnType<typeof cachedEngine>>()

const header = (pgn: string, tag: string) => pgn.match(new RegExp(`\\[${tag} "([^"]*)"\\]`))?.[1]
const imported = (g: BankGame): ImportedGame => ({
  id: `chesscom:${g.id}`,
  source: 'chesscom',
  playedAt: 0,
  speed: g.timeClass,
  white: g.white.name,
  black: g.black.name,
  whiteRating: g.white.rating,
  blackRating: g.black.rating,
  userColor: 'white',
  result: (header(g.pgn ?? '', 'Result') as ImportedGame['result'] | undefined) ?? '*',
  moves: g.moves,
})

interface Reviewed {
  review: GameReview
  /** La evaluación que se usó en cada posición (la del repaso, si lo hubo). */
  used: Evals
  computed: number
  fresh?: Evals
}

async function reviewBank(g: BankGame, job: Job): Promise<Reviewed> {
  const file = `${CACHE}/evals-mpv3${job.full ? '-full' : ''}.json`
  let eng = banks.get(file)
  // Cada proceso solo lee la caché: la guarda el principal, para que no se pisen.
  if (!eng) banks.set(file, (eng = cachedEngine(file, 3, job.full ? 'single' : 'lite-single', { readOnly: true })))
  const used: Evals = {}
  const fresh: Evals = {}
  const start = eng.computed
  const analyse: Analyser = async (fen, depth) => {
    const n = eng.computed
    const e = await eng.analyse(fen, depth)
    if (eng.computed > n) fresh[`${depth}|${fen}`] = e
    return (used[fen] = e)
  }
  const review = await analyzeGame(imported(g), analyse, { bookEpds, depth: job.depth, deepDepth: job.deep, deepLimits: deepLimits({ mobile: false }) })
  return { review, used, computed: eng.computed - start, fresh }
}

const setKey = (fens: Iterable<string>) => createHash('sha1').update([...fens].sort().join('\n')).digest('hex').slice(0, 12)

async function reviewApp(g: BankGame, plan: AppPlan, profile: ProfileId): Promise<Reviewed> {
  const dir = `${CACHE}/app-${profile}`
  const file = `${dir}/${g.id}.json`
  const planKey = JSON.stringify(plan)
  let cache: AppCache = { plan: planKey, base: {}, deep: {} }
  if (existsSync(file)) {
    const old: AppCache = JSON.parse(readFileSync(file, 'utf8'))
    if (old.plan === planKey) cache = old
  }
  const opts: AnalyzeOptions = { bookEpds, depth: plan.depth, deepDepth: plan.deepDepth, deepLimits: plan.deepLimits, lanes: plan.lanes }
  const game = imported(g)
  // Con la caché: vale un repaso guardado solo si repasó justo las mismas posiciones (la tabla hash depende de todas).
  if (Object.keys(cache.base).length)
    for (const [key, deep] of Object.entries(cache.deep).reverse()) {
      const asked = new Set<string>()
      const used: Evals = { ...cache.base }
      const review = await analyzeGame(
        game,
        async (fen, depth) => {
          if (depth === plan.depth) return cache.base[fen]
          asked.add(fen)
          return (used[fen] = deep[fen] ?? cache.base[fen])
        },
        opts,
      )
      if (setKey(asked) === key) return { review, used, computed: 0 }
    }
  // Si falta algo se repite la partida entera desde cero, como haría la app.
  const engines = appEngines(plan)
  const base: Evals = {}
  const deep: Evals = {}
  let computed = 0
  const review = await analyzeGame(
    game,
    async (fen, depth, lane) => {
      computed++
      return ((depth === plan.depth ? base : deep)[fen] = await engines.analyse(fen, depth, lane))
    },
    opts,
  )
  engines.close()
  cache = { plan: planKey, base, deep: { ...cache.deep, [setKey(Object.keys(deep))]: deep } }
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${file}.tmp`, JSON.stringify(cache))
  renameSync(`${file}.tmp`, file)
  return { review, used: { ...base, ...deep }, computed }
}

const DEFAULTS = { ...TUNING }
const neg = (s: Score): Score => (s.mate !== undefined ? { mate: -s.mate } : { cp: -(s.cp ?? 0) })
const only = (s: Score): Score => (s.mate !== undefined ? { mate: s.mate } : { cp: s.cp ?? 0 })

/** Las mismas evaluaciones que usa `buildReview` para la pérdida, desde quien mueve. */
function scores(review: GameReview, used: Evals, i: number): { before: Score; after: Score } {
  const m = review.moves[i]
  const lines = used[m.fenBefore]?.lines ?? []
  const own = lines.find((l) => l.pv[0] === m.uci)
  const chess = new Chess(m.fenBefore)
  chess.move(m.san)
  const next = used[chess.fen()]?.lines[0]
  const after: Score = chess.isCheckmate() ? { mate: 1 } : own ? only(own) : chess.isGameOver() || !next ? { cp: 0 } : neg(next)
  return { before: lines[0] ? only(lines[0]) : { cp: 0 }, after }
}

async function run(job: Job): Promise<GameResult> {
  const g = games.get(job.game)!
  const profile = PROFILES[job.profile]
  const review = () => (profile.device ? reviewApp(g, appPlan(profile), job.profile) : reviewBank(g, job))
  Object.assign(TUNING, DEFAULTS)
  const main = await review()
  let computed = main.computed
  const fresh: Evals = { ...main.fresh }
  if (main.review.moves.length !== g.moves.length) throw new Error(`${g.id}: ${g.moves.length} jugadas y se revisaron ${main.review.moves.length}`)
  const rows = main.review.moves.map((m, i): Row => {
    const ref = CODE[g.labels[i]]
    if (!ref) throw new Error(`Código desconocido «${g.labels[i]}» en ${g.id}, jugada ${i + 1}`)
    const ev = scores(main.review, main.used, i)
    return {
      group: g.group,
      game: g.id,
      ply: i + 1,
      san: m.san,
      ref,
      ours: m.cls,
      fenBefore: m.fenBefore,
      wpBefore: m.wpBefore,
      wpAfter: m.wpAfter,
      rating: m.color === 'w' ? g.white.rating : g.black.rating,
      ...ev,
      gap: m.gap,
      ...(job.candidates && { tries: Object.fromEntries(CANDIDATES.filter((c) => c.rule).map((c) => [c.id, c.rule!(m, ev)])) }),
    }
  })
  if (job.candidates)
    for (const c of CANDIDATES.filter((x) => x.tuning)) {
      Object.assign(TUNING, DEFAULTS, c.tuning)
      const alt = await review()
      computed += alt.computed
      Object.assign(fresh, alt.fresh)
      alt.review.moves.forEach((m, i) => (rows[i].tries![c.id] = m.cls))
    }
  Object.assign(TUNING, DEFAULTS)
  return {
    job,
    version: REVIEW_VERSION,
    rows,
    accuracy: { ours: [main.review.white.accuracy, main.review.black.accuracy], theirs: g.accuracy && [g.accuracy.white, g.accuracy.black] },
    evals: createHash('sha1').update(JSON.stringify(main.review.moves.map((m) => main.used[m.fenBefore] ?? null))).digest('hex').slice(0, 10),
    computed,
    ...(Object.keys(fresh).length && { fresh }),
  }
}

if (process.send) {
  // Por debajo de lo normal: el ordenador sigue respondiendo mientras se calcula.
  setPriority(constants.priority.PRIORITY_BELOW_NORMAL)
  bookEpds = new Set(JSON.parse(readFileSync(process.argv[2], 'utf8')) as string[])
  process.on('message', (job: Job) => {
    run(job).then(
      (result) => process.send!({ result }),
      (e: unknown) => process.send!({ error: e instanceof Error ? (e.stack ?? e.message) : String(e) }),
    )
  })
  process.send({ ready: true })
}
