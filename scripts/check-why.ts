/**
 * Mide las explicaciones de los fallos (`explain`, `lib/moveWhy.ts`) sobre las partidas del banco de Chess.com: cuántas
 * dicen una causa concreta, cuántas se quedan en «pasas de… a…» y una muestra para leerlas con su FEN.
 *
 * Usa las evaluaciones que deja `npm run eval:review` en `.cache/` (ejecútalo antes). Las revisiones se guardan en
 * `.cache/check-why.json`; `--fresh` las rehace (tras cambiar la clasificación).
 *
 * Uso: npm run check:why -- [--fresh] [--kind=free] [--step=20]
 */
import { execFile } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'
import { analyzeGame, type SearchOptions } from '../src/lib/analyzeGame.ts'
import { lineBalance, materialCost } from '../src/lib/moveWhy.ts'
import { positionalCause } from '../src/lib/posCause.ts'
import { bookPositions, ERROR_CLASSES, explain, type MoveReview, type PositionEval } from '../src/lib/review.ts'
import type { ImportedGame } from '../src/lib/types.ts'

const arg = (name: string, def: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def
const FILE = '.cache/check-why.json'
/** Procesos a la vez al rehacer las revisiones (uno solo tarda más de 2 minutos). */
const SHARDS = 6

/** Revisa una de cada `SHARDS` partidas. */
async function build(shard: number): Promise<MoveReview[][]> {
  const cache: Record<string, PositionEval> = JSON.parse(readFileSync('.cache/eval-review/evals-mpv3.json', 'utf8'))
  const openings: string[][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
  const bookEpds = bookPositions(openings.map((o) => o[3].split(' ')))
  const out: MoveReview[][] = []
  let n = 0
  for (const f of ['chesscom-reviews', 'chesscom-reviews-2'])
    for (const g of JSON.parse(readFileSync(`scripts/fixtures/${f}.json`, 'utf8')).games) {
      if (n++ % SHARDS !== shard) continue
      const game = { id: g.id, moves: g.moves, whiteRating: g.white.rating, blackRating: g.black.rating, result: '*' } as ImportedGame
      const analyse = async (fen: string, _depth: number, _lane: number, { only }: SearchOptions = {}) => {
        const e = cache[`16|${fen}${only ? `|${only}` : ''}`]
        if (!e) throw new Error('Faltan evaluaciones: ejecuta antes «npm run eval:review»')
        return e
      }
      out.push((await analyzeGame(game, analyse, { bookEpds, depth: 16, bookDepth: 16 })).moves)
    }
  return out
}

const shardFile = (k: number) => `.cache/check-why-${k}.json`
const shard = arg('shard', '')
if (shard) {
  writeFileSync(shardFile(Number(shard)), JSON.stringify(await build(Number(shard))))
  process.exit(0)
}

async function buildAll(): Promise<MoveReview[][]> {
  const ks = Array.from({ length: SHARDS }, (_, k) => k)
  await Promise.all(ks.map((k) => promisify(execFile)(process.execPath, [process.argv[1], `--shard=${k}`])))
  const all = ks.flatMap((k) => JSON.parse(readFileSync(shardFile(k), 'utf8')) as MoveReview[][])
  ks.forEach((k) => rmSync(shardFile(k)))
  writeFileSync(FILE, JSON.stringify(all))
  return all
}

const games: MoveReview[][] = existsSync(FILE) && !process.argv.includes('--fresh') ? JSON.parse(readFileSync(FILE, 'utf8')) : await buildAll()
const count: Record<string, number> = {}
const rows: { kind: string; text: string }[] = []
let vague = 0
let noCause = 0
let falseLoss = 0
for (const moves of games)
  moves.forEach((m, i) => {
    if (!ERROR_CLASSES.includes(m.cls)) return
    const mated = (m.evalAfter.mate ?? 0) * (m.color === 'w' ? 1 : -1) < 0
    const cost = mated ? null : materialCost(m.fenBefore, m.uci, m.replyPv, m.bestPv)
    const pos = mated || cost ? null : positionalCause(m.fenBefore, m.uci, m.replyPv, m.bestPv, true, m.wpBefore - m.wpAfter)
    const text = explain(m, undefined, true, moves[i - 1])
    const kind = mated ? 'mate' : cost ? cost.kind : text.includes('El problema es') ? 'amenaza' : pos ? pos.kind : text.includes('no pierde material.') ? 'cambio' : 'situación'
    count[kind] = (count[kind] ?? 0) + 1
    const net = lineBalance(m.fenBefore, [m.uci, ...m.replyPv])?.net
    if (/Pierdes (?!un tiempo|la pareja)|gratis|solo recibes|sin defensa|Había que salvar/.test(text) && (net ?? 0) >= 0) falseLoss++
    if (kind === 'situación' || kind === 'cambio') noCause++
    if (kind === 'situación' && !/Mejor era [^:]*: |Tenías mate/.test(text)) vague++
    rows.push({ kind, text: `[${kind}] ${m.cls} · ${m.fenBefore} · ${m.san}\n    ${text}` })
  })
console.log(`${rows.length} fallos:`, count)
console.log(`Sin causa en la jugada hecha: ${noCause} (${Math.round((100 * noCause) / rows.length)} %)`)
console.log(`Sin causa ni idea: ${vague} (${Math.round((100 * vague) / rows.length)} %) · dicen que pierdes material sin perderlo: ${falseLoss}\n`)
const only = arg('kind', '')
rows
  .filter((r) => !only || r.kind === only)
  .filter((_, i) => i % Number(arg('step', '40')) === 0)
  .forEach((r) => console.log(r.text))
