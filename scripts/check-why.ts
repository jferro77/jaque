/**
 * Mide las explicaciones (`explain`, `lib/moveWhy.ts`) sobre las partidas del banco de Chess.com: cuántos fallos dicen una
 * causa concreta, cuántas jugadas buenas dicen para qué sirven y qué plan sigue, y una muestra para leerlas con su FEN.
 *
 * Usa las evaluaciones que deja `npm run eval:review` en `.cache/` (ejecútalo antes). Las revisiones se guardan en
 * `.cache/check-why.json`; `--fresh` las rehace (tras cambiar la clasificación).
 *
 * Uso: npm run check:why -- [--fresh] [--group=good|bad] [--kind=free] [--grep=texto] [--step=20] [--from=3]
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

/** Fin de frase: un punto que no es el de un número de jugada («17. Cb3»). */
const END = '(?<! \\d+)\\.(?= |$)'
const GENERIC = [
  '(Mejor era|Tenías mate) .*?',
  'No veo una causa clara: .*?',
  'Casi perfecta',
  'No había nada mejor',
  'Razonable',
  'Era la única jugada legal',
  'Sigue la teoría.*?',
  'El rival acababa de fallar .*?',
  'Ibas ganando y dejas .*?',
  'Cambiar \\w+ por \\w+ no pierde material',
  '(No pierdes material, pero p|P)asas de .*?',
  'Sigues en .*?',
  'Tu (des)?ventaja (baja|crece) de .*?',
].map((x) => new RegExp(x + END, 'g'))
/** ¿Dice la explicación algo de la propia jugada, además de las frases que valen para cualquiera? */
const concrete = (text: string) => GENERIC.reduce((s, re) => s.replace(re, ''), text).trim() !== ''

interface Row {
  kind: string
  bad: boolean
  /** Dice algo concreto de la propia jugada o de lo que viene después. */
  says: boolean
  vague: boolean
  falseLoss: boolean
  plan: boolean
  text: string
}

function measure(m: MoveReview, prev?: MoveReview): Row {
  const bad = ERROR_CLASSES.includes(m.cls)
  const text = explain(m, undefined, true, prev)
  const mated = (m.evalAfter.mate ?? 0) * (m.color === 'w' ? 1 : -1) < 0
  const cost = !bad || mated ? null : materialCost(m.fenBefore, m.uci, m.replyPv, m.bestPv)
  const pos = !bad || mated || cost ? null : positionalCause(m.fenBefore, m.uci, m.replyPv, m.bestPv, true, m.wpBefore - m.wpAfter)
  const kind = !bad ? m.cls : mated ? 'mate' : cost ? cost.kind : text.includes('El problema es') ? 'amenaza' : pos ? pos.kind : text.includes('no pierde material.') ? 'cambio' : 'situación'
  const net = bad ? (lineBalance(m.fenBefore, [m.uci, ...m.replyPv])?.net ?? 0) : 0
  return {
    kind,
    bad,
    says: concrete(text),
    vague: bad && !concrete(text) && !/Mejor era [^:]*: |para jugar luego|Tenías mate/.test(text),
    falseLoss: bad && /Pierdes (?!un tiempo|la pareja)|gratis|solo recibes|sin defensa|Había que salvar/.test(text) && net >= 0,
    plan: /Plan: |Si [^,]*, sigue |para jugar luego /.test(text),
    text: `[${kind}] ${m.cls} · ${m.fenBefore} · ${m.san} · mejor ${m.bestPv.slice(0, 6).join(' ')} · sigue ${m.replyPv.join(' ')}\n    ${text}`,
  }
}

// Explicar todas las jugadas en un solo proceso tarda minutos: se reparten las partidas.
const part = arg('part', '')
if (part) {
  writeFileSync(`.cache/check-why-rows-${part}.json`, JSON.stringify(games.map((moves, g) => (g % SHARDS === Number(part) ? moves.map((m, i) => measure(m, moves[i - 1])) : []))))
  process.exit(0)
}
const parts = await Promise.all(
  Array.from({ length: SHARDS }, async (_, k) => {
    await promisify(execFile)(process.execPath, [process.argv[1], `--part=${k}`])
    const f = `.cache/check-why-rows-${k}.json`
    const rows: Row[][] = JSON.parse(readFileSync(f, 'utf8'))
    rmSync(f)
    return rows
  }),
)
const rows = games.flatMap((_, g) => parts[g % SHARDS][g])
const pct = (n: number, of: number) => `${n} de ${of} (${Math.round((100 * n) / of)} %)`
const errors = rows.filter((r) => r.bad)
const good = rows.filter((r) => !r.bad && r.kind !== 'forced')
const count: Record<string, number> = {}
for (const r of errors) count[r.kind] = (count[r.kind] ?? 0) + 1
console.log(`${errors.length} fallos:`, count)
console.log(`Sin causa en la jugada hecha: ${pct(errors.filter((r) => !r.says).length, errors.length)}`)
console.log(`Sin causa ni idea: ${pct(errors.filter((r) => r.vague).length, errors.length)} · dicen que pierdes material sin perderlo: ${errors.filter((r) => r.falseLoss).length}`)
console.log(`Buenas con algo concreto: ${pct(good.filter((r) => r.says).length, good.length)} · con plan: ${pct(good.filter((r) => r.plan).length, good.length)}`)
for (const cls of new Set(good.map((r) => r.kind))) console.log(`  ${cls}: ${pct(good.filter((r) => r.kind === cls && r.says).length, good.filter((r) => r.kind === cls).length)}`)
console.log('')
const only = arg('kind', '')
const group = arg('group', '')
const grep = arg('grep', '')
rows
  .filter((r) => (!only || r.kind === only) && (!group || (group === 'bad') === r.bad) && (!grep || r.text.includes(grep)))
  .filter((_, i) => i % Number(arg('step', '40')) === Number(arg('from', '0')))
  .forEach((r) => console.log(r.text))
