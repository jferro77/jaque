// NEW-015 · Estadísticas de apertura precalculadas → public/data/explorer/n<nivel>.json
//
// Fuente (por orden de preferencia, ver docs/explorer-data.md):
//   1. API del explorador de Lichess: se prueba con una petición; desde 2026 responde 401 sin sesión, así que
//      no se usa (no metemos tokens en un script del repositorio).
//   2. Muestra de la base abierta de partidas de Lichess (CC0): los primeros SAMPLE_MB de un mes, en .cache/.
//
// Uso: node scripts/build-explorer.ts [--month=2026-11] [--mb=1200]

import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import { PassThrough, Readable } from 'node:stream'
import { Chess } from 'chess.js'
import { addLine, BANDS, countGame, gameLevels, newNode, nodeTotal, normSan, parseMovetext, pickMoves, type MoveTuple, type Node } from './lib/explorer.ts'

const arg = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d
const MONTH = arg('month', '2026-11')
const SAMPLE_MB = Number(arg('mb', '1200'))
const URL_DB = `https://database.lichess.org/standard/lichess_db_standard_rated_${MONTH}.pgn.zst`
const CACHE = `.cache/lichess-${MONTH}-sample.pgn.zst`
/** Posiciones con menos partidas no se guardan: el porcentaje no diría nada. */
const MIN_GAMES = 20

type Rep = { id: string; level: number; lines: { san: string }[] }

async function probeApi(): Promise<string> {
  try {
    const r = await fetch('https://explorer.lichess.ovh/lichess?variant=standard&fen=rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR%20w%20KQkq%20-%200%201&moves=1&topGames=0&recentGames=0')
    return `HTTP ${r.status}`
  } catch (e) {
    return String(e)
  }
}

async function ensureSample() {
  if (existsSync(CACHE) && statSync(CACHE).size >= SAMPLE_MB * 2 ** 20 * 0.99) return
  mkdirSync('.cache', { recursive: true })
  console.log(`Descargando ${SAMPLE_MB} MB de ${URL_DB}…`)
  const r = await fetch(URL_DB, { headers: { Range: `bytes=0-${SAMPLE_MB * 2 ** 20 - 1}` } })
  if (!r.ok || !r.body) throw new Error(`HTTP ${r.status}`)
  const { createWriteStream } = await import('node:fs')
  const { pipeline } = await import('node:stream/promises')
  await pipeline(Readable.fromWeb(r.body as never), createWriteStream(CACHE))
}

/** Repertorios del curso, con la SAN normalizada (chess.js, sin jaques). */
function loadRepertoires(): Rep[] {
  const dir = 'src/content/repertoires'
  return readdirSync(dir).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Rep)
}

function lineSans(san: string): string[] {
  const c = new Chess()
  return san.split(' ').map((s) => normSan(c.move(s).san))
}

const epd = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

/** Recorre el árbol y saca las posiciones con datos suficientes (las del repertorio y un nivel más). */
function collect(node: Node, c: Chess, out: Record<string, MoveTuple[]>) {
  if (nodeTotal(node) >= MIN_GAMES) {
    const moves = pickMoves(node)
    const key = epd(c)
    if (moves.length && !out[key]) out[key] = moves
  }
  if (!node.rep) return
  for (const [san, m] of node.moves) {
    if (!m.child) continue
    try {
      c.move(san)
    } catch {
      continue // una jugada mal escrita en el PGN: se ignora
    }
    collect(m.child, c, out)
    c.undo()
  }
}

async function main() {
  console.log(`API del explorador: ${await probeApi()} → se usa la base abierta de partidas`)
  await ensureSample()

  const reps = loadRepertoires()
  const roots = new Map<number, Node>()
  const maxPly = new Map<number, number>()
  for (const r of reps) {
    const root = roots.get(r.level) ?? newNode(true)
    roots.set(r.level, root)
    for (const l of r.lines) {
      const sans = lineSans(l.san)
      addLine(root, sans)
      maxPly.set(r.level, Math.max(maxPly.get(r.level) ?? 0, sans.length + 1))
    }
  }
  const deepest = Math.max(...maxPly.values())

  const games = new Map<number, number>()
  let seen = 0
  let h: Record<string, string> = {}
  const input = new PassThrough()
  const dec = createZstdDecompress()
  // La muestra está cortada a media trama: el final da error y se ignora (ya se han leído las partidas enteras).
  dec.on('error', () => input.end())
  createReadStream(CACHE).pipe(dec).pipe(input)
  const rl = createInterface({ input, crlfDelay: Infinity })
  const t0 = Date.now()
  for await (const line of rl) {
    if (line.startsWith('[')) {
      const m = /^\[(\w+) "(.*)"\]$/.exec(line)
      if (m) h[m[1]] = m[2]
      continue
    }
    if (!line.trim()) continue
    seen++
    const levels = gameLevels(h.Event ?? '', Number(h.WhiteElo), Number(h.BlackElo))
    const result = h.Result === '1-0' ? 1 : h.Result === '0-1' ? 0 : h.Result === '1/2-1/2' ? 0.5 : -1
    h = {}
    if (!levels.length || result < 0) continue
    // Con los comentarios de reloj cada jugada ocupa ~30 caracteres.
    const cut = deepest * 40
    const sans = parseMovetext(line.slice(0, cut), deepest, line.length > cut)
    for (const l of levels) {
      countGame(roots.get(l)!, sans.slice(0, maxPly.get(l)), result)
      games.set(l, (games.get(l) ?? 0) + 1)
    }
    if (seen % 500_000 === 0) console.log(`${seen} partidas leídas (${Math.round((Date.now() - t0) / 1000)} s)`)
  }

  mkdirSync('public/data/explorer', { recursive: true })
  for (const [level, root] of [...roots].sort(([a], [b]) => a - b)) {
    const pos: Record<string, MoveTuple[]> = {}
    collect(root, new Chess(), pos)
    const data = {
      source: `Lichess open database, ${MONTH} (primeros ${SAMPLE_MB} MB): https://database.lichess.org/`,
      license: 'CC0',
      generated: new Date().toISOString().slice(0, 10),
      band: BANDS[level],
      speeds: 'blitz, rapid, classical',
      games: games.get(level) ?? 0,
      format: '{ epd: [[san, partidas, victorias blancas, tablas], …] }',
      pos,
    }
    const file = `public/data/explorer/n${level}.json`
    writeFileSync(file, JSON.stringify(data))
    console.log(`${file}: ${Object.keys(pos).length} posiciones, ${data.games} partidas, ${Math.round(statSync(file).size / 1024)} KB`)
  }
  console.log(`${seen} partidas leídas en ${Math.round((Date.now() - t0) / 1000)} s`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
