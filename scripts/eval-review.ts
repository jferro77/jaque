/**
 * Banco de regresión de la revisión de partidas (Análisis · Fase 2): analiza con Stockfish las partidas de
 * referencia de `scripts/fixtures/chesscom-reviews.json`, las clasifica con nuestro `analyzeGame`/`buildReview`
 * (el mismo código que la app, con repaso profundo) y compara jugada a jugada con la clase que dio Chess.com.
 *
 * Saca, por clase de Chess.com: cuántas hay, aciertos exactos y con margen de una clase (±1), y cuántas veces
 * pusimos nosotros esa clase y con qué precisión. Al final, la matriz de confusión.
 *
 * Las evaluaciones se guardan en `.cache/eval-review/` (no versionado): la segunda vez solo se reclasifica, así
 * que medir antes/después de tocar `review.ts` tarda segundos.
 *
 * Uso: npm run eval:review -- [--depth=12] [--deep=16] [--games=id1,id2] [--json=salida.json] [--mobile]
 * (`--mobile`: límites de repaso del móvil, `deepLimits` de `lib/device.ts`).
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { analyzeGame } from '../src/lib/analyzeGame.ts'
import { deepLimits } from '../src/lib/device.ts'
import { bookPositions, type EngineLine, type MoveClass, type PositionEval } from '../src/lib/review.ts'
import type { ImportedGame } from '../src/lib/types.ts'
import { parseInfo } from '../src/lib/uci.ts'

const arg = (name: string, def: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def
const DEPTH = Number(arg('depth', '12'))
const DEEP = Number(arg('deep', '16'))
/** MultiPV 3: la app usa 2, pero la 3.ª línea hará falta para «Complicado»; las dos primeras no cambian de sentido. */
const MULTIPV = 3
const ONLY = arg('games', '').split(',').filter(Boolean)
const JSON_OUT = arg('json', '')
const MOBILE = process.argv.includes('--mobile')

interface RefGame {
  id: string
  white: { name: string; rating: number }
  black: { name: string; rating: number }
  timeClass: string
  pgn: string
  moves: string[]
  labels: string[]
}
const data: { codes: Record<string, string>; games: RefGame[] } = JSON.parse(readFileSync('scripts/fixtures/chesscom-reviews.json', 'utf8'))

/** Clase de Chess.com → la nuestra («Complicado» es `tricky`). */
type RefClass = MoveClass | 'tricky'
const CODE: Record<string, RefClass> = {
  W: 'brilliant',
  R: 'great',
  C: 'tricky',
  T: 'book',
  B: 'best',
  X: 'excellent',
  G: 'good',
  I: 'inaccuracy',
  E: 'mistake',
  O: 'miss',
  Z: 'blunder',
  F: 'forced',
}
const ROWS: RefClass[] = ['brilliant', 'great', 'tricky', 'book', 'forced', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'miss', 'blunder']
const SHORT: Record<RefClass, string> = {
  brilliant: 'Brill',
  great: 'Genial',
  tricky: 'Compl',
  book: 'Teoría',
  forced: 'Forz',
  best: 'Mejor',
  excellent: 'Excel',
  good: 'Buena',
  inaccuracy: 'Impr',
  mistake: 'Error',
  miss: 'Miss',
  blunder: 'Grave',
}
/**
 * Escala ordinal para «±1 clase». Teoría y Forzada solo cuentan si aciertan exacto. Miss va con Error (las dos
 * son pérdidas ≥ 0,10) y Complicado entre Buena e Imprecisión (es una de las dos con un extra).
 */
const RANK: Partial<Record<RefClass, number>> = {
  brilliant: 0,
  great: 1,
  best: 2,
  excellent: 3,
  good: 4,
  tricky: 4.5,
  inaccuracy: 5,
  mistake: 6,
  miss: 6,
  blunder: 7,
}
const near = (a: RefClass, b: RefClass) => a === b || (RANK[a] !== undefined && RANK[b] !== undefined && Math.abs(RANK[a]! - RANK[b]!) <= 1)

// ---------- Motor (Stockfish lite, el mismo paquete que la app) con caché en disco ----------

const CACHE_DIR = '.cache/eval-review'
const CACHE_FILE = `${CACHE_DIR}/evals-mpv${MULTIPV}.json`
mkdirSync(CACHE_DIR, { recursive: true })
const cache: Record<string, PositionEval> = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, 'utf8')) : {}
let computed = 0

type Engine = { processCommand(c: string): void; terminate(): void }
let engine: Engine | undefined
let listener: (line: string) => void = () => {}
function getEngine(): Engine {
  if (!engine) {
    const require = createRequire(import.meta.url)
    engine = require('stockfish')('lite-single', (line: string) => listener(line)) as Engine
    engine.processCommand('uci')
    engine.processCommand(`setoption name MultiPV value ${MULTIPV}`)
    engine.processCommand('setoption name Hash value 64')
  }
  return engine
}

async function analyse(fen: string, depth: number): Promise<PositionEval> {
  const key = `${depth}|${fen}`
  if (cache[key]) return cache[key]
  const eng = getEngine()
  const result = await new Promise<PositionEval>((resolve) => {
    const lines: EngineLine[] = []
    let reached = 0
    listener = (l) => {
      const info = parseInfo(l)
      if (info && info.pv.length) {
        lines[info.multipv - 1] = { cp: info.cp, mate: info.mate, pv: info.pv }
        reached = info.depth
      } else if (l.startsWith('bestmove')) resolve({ lines: lines.filter(Boolean), depth: reached })
    }
    eng.processCommand('ucinewgame')
    eng.processCommand(`position fen ${fen}`)
    eng.processCommand(`go depth ${depth}`)
  })
  cache[key] = result
  computed++
  return result
}

// ---------- Clasificación y comparación ----------

const openings: [string, string, string, string, string][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
const bookEpds = bookPositions(openings.map((o) => o[3].split(' ')))

const header = (pgn: string, tag: string) => pgn.match(new RegExp(`\\[${tag} "([^"]*)"\\]`))?.[1]

interface Row {
  game: string
  ply: number
  san: string
  ref: RefClass
  ours: MoveClass
  fenBefore: string
  /** Para diagnosticar umbrales: puntos esperados antes/después (escala del rating), evaluación y hueco. */
  wpBefore: number
  wpAfter: number
  rating: number
  evalAfter: { cp?: number; mate?: number }
  gap?: number
}
const rows: Row[] = []
const games = data.games.filter((g) => !ONLY.length || ONLY.includes(g.id))
const t0 = Date.now()
for (const g of games) {
  const result = header(g.pgn, 'Result') as ImportedGame['result'] | undefined
  const game: ImportedGame = {
    id: `chesscom:${g.id}`,
    source: 'chesscom',
    playedAt: 0,
    speed: g.timeClass,
    white: g.white.name,
    black: g.black.name,
    whiteRating: g.white.rating,
    blackRating: g.black.rating,
    userColor: 'white',
    result: result ?? '*',
    moves: g.moves,
  }
  const review = await analyzeGame(game, analyse, { bookEpds, depth: DEPTH, deepDepth: DEEP, deepLimits: deepLimits({ mobile: MOBILE }) })
  review.moves.forEach((m, i) => {
    const ref = CODE[g.labels[i]]
    if (!ref) throw new Error(`Código desconocido «${g.labels[i]}» en ${g.id}, jugada ${i + 1}`)
    const rating = m.color === 'w' ? g.white.rating : g.black.rating
    rows.push({ game: g.id, ply: i + 1, san: m.san, ref, ours: m.cls, fenBefore: m.fenBefore, wpBefore: m.wpBefore, wpAfter: m.wpAfter, rating, evalAfter: m.evalAfter, gap: m.gap })
  })
  if (review.moves.length !== g.moves.length) console.error(`Aviso: ${g.id} tiene ${g.moves.length} jugadas y se revisaron ${review.moves.length}`)
  writeFileSync(CACHE_FILE, JSON.stringify(cache))
  process.stderr.write(`· ${g.id} (${review.moves.length} jugadas; ${computed} posiciones nuevas)\n`)
}
engine?.terminate()

// ---------- Informe ----------

const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)} %` : '—')
const exact = rows.filter((r) => r.ref === r.ours).length
const close = rows.filter((r) => near(r.ref, r.ours)).length
const lines: string[] = []
lines.push(`Revisión de Jaque frente a Chess.com — ${games.length} partidas, ${rows.length} jugadas, prof. ${DEPTH} (repaso ${DEEP}${MOBILE ? ', límites del móvil' : ''}), MultiPV ${MULTIPV}`)
lines.push('')
lines.push(`**Total: exacto ${pct(exact, rows.length)} (${exact}/${rows.length}) · ±1 clase ${pct(close, rows.length)} (${close}/${rows.length})**`)
lines.push('')
lines.push('| Clase (Chess.com) | n | Exacto | ±1 | Jaque la pone | Precisión |')
lines.push('|---|---|---|---|---|---|')
for (const c of ROWS) {
  const ref = rows.filter((r) => r.ref === c)
  const ours = rows.filter((r) => r.ours === c)
  const ex = ref.filter((r) => r.ours === c).length
  const nr = ref.filter((r) => near(r.ref, r.ours)).length
  const prec = ours.filter((r) => r.ref === c).length
  lines.push(`| ${SHORT[c]} | ${ref.length} | ${pct(ex, ref.length)} (${ex}) | ${pct(nr, ref.length)} | ${ours.length} | ${pct(prec, ours.length)} |`)
}
lines.push('')
lines.push('Matriz de confusión (filas: Chess.com; columnas: Jaque)')
lines.push('')
lines.push(`| | ${ROWS.map((c) => SHORT[c]).join(' | ')} |`)
lines.push(`|---|${ROWS.map(() => '---').join('|')}|`)
for (const c of ROWS) {
  const ref = rows.filter((r) => r.ref === c)
  if (!ref.length) continue
  lines.push(`| ${SHORT[c]} | ${ROWS.map((o) => ref.filter((r) => r.ours === o).length || '·').join(' | ')} |`)
}
// Casos especiales que conviene ver uno a uno.
const special = rows.filter((r) => (r.ref !== r.ours && ['brilliant', 'tricky', 'forced'].includes(r.ref)) || (r.ours === 'brilliant' && r.ref !== 'brilliant') || (r.ours === 'forced' && r.ref !== 'forced'))
if (special.length) {
  lines.push('')
  lines.push('Fallos en clases especiales (Brillante, Complicado, Forzada):')
  for (const r of special) {
    const legal = new Chess(r.fenBefore).moves().length
    lines.push(`- ${r.game} ${Math.ceil(r.ply / 2)}${r.ply % 2 ? '.' : '...'}${r.san}: Chess.com ${SHORT[r.ref]}, Jaque ${SHORT[r.ours]} (${legal} jugadas legales)`)
  }
}
lines.push('')
lines.push(`(${computed} posiciones analizadas ahora, ${Math.round((Date.now() - t0) / 1000)} s)`)
console.log(lines.join('\n'))
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1))
