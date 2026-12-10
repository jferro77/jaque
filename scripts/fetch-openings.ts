// Descarga las aperturas de lichess-org/chess-openings (CC0) → public/data/openings.json
// Uso: node scripts/fetch-openings.ts

import { mkdirSync, writeFileSync } from 'node:fs'
import { parseOpeningsTsv, type OpeningTuple } from './lib/openings.ts'

const BASE = 'https://raw.githubusercontent.com/lichess-org/chess-openings/master'

async function main() {
  const all: OpeningTuple[] = []
  for (const f of ['a', 'b', 'c', 'd', 'e']) {
    const res = await fetch(`${BASE}/${f}.tsv`)
    if (!res.ok) throw new Error(`${f}.tsv: HTTP ${res.status}`)
    all.push(...parseOpeningsTsv(await res.text()))
  }
  mkdirSync('public/data', { recursive: true })
  const data = {
    source: 'https://github.com/lichess-org/chess-openings',
    license: 'CC0',
    generated: new Date().toISOString().slice(0, 10),
    format: '[eco, name, pgn, movesUci, epd]',
    openings: all,
  }
  writeFileSync('public/data/openings.json', JSON.stringify(data))
  console.log(`${all.length} aperturas escritas en public/data/openings.json`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
