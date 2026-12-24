/**
 * Pasa los 36 ejemplos de las fichas de `docs/criterios-analisis.md` a `src/lib/review.gold.json`, con las evaluaciones
 * del banco (prof. 16, 3 líneas), para que `review.gold.test.ts` los pruebe sin Stockfish.
 *
 * Cada caso lleva las jugadas anteriores que hacen falta para que salga la misma clase que en la partida entera (el
 * regalo del rival, la recaptura, la teoría). Hay que volver a ejecutarlo si cambian los ejemplos o las evaluaciones.
 *
 * Uso: npm run eval:review && node scripts/build-gold.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { bookPositions, buildReview, CLASS_INFO, countBookPlies, type MoveClass, type EngineLine, type PositionEval } from '../src/lib/review.ts'
import { loadBank } from './lib/evalBank.ts'

/**
 * Lo que aún no sale y la fase del plan que lo arregla. Clave: partida y jugada, como en el documento. «datos»: las reglas
 * probadas en las Fases 4 y 5 lo arreglaban en el ajuste, pero empeoraban el examen; hacen falta más partidas para decidir.
 */
const PENDING: Record<string, number | 'datos'> = {
  '189945701526 34…Txc1': 'datos',
  '190201748490 13.a4': 'datos',
  '190049988958 10.De2+': 'datos',
  '190175609698 26…Thd8': 6,
  '190293249550 33…Dc6': 6,
  '190203200864 11…c6': 6,
  '189996296636 7…h6': 6,
  '189446719942 2.a3': 6,
}
/** Donde el criterio no es la clase de Chess.com: pérdida de 0,002 o menos es Mejor («Varias jugadas igual de buenas»). */
const DECIDED: Record<string, MoveClass> = { '190191335452 28.Re4': 'best' }

const cache: Record<string, PositionEval> = JSON.parse(readFileSync('.cache/eval-review/evals-mpv3.json', 'utf8'))
const openings: string[][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
const book = bookPositions(openings.map((o) => o[3].split(' ')))
const games = new Map(loadBank().map((g) => [g.id, g]))
const byName = new Map((Object.keys(CLASS_INFO) as MoveClass[]).map((c) => [CLASS_INFO[c].name, c]))

const doc = readFileSync('docs/criterios-analisis.md', 'utf8').split('\n## 5. Fichas')[1].split('\n## 6.')[0]
const cases = []
let ficha = ''
for (const line of doc.split(/\r?\n/)) {
  ficha = /^### \d+\. ([^(]+)/.exec(line)?.[1].trim() ?? ficha
  const row = /^\| (Claro|Límite|Contraejemplo) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|.*`([^`]+)` \((\d+)\) \|$/.exec(line)
  if (!row) continue
  const [, kind, move, chesscom, , fen, id] = row
  const key = `${id} ${move.trim()}`
  const g = games.get(id)
  if (!g) throw new Error(`${key}: la partida no está en el banco`)
  const chess = new Chess()
  const fens = [chess.fen(), ...g.moves.map((m) => (chess.move(m), chess.fen()))]
  const at = fens.indexOf(fen)
  if (at < 0) throw new Error(`${key}: esa posición no sale en la partida`)
  const evals = fens.map((f, i): PositionEval => {
    const e = cache[`16|${f}`]
    if (!e && !new Chess(f).isGameOver()) throw new Error(`${key}: faltan evaluaciones; ejecuta antes «npm run eval:review»`)
    const cut = (l: EngineLine): EngineLine => ({ ...l, pv: l.pv.slice(0, 10) })
    // La jugada hecha, si no estaba entre las líneas (como en la app).
    const played = g.moves[i] && cache[`16|${f}|${new Chess(f).move(g.moves[i]).lan}`]?.lines[0]
    return { depth: e?.depth ?? 0, lines: (e?.lines ?? []).map(cut), ...(played && { played: cut(played) }) }
  })
  const bookPlies = countBookPlies(g.moves, book)
  const ratings = { whiteRating: g.white.rating, blackRating: g.black.rating }
  const input = (start: number) => ({ startFen: fens[start], moves: g.moves.slice(start, at + 1), evals: evals.slice(start, at + 2), bookPlies: Math.max(0, bookPlies - start), ...ratings })
  const cls = (start: number) => buildReview({ gameId: id, ...input(start) }).moves.at(-1)!.cls
  const whole = cls(0)
  // En la apertura, desde el principio: la teoría cuenta las jugadas desde la primera.
  let start = at < 14 ? 0 : at - 3
  while (start > 0 && cls(start) !== whole) start--
  const expected = DECIDED[key] ?? byName.get(chesscom.trim())
  if (!expected) throw new Error(`${key}: clase desconocida «${chesscom}»`)
  const pending = PENDING[key]
  if ((whole === expected) === (pending !== undefined)) throw new Error(`${key}: sale «${whole}», se espera «${expected}» y pendiente = ${pending ?? 'no'}. Revisa PENDING`)
  cases.push({ ficha, kind, name: `${move.trim()} (${id})`, expected, ...(pending && { pending }), ...input(start) })
}
if (cases.length !== 36) throw new Error(`Se esperaban 36 ejemplos y hay ${cases.length}`)
writeFileSync('src/lib/review.gold.json', `[\n${cases.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`)
console.log(`${cases.length} ejemplos, ${cases.filter((c) => 'pending' in c).length} pendientes`)
