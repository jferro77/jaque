// Valida todas las lecciones de src/content/lessons/: estructura y legalidad (chess.js)
// y, con Stockfish, que cada jugada del alumno en los pasos "guess" sea la mejor o casi.
// Uso: node scripts/validate-content.ts [--depth=14] [--tolerance=60]

import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { Chess } from 'chess.js'
import { guessUserPositions, validateLesson } from '../src/lib/lesson.ts'
import type { Lesson } from '../src/content/schema.ts'

const arg = (k: string, d: number) =>
  Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d)
const DEPTH = arg('depth', 14)
/** Pérdida máxima (centipeones) aceptada respecto a la mejor jugada. */
const TOLERANCE = arg('tolerance', 60)
const DIR = join(import.meta.dirname, '..', 'src', 'content', 'lessons')

type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))

/** Evaluación (cp desde el bando que mueve; mate como ±100000) y mejor jugada. */
function evaluate(fen: string, moves: string[] = []): Promise<{ score: number; best: string | null }> {
  return new Promise((resolve) => {
    let score = 0
    listener = (line) => {
      const m = / score (cp|mate) (-?\d+)/.exec(line)
      if (m && line.includes(' pv ') && !line.includes(' multipv 2')) {
        const v = Number(m[2])
        score = m[1] === 'cp' ? v : Math.sign(v || -1) * (100000 - Math.abs(v))
      }
      const b = /^bestmove (\S+)/.exec(line)
      if (b) resolve({ score, best: b[1] === '(none)' ? null : b[1] })
    }
    engine.processCommand(`position fen ${fen}${moves.length ? ' moves ' + moves.join(' ') : ''}`)
    engine.processCommand(`go depth ${DEPTH}`)
  })
}

async function checkGuess(fen: string, solution: string[]): Promise<string[]> {
  const errs: string[] = []
  for (const p of guessUserPositions(fen, solution)) {
    const best = await evaluate(p.fen)
    if (best.best === p.uci) continue
    const after = await evaluate(p.fen, [p.uci])
    const chess = new Chess(p.fen)
    chess.move(p.san)
    const played = chess.isCheckmate() ? 100000 : -after.score
    const loss = best.score - played
    if (loss > TOLERANCE)
      errs.push(`${p.san} pierde ${loss} cp frente a ${best.best} (${p.fen})`)
  }
  return errs
}

engine.processCommand('uci')
let failed = 0
const files = readdirSync(DIR).filter((f) => f.endsWith('.json'))
for (const f of files) {
  const lesson = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Lesson
  const errs = validateLesson(lesson)
  if (`${lesson.id}.json` !== f) errs.push(`el fichero debe llamarse ${lesson.id}.json`)
  if (!errs.length) {
    for (const [i, s] of lesson.steps.entries())
      if (s.type === 'guess') errs.push(...(await checkGuess(s.fen, s.solution)).map((e) => `paso ${i + 1}: ${e}`))
  }
  if (errs.length) {
    failed++
    console.error(`✗ ${f}\n  ${errs.join('\n  ')}`)
  } else console.log(`✓ ${f}`)
}
engine.terminate()
console.log(`${files.length - failed}/${files.length} lecciones válidas`)
process.exit(failed ? 1 : 0)
