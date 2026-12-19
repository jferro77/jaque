// NEW-006 «¿Cuál no pierde?»: precalcula posiciones a partir de los puzzles (public/data/puzzles/).
// En un puzzle de Lichess, moves[0] es la jugada del rival que cae en la táctica: un error grave. Aquí se busca con
// Stockfish la mejor jugada en esa misma posición (la que «no pierde») y se guarda el par.
// Uso: node scripts/build-safe-moves.ts [--depth=12] [--per-band=50]
// Salida: public/data/safe-moves.json  ([id, fen, segura, error, refutación, rating]).

import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { engineScore } from '../src/lib/lesson.ts'
import { parseInfo } from '../src/lib/uci.ts'

const opt = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const DEPTH = Number(opt('depth') ?? 12)
const PER_BAND = Number(opt('per-band') ?? 50)
const BANDS = ['r0400', 'r0600', 'r0800', 'r1000', 'r1200', 'r1400', 'r1600']
/** La jugada segura no puede dejar al bando peor que esto, y el error debe perder al menos `GAP` más. */
const SAFE_MIN = -80
const GAP = 250

type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))
engine.processCommand('uci')

/** Mejor jugada y su valoración para el bando que mueve. */
function best(fen: string): Promise<{ move: string; score: number } | null> {
  return new Promise((resolve) => {
    let last: { move: string; score: number } | null = null
    listener = (line) => {
      const i = parseInfo(line)
      if (i && i.pv.length) last = { move: i.pv[0], score: engineScore(i) }
      if (line.startsWith('bestmove')) resolve(last)
    }
    engine.processCommand(`position fen ${fen}`)
    engine.processCommand(`go depth ${DEPTH}`)
  })
}

/** Elige `n` elementos repartidos por la lista (determinista: siempre los mismos). */
const spread = <T>(list: T[], n: number) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]))

const out: [string, string, string, string, string, number][] = []
for (const band of BANDS) {
  const rows = JSON.parse(readFileSync(`public/data/puzzles/${band}.json`, 'utf8')) as [string, string, string, number, string][]
  // Sin mates en 1 del rival en la primera jugada (no hay «jugada que no pierde» clara) ni posiciones de final de peones raras.
  const pool = rows.filter(([, , moves]) => moves.split(' ').length >= 2)
  let kept = 0
  for (const [id, fen, moves, rating] of spread(pool, PER_BAND * 3)) {
    if (kept >= PER_BAND) break
    const [blunder, refute] = moves.split(' ')
    const b = await best(fen)
    if (!b || b.move === blunder || b.score < SAFE_MIN) continue
    const after = new Chess(fen)
    after.move({ from: blunder.slice(0, 2), to: blunder.slice(2, 4), promotion: blunder[4] })
    const reply = await best(after.fen())
    if (!reply) continue
    const blunderScore = -reply.score
    if (b.score - blunderScore < GAP) continue
    out.push([id, fen, b.move, blunder, refute, rating])
    kept++
  }
  console.log(`${band}: ${kept}`)
}
engine.terminate()

writeFileSync(
  'public/data/safe-moves.json',
  JSON.stringify({
    source: 'Lichess puzzle database (CC0), filtrado con Stockfish',
    generated: new Date().toISOString().slice(0, 10),
    format: '[puzzleId, fen, jugadaSegura, error, refutación, rating]; juega el bando al que le toca en fen',
    depth: DEPTH,
    items: out,
  }),
)
console.log(`Total: ${out.length}`)
