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
 * Uso: npm run eval:review -- [--set=ref,extra] [--depth=16] [--deep=16] [--games=id1,id2] [--json=salida.json] [--mobile] [--engine=full]
 * [--save-before] (guarda las clases actuales como «antes» para comparar tras cambiar la lógica)
 * (`--mobile`: límites de repaso del móvil, `deepLimits` de `lib/device.ts`).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { analyzeGame } from '../src/lib/analyzeGame.ts'
import { deepLimits } from '../src/lib/device.ts'
import { bookPositions, type MoveClass } from '../src/lib/review.ts'
import type { ImportedGame } from '../src/lib/types.ts'
import { cachedEngine } from './lib/engine.ts'

const arg = (name: string, def: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def
/** Por defecto, la del ordenador (`defaultDepth`); `--depth=14 --mobile` para el móvil. */
const DEPTH = Number(arg('depth', '16'))
const DEEP = Number(arg('deep', '16'))
/** MultiPV 3: la app usa 2, pero la 3.ª línea hará falta para «Complicado»; las dos primeras no cambian de sentido. */
const MULTIPV = 3
const ONLY = arg('games', '').split(',').filter(Boolean)
const JSON_OUT = arg('json', '')
const MOBILE = process.argv.includes('--mobile')
/** `--engine=full`: Stockfish completo en vez del lite de la app (para medir cuánto pesa el motor). */
const FULL = arg('engine', 'lite') === 'full'

interface RefGame {
  id: string
  white: { name: string; rating: number }
  black: { name: string; rating: number }
  timeClass: string
  pgn: string
  moves: string[]
  labels: string[]
  /** Precisión de partida de Chess.com (API pública), si se conoce. */
  accuracy?: { white: number; black: number }
}
/**
 * Bancos de referencia: `ref` = 13 partidas propias del usuario (~1500, Fase 2); `extra` = 36 partidas públicas ya
 * revisadas en Chess.com (streamers y titulados y sus rivales, de ~500 a ~3400; arreglo de 2026-12-21, 8 Brillantes).
 */
const BANKS: Record<string, string> = { ref: 'scripts/fixtures/chesscom-reviews.json', extra: 'scripts/fixtures/chesscom-reviews-2.json' }
const SETS = arg('set', 'ref,extra').split(',')
const data: { games: (RefGame & { bank: string })[] } = {
  games: SETS.flatMap((b) => (JSON.parse(readFileSync(BANKS[b], 'utf8')).games as RefGame[]).map((g) => ({ ...g, bank: b }))),
}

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

const eng = cachedEngine(`.cache/eval-review/evals-mpv${MULTIPV}${FULL ? '-full' : ''}.json`, MULTIPV, FULL ? 'single' : 'lite-single')
const analyse = eng.analyse

// ---------- Clasificación y comparación ----------

const openings: [string, string, string, string, string][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
const bookEpds = bookPositions(openings.map((o) => o[3].split(' ')))

const header = (pgn: string, tag: string) => pgn.match(new RegExp(`\\[${tag} "([^"]*)"\\]`))?.[1]

interface Row {
  bank: string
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
  /** ¿Es la 1.ª línea del motor? */
  top: boolean
}
const rows: Row[] = []
/** Precisión de partida: la nuestra frente a la de Chess.com (CAPS2), por jugador. */
const accs: { bank: string; ours: number; theirs: number }[] = []
const games = data.games.filter((g) => !ONLY.length || ONLY.includes(g.id))
const t0 = Date.now()
for (const g of games) {
  const result = header(g.pgn ?? '', 'Result') as ImportedGame['result'] | undefined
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
    rows.push({ bank: g.bank, game: g.id, ply: i + 1, san: m.san, ref, ours: m.cls, fenBefore: m.fenBefore, wpBefore: m.wpBefore, wpAfter: m.wpAfter, rating, evalAfter: m.evalAfter, gap: m.gap, top: m.uci === m.bestUci })
  })
  if (g.accuracy) {
    accs.push({ bank: g.bank, ours: review.white.accuracy, theirs: g.accuracy.white })
    accs.push({ bank: g.bank, ours: review.black.accuracy, theirs: g.accuracy.black })
  }
  if (review.moves.length !== g.moves.length) console.error(`Aviso: ${g.id} tiene ${g.moves.length} jugadas y se revisaron ${review.moves.length}`)
  eng.save()
  process.stderr.write(`· ${g.id} (${review.moves.length} jugadas; ${eng.computed} posiciones nuevas)\n`)
}
eng.close()

// ---------- Informe ----------

/**
 * «Antes»: la clase que daba la lógica anterior a cada jugada, guardada en `scripts/fixtures/eval-review-before.json`
 * (`--save-before` la reescribe con la lógica actual). Así el informe enseña antes → ahora por clase.
 */
const BEFORE_FILE = 'scripts/fixtures/eval-review-before.json'
const key = (r: Row) => `${r.game}:${r.ply}`
const before: Record<string, MoveClass> = existsSync(BEFORE_FILE) && !process.argv.includes('--save-before') ? JSON.parse(readFileSync(BEFORE_FILE, 'utf8')).classes : {}
const hasBefore = rows.some((r) => before[key(r)])

const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)} %` : '—')
const lines: string[] = []
lines.push(`Revisión de Jaque frente a Chess.com — ${games.length} partidas, ${rows.length} jugadas, prof. ${DEPTH} (repaso ${DEEP}${MOBILE ? ', límites del móvil' : ''}), MultiPV ${MULTIPV}${FULL ? ', Stockfish completo' : ''}`)

function report(title: string, rs: Row[]) {
  const was = (r: Row): Row => ({ ...r, ours: before[key(r)] ?? r.ours })
  const old = rs.map(was)
  const exact = (xs: Row[]) => xs.filter((r) => r.ref === r.ours).length
  const close = (xs: Row[]) => xs.filter((r) => near(r.ref, r.ours)).length
  lines.push('')
  lines.push(`### ${title}`)
  lines.push('')
  const tot = `exacto ${pct(exact(rs), rs.length)} (${exact(rs)}/${rs.length}) · ±1 clase ${pct(close(rs), rs.length)}`
  lines.push(hasBefore ? `**Antes: exacto ${pct(exact(old), rs.length)} · ±1 ${pct(close(old), rs.length)} → ahora: ${tot}**` : `**Total: ${tot}**`)
  lines.push('')
  lines.push(`| Clase (Chess.com) | n | Exacto${hasBefore ? ' (antes → ahora)' : ''} | ±1 | Jaque la pone${hasBefore ? ' (antes → ahora)' : ''} | Precisión${hasBefore ? ' (antes → ahora)' : ''} |`)
  lines.push('|---|---|---|---|---|---|')
  for (const c of ROWS) {
    const stats = (xs: Row[]) => {
      const ref = xs.filter((r) => r.ref === c)
      const ours = xs.filter((r) => r.ours === c)
      return { n: ref.length, ex: ref.filter((r) => r.ours === c).length, nr: ref.filter((r) => near(r.ref, r.ours)).length, put: ours.length, ok: ours.filter((r) => r.ref === c).length }
    }
    const a = stats(old)
    const b = stats(rs)
    if (!b.n && !b.put && !a.put) continue
    const arrow = (x: string, y: string) => (hasBefore && x !== y ? `${x} → ${y}` : y)
    lines.push(
      `| ${SHORT[c]} | ${b.n} | ${arrow(`${pct(a.ex, a.n)} (${a.ex})`, `${pct(b.ex, b.n)} (${b.ex})`)} | ${pct(b.nr, b.n)} | ${arrow(String(a.put), String(b.put))} | ${arrow(pct(a.ok, a.put), pct(b.ok, b.put))} |`,
    )
  }
}
if (SETS.length > 1) report(`Todos (${SETS.join(' + ')})`, rows)
for (const b of SETS) report(b === 'ref' ? 'ref — 13 partidas propias (~1500)' : 'extra — 36 partidas públicas (500–3400)', rows.filter((r) => r.bank === b))

if (accs.length) {
  const mae = accs.reduce((a, x) => a + Math.abs(x.ours - x.theirs), 0) / accs.length
  const bias = accs.reduce((a, x) => a + (x.ours - x.theirs), 0) / accs.length
  const close5 = accs.filter((x) => Math.abs(x.ours - x.theirs) <= 5).length
  lines.push('')
  lines.push(`Precisión de partida frente a Chess.com (${accs.length} jugadores): error medio ${mae.toFixed(1)} puntos, sesgo ${bias >= 0 ? '+' : ''}${bias.toFixed(1)}, a ±5 puntos ${pct(close5, accs.length)}`)
}
lines.push('')
lines.push('Matriz de confusión, todos los bancos (filas: Chess.com; columnas: Jaque)')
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
    lines.push(`- ${r.game} ${Math.ceil(r.ply / 2)}${r.ply % 2 ? '.' : '...'}${r.san} (${r.rating}): Chess.com ${SHORT[r.ref]}, Jaque ${SHORT[r.ours]} (${legal} jugadas legales)`)
  }
}
lines.push('')
lines.push(`(${eng.computed} posiciones analizadas ahora, ${Math.round((Date.now() - t0) / 1000)} s)`)
console.log(lines.join('\n'))
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1))
if (process.argv.includes('--save-before'))
  writeFileSync(BEFORE_FILE, JSON.stringify({ note: `Clases de la lógica anterior (REVIEW_VERSION en el momento de guardar), prof. ${DEPTH}/${DEEP}`, classes: Object.fromEntries(rows.map((r) => [key(r), r.ours])) }))
