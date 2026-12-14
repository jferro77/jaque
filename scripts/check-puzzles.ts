// Comprueba los puzzles de public/data/puzzles: legalidad, mates, duplicados, franjas, temas e índice.
// Uso: node scripts/check-puzzles.ts [--report=docs/jaque-improvement/puzzle-check.md]
// Sale con código 1 si hay algún «error nuestro»; los «datos de Lichess» solo se informan.

import { readFileSync, writeFileSync } from 'node:fs'
import { checkAll, KINDS, summarize, type IndexFile } from './lib/checkPuzzles.ts'

const DIR = 'public/data/puzzles'
const report = process.argv.find((a) => a.startsWith('--report='))?.split('=')[1]

const index = JSON.parse(readFileSync(`${DIR}/index.json`, 'utf8')) as IndexFile
const files = Object.fromEntries(index.bands.map((b) => [b.file, JSON.parse(readFileSync(`${DIR}/${b.file}`, 'utf8')) as unknown[]]))
const summary = summarize(checkAll(index, files))

const label = { ours: 'error nuestro', lichess: 'dato de Lichess' }
const lines = [
  `# Comprobación de puzzles`,
  '',
  `Generado con \`node scripts/check-puzzles.ts\` sobre ${index.total} puzzles (${index.bands.length} franjas, datos del ${(index as unknown as { generated?: string }).generated ?? '?'}).`,
  '',
  '| Tipo | Origen | Nº | Ejemplos |',
  '|---|---|---|---|',
  ...summary.map((s) => `| ${KINDS[s.kind].text} | ${label[s.origin]} | ${s.count} | ${s.examples.join(', ')} |`),
]
if (!summary.length) lines.push('| — | — | 0 | Sin hallazgos |')
console.log(lines.join('\n'))
if (report) writeFileSync(report, lines.join('\n') + '\n')
if (summary.some((s) => s.origin === 'ours')) process.exit(1)
