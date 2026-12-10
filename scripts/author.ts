// Ayudante para escribir lecciones (no forma parte de la app).
// Uso:
//   node scripts/author.ts analyse "<fen>" [multipv=3] [depth=16]   → mejores jugadas en SAN con su puntuación
//   node scripts/author.ts fen "<fen>" Nf3 e5 ...                    → FEN tras las jugadas (SAN)
//   node scripts/author.ts puzzles <tema> <franja=1200> [n=5] [maxPly=6]
//       → puzzles de public/data/puzzles con el tema: FEN tras la jugada del rival y solución en SAN
// Varias órdenes en un fichero (una por línea, mismo formato sin "node scripts/author.ts"):
//   node scripts/author.ts batch <fichero>

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { Chess } from 'chess.js'
import { parseInfo } from '../src/lib/uci.ts'

const ROOT = join(import.meta.dirname, '..')
type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let engine: Engine | null = null
let listener: (line: string) => void = () => {}
function getEngine() {
  if (!engine) {
    engine = require('stockfish')('lite-single', (line: string) => listener(line)) as Engine
    engine.processCommand('uci')
  }
  return engine
}

function toSan(fen: string, uci: string[]) {
  const c = new Chess(fen)
  const out: string[] = []
  for (const u of uci) {
    try {
      out.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san)
    } catch {
      break
    }
  }
  return out
}

function analyse(fen: string, multipv = 3, depth = 16): Promise<string> {
  const e = getEngine()
  return new Promise((resolve) => {
    const lines: string[] = []
    listener = (line) => {
      const i = parseInfo(line)
      if (i && i.pv.length) {
        const s = i.mate !== undefined ? `#${i.mate}` : `${i.cp}`
        lines[i.multipv - 1] = `  ${s.padStart(6)}  ${toSan(fen, i.pv.slice(0, 8)).join(' ')}`
      }
      if (line.startsWith('bestmove')) resolve(lines.filter(Boolean).join('\n'))
    }
    e.processCommand('ucinewgame')
    e.processCommand(`setoption name MultiPV value ${multipv}`)
    e.processCommand(`position fen ${fen}`)
    e.processCommand(`go depth ${depth}`)
  })
}

function fenAfter(fen: string, moves: string[]) {
  const c = new Chess(fen === 'start' ? undefined : fen)
  for (const m of moves) c.move(m)
  return c.fen()
}

function puzzles(theme: string, band = 1200, n = 5, maxPly = 6) {
  const file = join(ROOT, 'public', 'data', 'puzzles', `r${String(band).padStart(4, '0')}.json`)
  const all = JSON.parse(readFileSync(file, 'utf8')) as [string, string, string, number, string][]
  const out: string[] = []
  for (const [id, fen, mv, rating, themes] of all) {
    if (!themes.split(' ').includes(theme)) continue
    const uci = mv.split(' ')
    if (uci.length - 1 > maxPly) continue
    const c = new Chess(fen)
    const first = uci[0]
    c.move({ from: first.slice(0, 2), to: first.slice(2, 4), promotion: first[4] })
    const start = c.fen()
    out.push(`${id} ${rating} [${themes}]\n  ${start}\n  ${toSan(start, uci.slice(1)).join(' ')}`)
    if (out.length >= n) break
  }
  return out.join('\n')
}

async function run(args: string[]) {
  const [cmd, ...rest] = args
  if (cmd === 'analyse') return analyse(rest[0], Number(rest[1] ?? 3), Number(rest[2] ?? 16))
  if (cmd === 'fen') return fenAfter(rest[0], rest.slice(1))
  if (cmd === 'puzzles') return puzzles(rest[0], Number(rest[1] ?? 1200), Number(rest[2] ?? 5), Number(rest[3] ?? 6))
  return `orden desconocida: ${cmd}`
}

/** Separa una línea en argumentos respetando comillas dobles. */
const split = (line: string) => [...line.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2])

const argv = process.argv.slice(2)
if (argv[0] === 'batch') {
  for (const line of readFileSync(argv[1], 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue
    console.log(`> ${line.trim()}`)
    try {
      console.log(await run(split(line)))
    } catch (e) {
      console.log(`  ERROR: ${(e as Error).message}`)
    }
  }
} else console.log(await run(argv))
const running = engine as Engine | null
running?.terminate()
