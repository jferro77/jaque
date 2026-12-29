// Cómo es cada apertura, medido (src/lib/openingFacts.ts): de ahí salen las recomendaciones y la búsqueda por lo que quieres.
//   node scripts/opening-facts.ts extract   → .cache/openings/<id>.txt, de la muestra de Lichess (≈2 min)
//   node scripts/opening-facts.ts           → src/content/openingFacts.json (la primera vez, varios minutos de motor)
// Se repite al añadir una apertura a src/content/openingIndex.ts o al cambiar las líneas de su guía o repertorio.

import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fork } from 'node:child_process'
import { createRequire } from 'node:module'
import { availableParallelism } from 'node:os'
import { PassThrough } from 'node:stream'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { Chess } from 'chess.js'
import { OPENINGS, type OpeningEntry } from '../src/content/openingIndex.ts'
import type { Guide } from '../src/lib/guide.ts'
import { resultShares, type GuideFacts } from '../src/lib/guideFacts.ts'
import { guidePositions } from '../src/lib/guideFactsBuild.ts'
import { kingsApart, movesToLearn, type OpeningFacts } from '../src/lib/openingFacts.ts'
import { SLOT_COLOR, type RepOption } from '../src/lib/repertoire.ts'
import { normSan, parseMovetext } from './lib/explorer.ts'
import { cachedEngine } from './lib/engine.ts'
import { parseInfo } from '../src/lib/uci.ts'

const SAMPLE = '.cache/lichess-2026-11-sample.pgn.zst'
const DIR = '.cache/openings'
/** Media de los dos jugadores, en tres tramos que pesan igual: así una apertura no parece distinta solo por quién la juega. */
const BANDS = [1000, 1300, 1600, 1900]
/** Partidas que mira el motor, por tramo. */
const PER_BAND = 150
/** Se busca a DEPTH y cada error grave se confirma a CONFIRM. */
const DEPTH = 9
const CONFIRM = 14
/** Error grave: cuesta dos peones o más (con las ventajas ya enormes recortadas). */
const GRAVE = 200
const CAP = 1000
/** Tope de partidas que se guardan por tramo: de sobra para contar. */
const MAX = 2000
/** Se mira hasta la jugada 12. */
const PLIES = 24
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
/** Líneas con las que se empieza: las de cada repertorio o, si no hay, las de la guía hasta «Saber defenderme». */
const taught = (o: OpeningEntry): { san: string }[][] =>
  o.reps
    ? o.reps.map((r) => (read(`src/content/repertoires/${r}.json`) as RepOption).lines)
    : [(read(`src/content/guides/${o.guide}.json`) as Guide).lines.filter((l) => l.depth <= 2)]
const epd = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

async function extract() {
  const roots = OPENINGS.map((o) => {
    const c = new Chess()
    const sans = o.start.split(' ')
    for (const s of sans) c.move(s)
    return { id: o.id, sans, sides: [0, 1].map((k) => sans.filter((_, i) => i % 2 === k).map(normSan)), key: epd(c), seen: [0, 0, 0], out: [] as string[] }
  })
  const input = new PassThrough()
  const dec = createZstdDecompress()
  dec.on('error', () => input.end()) // la muestra está cortada a media trama
  createReadStream(SAMPLE).pipe(dec).pipe(input)
  let h: Record<string, string> = {}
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
    if (!r || !(avg >= BANDS[0] && avg < BANDS[3]) || !/\b(Blitz|Rapid|Classical)\b/.test(Event)) continue
    const band = BANDS.findLastIndex((b) => avg >= b)
    if (roots.every((o) => o.seen[band] >= MAX)) continue
    const head = parseMovetext(line.slice(0, 30 * 40), 30, line.length > 1200)
    let all = 0
    for (const o of roots) {
      if (o.seen[band] >= MAX) continue
      const reach = o.sans.length + 4
      if (![0, 1].every((k) => o.sides[k].every((s) => head.some((x, i) => i % 2 === k && i < reach && x === s)))) continue
      const c = new Chess()
      let at = o.sans.every((x, i) => normSan(x) === head[i]) ? o.sans.length : -1
      for (let i = 0; i < Math.min(reach, head.length) && at < 0; i++) {
        try {
          c.move(head[i])
        } catch {
          break
        }
        if (epd(c) === o.key) at = i + 1
      }
      if (at < 0) continue
      all ||= parseMovetext(line, 999).length
      o.seen[band]++
      o.out.push([r, band, all, /#/.test(line) ? 1 : 0, at, head.join(' ')].join(' '))
    }
  }
  mkdirSync(DIR, { recursive: true })
  for (const o of roots) {
    writeFileSync(`${DIR}/${o.id}.txt`, o.out.join('\n'))
    console.log(o.id, o.out.length, [0, 1, 2].map((b) => o.out.filter((l) => l[2] === String(b)).length).join(' '))
  }
}

interface Game { result: string; band: number; plies: number; mate: boolean; start: number; sans: string[] }
const games = (id: string): Game[] =>
  readFileSync(`${DIR}/${id}.txt`, 'utf8').split('\n').map((l) => {
    const [result, band, plies, mate, start, ...sans] = l.split(' ')
    return { result, band: Number(band), plies: Number(plies), mate: mate === '1', start: Number(start), sans }
  })

/** Quién comete el primer error grave antes de la jugada 12 («w», «b» o «-»), por partida. Va en procesos aparte. */
async function firstErrors(list: { key: string; start: number; sans: string[] }[]): Promise<Record<string, string>> {
  const engine = createRequire(import.meta.url)('stockfish')('lite-single', (l: string) => listener(l)) as { processCommand(c: string): void }
  let listener: (l: string) => void = () => {}
  engine.processCommand('setoption name Hash value 16')
  /** Ventaja de las blancas, recortada. */
  const white = (fen: string, depth: number) =>
    new Promise<number>((resolve) => {
      let cp = 0
      listener = (l) => {
        const i = parseInfo(l)
        if (i) cp = i.mate !== undefined ? CAP * Math.sign(i.mate) : (i.cp ?? cp)
        if (l.startsWith('bestmove')) resolve((fen.split(' ')[1] === 'w' ? 1 : -1) * Math.max(-CAP, Math.min(CAP, cp)))
      }
      engine.processCommand(`position fen ${fen}`)
      engine.processCommand(`go depth ${depth}`)
    })
  const out: Record<string, string> = {}
  for (const g of list) {
    const c = new Chess()
    for (const s of g.sans.slice(0, g.start)) c.move(s)
    let prev = await white(c.fen(), DEPTH)
    let who = '-'
    for (let i = g.start; i < Math.min(PLIES, g.sans.length); i++) {
      const before = c.fen()
      c.move(g.sans[i])
      if (c.isGameOver()) break
      const now = await white(c.fen(), DEPTH)
      const side = i % 2 ? -1 : 1
      if (side * (prev - now) >= GRAVE && side * ((await white(before, CONFIRM)) - (await white(c.fen(), CONFIRM))) >= GRAVE) {
        who = side > 0 ? 'w' : 'b'
        break
      }
      prev = now
    }
    out[g.key] = who
  }
  return out
}

/** Lo peor que te queda siguiendo lo que enseña Jaque, como en la ficha de las guías (scripts/guide-facts.ts). */
async function worstOf(id: string): Promise<number> {
  const o = OPENINGS.find((x) => x.id === id)!
  const quick = read('.cache/repertoire-eval.json') as Record<string, { played: number }>
  const color = SLOT_COLOR[o.slot]
  const at = guidePositions({ start: o.start, color, lines: taught(o).flat() } as Guide).map(({ fen, san }) => {
    const m = new Chess(fen).move(san)
    const score = quick[`12|${fen.split(' ').slice(0, 4).join(' ')}|${m.from}${m.to}${m.promotion ?? ''}`]?.played
    if (score === undefined) throw new Error(`${id}: falta pasar antes npm run validate:content -- --repertoires`)
    return { fen: m.after, score }
  })
  const engine = cachedEngine(`${DIR}/worst-${id}.json`, 1)
  let worst = Infinity
  for (const p of at.sort((a, b) => a.score - b.score).slice(0, 6)) {
    const top = (await engine.analyse(p.fen, 20)).lines[0]
    worst = Math.min(worst, top?.mate !== undefined ? -10000 * Math.sign(top.mate) : -(top?.cp ?? 0))
  }
  engine.close()
  return worst
}

/** Hace el trabajo en otro proceso: un motor en cada uno. */
function inChild<T>(job: 'errors' | 'worst', data: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const p = fork(import.meta.filename, [job])
    p.once('message', (m) => resolve(m as T))
    p.once('error', reject)
    p.once('exit', (code) => code && reject(new Error(`${job}: ${code}`)))
    p.send(data as string)
  })
}

const job = process.argv[2]
if (job === 'extract') await extract()
else if (job === 'errors' || job === 'worst')
  process.once('message', async (data) => {
    const out = job === 'errors' ? await firstErrors(data as never) : await worstOf(data as string)
    process.send!(out, () => process.exit(0))
  })
else {
  const cacheFile = `${DIR}/errors.json`
  const cache: Record<string, string> = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {}
  const todo: { key: string; start: number; sans: string[] }[] = []
  const looked = new Map(OPENINGS.map((o) => [o.id, [0, 1, 2].flatMap((b) => games(o.id).filter((g) => g.band === b).slice(0, PER_BAND))]))
  const keyOf = (id: string, g: Game) => `${id} ${g.sans.slice(0, PLIES).join(' ')}`
  for (const [id, gs] of looked) for (const g of gs) if (!(keyOf(id, g) in cache)) todo.push({ key: keyOf(id, g), start: g.start, sans: g.sans })
  const procs = Math.max(2, Math.min(10, availableParallelism() - 4))
  console.log(`${todo.length} partidas para el motor en ${procs} procesos`)
  if (todo.length)
    for (const part of await Promise.all(Array.from({ length: procs }, (_, k) => inChild<Record<string, string>>('errors', todo.filter((_, i) => i % procs === k))))) Object.assign(cache, part)
  writeFileSync(cacheFile, JSON.stringify(cache))
  const guides = read('src/content/guideFacts.json') as Record<string, GuideFacts>
  const worst = await Promise.all(OPENINGS.map((o) => (o.guide ? guides[o.guide].worst : inChild<number>('worst', o.id))))
  const out: Record<string, OpeningFacts> = {}
  for (const [k, o] of OPENINGS.entries()) {
    const me = o.slot === 'white' ? 'w' : 'b'
    const all = games(o.id)
    const gs = looked.get(o.id)!
    /** Media de los tramos con partidas suficientes, todos con el mismo peso. */
    const even = (list: Game[], f: (g: Game) => number, digits = 0) => {
      const by = [0, 1, 2].map((b) => list.filter((g) => g.band === b)).filter((x) => x.length >= 60)
      const mean = by.reduce((a, x) => a + x.reduce((s, g) => s + f(g), 0) / x.length, 0) / by.length
      return Math.round(mean * 10 ** digits) / 10 ** digits
    }
    const who = (g: Game) => cache[keyOf(o.id, g)]
    const pawnsOff = (g: Game) => {
      const c = new Chess()
      for (const s of g.sans.slice(0, PLIES)) c.move(s)
      return 16 - (c.fen().split(' ')[0].match(/p/gi)?.length ?? 0)
    }
    const rival = even(gs, (g) => (![me, '-'].includes(who(g)) ? 100 : 0))
    const none = even(gs, (g) => (who(g) === '-' ? 100 : 0))
    const results = o.guide && guides[o.guide].results // el mismo dato que su ficha sincera
    out[o.id] = {
      games: all.length,
      looked: gs.length,
      first: [rival, none, 100 - rival - none],
      mates: even(all, (g) => (g.mate && g.result === me && g.plies <= 50 ? 100 : 0), 1),
      win: results ? resultShares({ results })[0] : even(all, (g) => (g.result === me ? 100 : 0)),
      pawns: even(gs, pawnsOff, 1),
      worst: worst[k],
      study: taught(o).map((lines) => movesToLearn(lines, SLOT_COLOR[o.slot])),
      ...(kingsApart(taught(o)[0][0].san) && { race: true as const }),
    }
    console.log(o.id, JSON.stringify(out[o.id]))
  }
  writeFileSync('src/content/openingFacts.json', `{\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`)
}
