// Sonda para diseñar ejercicios: muestra las mejores jugadas de Stockfish (MultiPV) en una o varias posiciones.
// Uso: node scripts/probe-position.ts "<fen>" ["moves:e4 e5 Nf3" …] [--depth=16] [--multipv=3]
//   «moves:» parte de la posición inicial y juega esas jugadas (SAN inglesa).
// Sirve para comprobar, antes de escribir un paso «guess», que la jugada pedida es la mejor y si hay otra igual de buena.

import { createRequire } from 'node:module'
import { Chess } from 'chess.js'
import { engineScore } from '../src/lib/lesson.ts'
import { parseInfo } from '../src/lib/uci.ts'

const opt = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const DEPTH = Number(opt('depth') ?? 16)
const MULTIPV = Number(opt('multipv') ?? 3)
const fens = process.argv
  .slice(2)
  .filter((a) => !a.startsWith('--'))
  .map((a) => {
    if (!a.startsWith('moves:')) return a
    const c = new Chess()
    for (const m of a.slice(6).trim().split(/\s+/)) c.move(m)
    return c.fen()
  })

type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))
engine.processCommand('uci')
engine.processCommand(`setoption name MultiPV value ${MULTIPV}`)

for (const fen of fens) {
  const lines: { pv: string[]; score: number }[] = []
  await new Promise<void>((resolve) => {
    listener = (line) => {
      const i = parseInfo(line)
      if (i && i.pv.length) lines[i.multipv - 1] = { pv: i.pv, score: engineScore(i) }
      if (line.startsWith('bestmove')) resolve()
    }
    engine.processCommand(`position fen ${fen}`)
    engine.processCommand(`go depth ${DEPTH}`)
  })
  const out = lines.filter(Boolean).map((l) => {
    const c = new Chess(fen)
    const sans = l.pv.slice(0, 5).map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })?.san)
    return `${l.score > 0 ? '+' : ''}${l.score} ${sans.join(' ')}`
  })
  console.log(`${fen}\n  ${out.join('\n  ')}`)
}
engine.terminate()
