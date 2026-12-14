// Descarga la base de puzzles de Lichess (CC0) y escribe una muestra filtrada en public/data/puzzles/.
// Uso: node scripts/fetch-puzzles.ts [--per-theme=130] [--per-band=1500]
// El fichero completo (.zst, ~300 MB) se guarda en .cache/ (ignorado por git) y se reutiliza.

import { createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { createInterface } from 'node:readline'
import { createZstdDecompress } from 'node:zlib'
import {
  MAX_BAND, MIN_BAND, BAND_WIDTH, QUALITY,
  StratifiedSampler, dedupeByPosition, fnv1a, isQualityPuzzle, parsePuzzleRow, ratingBand, stratifyThemes, toTuple,
} from './lib/puzzles.ts'

const URL_DB = 'https://database.lichess.org/lichess_db_puzzle.csv.zst'
const CACHE = '.cache/lichess_db_puzzle.csv.zst'
const OUT = 'public/data/puzzles'

const arg = (name: string, def: number) => {
  const a = process.argv.find((x) => x.startsWith(`--${name}=`))
  return a ? Number(a.split('=')[1]) : def
}
const PER_THEME = arg('per-theme', 130) // por (tema, franja)
const PER_BAND = arg('per-band', 1500) // mezcla general por franja

async function download() {
  if (existsSync(CACHE)) return
  mkdirSync('.cache', { recursive: true })
  console.log(`Descargando ${URL_DB}…`)
  const res = await fetch(URL_DB)
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
  const tmp = `${CACHE}.part`
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(tmp))
  renameSync(tmp, CACHE)
}

async function main() {
  await download()
  const sampler = new StratifiedSampler()
  let total = 0
  let kept = 0
  const rl = createInterface({ input: createReadStream(CACHE).pipe(createZstdDecompress()), crlfDelay: Infinity })
  for await (const line of rl) {
    const p = parsePuzzleRow(line)
    if (!p) continue
    total++
    if (!isQualityPuzzle(p)) continue
    kept++
    const band = ratingBand(p.rating)
    const h = fnv1a(p.id)
    sampler.offer(`${band}|*`, PER_BAND, p, h)
    for (const t of stratifyThemes(p)) sampler.offer(`${band}|${t}`, PER_THEME, p, h)
    if (total % 1_000_000 === 0) console.log(`  ${total.toLocaleString()} leídos…`)
  }

  const picked = dedupeByPosition(sampler.result()).sort((a, b) => a.rating - b.rating || a.id.localeCompare(b.id))
  rmSync(OUT, { recursive: true, force: true })
  mkdirSync(OUT, { recursive: true })

  const themes: Record<string, number> = {}
  const bands = []
  for (let band = MIN_BAND; band <= MAX_BAND; band += BAND_WIDTH) {
    const list = picked.filter((p) => ratingBand(p.rating) === band)
    if (!list.length) continue
    for (const p of list) for (const t of p.themes) themes[t] = (themes[t] ?? 0) + 1
    const file = `r${String(band).padStart(4, '0')}.json`
    writeFileSync(`${OUT}/${file}`, JSON.stringify(list.map(toTuple)))
    bands.push({ min: band, max: band === MAX_BAND ? null : band + BAND_WIDTH - 1, file, count: list.length })
  }
  const index = {
    source: 'Lichess puzzle database (https://database.lichess.org/#puzzles)',
    license: 'CC0',
    generated: new Date().toISOString().slice(0, 10),
    format: '[id, fen, movesUci, rating, themes]; fen es la posición ANTES de la primera jugada (del rival); la solución empieza en moves[1]',
    quality: QUALITY,
    perTheme: PER_THEME,
    perBand: PER_BAND,
    total: picked.length,
    bands,
    themes: Object.fromEntries(Object.entries(themes).sort((a, b) => b[1] - a[1])),
  }
  writeFileSync(`${OUT}/index.json`, JSON.stringify(index, null, 1))
  console.log(`Leídos ${total.toLocaleString()}, de calidad ${kept.toLocaleString()}, elegidos ${picked.length.toLocaleString()}`)
  for (const b of bands) console.log(`  ${b.file}: ${b.count}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
