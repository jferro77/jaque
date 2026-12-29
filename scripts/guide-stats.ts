// Frecuencias para las guías de apertura (docs/plan-aperturas.md): qué responden las personas en cada posición.
//
// 1. Extraer (lento, una vez por apertura): guarda en .cache/guides/<id>.txt las partidas de la muestra de Lichess
//    (.cache/, la baja build-explorer.ts) que pasan por la posición de partida de la guía.
//      node scripts/guide-stats.ts extract danes="e4 e5 d4 exd4 c3" [otra="…"]      (varias en una sola pasada)
//    Si una apertura casi no se ve, con --wide entra más gente: media 1000–2300 y también partidas rápidas (alien).
// 2. Consultar (al momento): respuestas en cada posición, sumando las que llegan por otro orden de jugadas.
//      node scripts/guide-stats.ts at danes "e4 e5 d4 exd4 c3" ["…"] [--min=3]
// 3. Escribir las frecuencias que enseña la app (src/content/guide-stats/<id>.json), tras cambiar las líneas de una guía:
//      node scripts/guide-stats.ts write danes
//    Solo las de las trampas, sin tocar las demás:
//      node scripts/guide-stats.ts traps danes
//
// Solo media 1000–1900 y ritmos de 3 minutos o más: es para quien está aprendiendo.

import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { availableParallelism } from 'node:os'
import { PassThrough } from 'node:stream'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { normSan, parseMovetext } from './lib/explorer.ts'
import { fenAfterSans, guideTurn, prefix, sansOf, startsOf, trapBite, type Guide, type GuideStats } from '../src/lib/guide.ts'
import { guideReplies, mergeReplies, readGuideGames, type Replies } from './lib/guideStats.ts'

const MONTH = '2026-11'
const PLIES = 30
const [LO, HI] = [1000, 1900]
const WIDE = { ids: ['alien', 'contra-alien'], hi: 2300 } // guías con la muestra ampliada
const wide = process.argv.includes('--wide')
const args = process.argv.slice(3).filter((a) => !a.startsWith('--'))

async function extract() {
  const roots = args.map((a) => {
    const [id, line] = a.split('=')
    return { id, sans: line.split(' ').map(normSan), out: [] as string[] }
  })
  const file = `.cache/lichess-${MONTH}-sample.pgn.zst`
  if (!existsSync(file)) throw new Error('Falta la muestra: ejecuta antes node scripts/build-explorer.ts')
  const input = new PassThrough()
  const dec = createZstdDecompress()
  dec.on('error', () => input.end()) // la muestra está cortada a media trama
  createReadStream(file).pipe(dec).pipe(input)
  let h: Record<string, string> = {}
  let games = 0
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    if (line.startsWith('[')) {
      const m = /^\[(\w+) "(.*)"\]$/.exec(line)
      if (m) h[m[1]] = m[2]
      continue
    }
    if (!line.trim()) continue
    const { Event = '', WhiteElo, BlackElo, Result } = h
    h = {}
    const avg = (Number(WhiteElo) + Number(BlackElo)) / 2
    const r = Result === '1-0' ? 'w' : Result === '0-1' ? 'b' : Result === '1/2-1/2' ? 'd' : ''
    if (!r || !(avg >= LO && avg < (wide ? WIDE.hi : HI)) || !(wide ? /\b(Bullet|Blitz|Rapid|Classical)\b/ : /\b(Blitz|Rapid|Classical)\b/).test(Event)) continue
    games++
    const cut = PLIES * 40
    let sans: string[] | undefined
    for (const root of roots) {
      sans ??= parseMovetext(line.slice(0, cut), PLIES, line.length > cut)
      if (root.sans.every((s, i) => sans![i] === s)) root.out.push(`${r} ${sans.join(' ')}`)
    }
  }
  mkdirSync('.cache/guides', { recursive: true })
  for (const root of roots) {
    writeFileSync(`.cache/guides/${root.id}.txt`, root.out.join('\n'))
    console.log(`${root.id}: ${root.out.length} partidas de ${games}`)
  }
}

/** Cuenta repartiendo las partidas entre varios hilos (seguir el tablero de cada una es lo lento). */
async function count(id: string, lines: string[][]) {
  const parts = Math.max(4, Math.min(12, availableParallelism() - 2))
  return mergeReplies(
    await Promise.all(
      Array.from({ length: parts }, (_, part) =>
        new Promise<Map<string, Replies>>((resolve, reject) => {
          new Worker(new URL(import.meta.url), { workerData: { id, lines, part, parts } }).once('message', resolve).once('error', reject)
        }),
      ),
    ),
  )
}

async function at() {
  const [id, ...lines] = args
  const min = Number(process.argv.find((a) => a.startsWith('--min='))?.slice(6) ?? 3)
  for (const [line, r] of await count(id, lines.map((l) => l.split(' ')))) {
    console.log(`${line}\n  ${r.n} partidas · ganan blancas ${r.n ? Math.round((100 * r.white) / r.n) : 0} %`)
    const row = (m: { san: string; n: number; white: number }) => `${m.san} ${m.n} (${Math.round((100 * m.n) / r.moved)} %, b ${Math.round((100 * m.white) / m.n)})`
    console.log(`  ${r.moves.filter((m) => m.n >= min).map(row).join(' · ')}`)
  }
}

/** Qué contestan a los cebos. La jugada que pica va siempre, aunque no se haya visto. */
async function trapPos(id: string, g: Guide): Promise<GuideStats['pos']> {
  const traps = g.traps ?? []
  if (!traps.length) return {}
  const seen = await count(id, traps.map((t) => trapBite(t).san.split(' ')))
  return Object.fromEntries(
    traps.map((t) => {
      const r = seen.get(trapBite(t).san)!
      const falls = new Set(traps.filter((x) => trapBite(x).san === trapBite(t).san).map((x) => normSan(trapBite(x).move)))
      return [trapBite(t).san, { n: r.moved, moves: r.moves.filter((m) => falls.has(m.san) || (m.n >= 3 && m.n * 100 >= r.moved)).map((m) => [m.san, m.n, m.white]) }]
    }),
  )
}

async function writeTraps() {
  for (const id of args) {
    const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
    const file = `src/content/guide-stats/${id}.json`
    const stats = JSON.parse(readFileSync(file, 'utf8')) as GuideStats
    // Las que ya cuentan las líneas se quedan como están.
    stats.pos = { ...(await trapPos(id, g)), ...stats.pos }
    writeFileSync(file, JSON.stringify({ ...stats, pos: Object.fromEntries(Object.entries(stats.pos)) }) + '\n')
    console.log(`${id}: ${(g.traps ?? []).map((t) => { const p = stats.pos[trapBite(t).san]; return `${t.id} ${p.moves.find((m) => m[0] === normSan(trapBite(t).move))?.[1] ?? 0}/${p.n}` }).join(' · ')}`)
  }
}

/** Solo las posiciones en que mueve el rival, que es lo que se enseña. */
async function write() {
  for (const id of args) {
    const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
    const at = new Set(g.lines.flatMap((l) => sansOf(l.san).flatMap((_, i) => (i > 0 && !guideTurn(g.color, i) ? [prefix(l.san, i)] : []))))
    const named = new Set(g.lines.filter((l) => l.from).map((l) => prefix(l.san, l.from))) // van siempre, aunque no se haya visto ninguna
    const pos: GuideStats['pos'] = {}
    const seen = await count(id, [...new Set([...at, ...startsOf(g)])].map((k) => k.split(' ')))
    // Partidas que llegaron a la apertura por cualquiera de sus comienzos (dos que acaban en la misma posición son uno).
    const begun = new Map(startsOf(g).map((s) => [fenAfterSans(s).split(' ').slice(0, 4).join(' '), seen.get(s)!]))
    const sum = (f: (r: Replies) => number) => [...begun.values()].reduce((a, r) => a + f(r), 0)
    const [white, draws, n] = [sum((r) => r.white), sum((r) => r.draws), sum((r) => r.n)]
    for (const s of startsOf(g)) if (!at.has(s)) seen.delete(s)
    for (const [k, r] of seen) {
      // Las raras se quedan fuera, salvo las que la guía contesta.
      const taught = new Set(g.lines.filter((l) => l.san.startsWith(k + ' ')).map((l) => normSan(sansOf(l.san)[k.split(' ').length])))
      if (r.moved || named.has(k)) pos[k] = { n: r.moved, moves: r.moves.filter((m) => taught.has(m.san) || (m.n >= 3 && m.n * 100 >= r.moved)).map((m) => [m.san, m.n, m.white]) }
    }
    mkdirSync('src/content/guide-stats', { recursive: true })
    for (const [k, p] of Object.entries(await trapPos(id, g))) pos[k] ??= p
    const stats: GuideStats = { source: `lichess ${MONTH}`, band: [LO, WIDE.ids.includes(id) ? WIDE.hi : HI], results: [white, draws, n - white - draws], pos }
    writeFileSync(`src/content/guide-stats/${id}.json`, JSON.stringify(stats) + '\n')
    console.log(`${id}: ${Object.keys(pos).length} posiciones`)
  }
}

if (!isMainThread) {
  const { id, lines, part, parts } = workerData as { id: string; lines: string[][]; part: number; parts: number }
  parentPort!.postMessage(guideReplies(readGuideGames(id, part, parts), lines))
} else if (process.argv[2] === 'extract') await extract()
else if (process.argv[2] === 'at') await at()
else if (process.argv[2] === 'write') await write()
else if (process.argv[2] === 'traps') await writeTraps()
else console.log('Uso: ver la cabecera de scripts/guide-stats.ts')
