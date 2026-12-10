// Valida todas las lecciones de src/content/lessons/: estructura y legalidad (chess.js), etiquetas de puzzles
// y, con Stockfish, que cada jugada del alumno en los pasos "guess" sea la mejor o casi (y avisa si hay otra
// jugada igual de buena, porque el visor solo acepta la de la solución).
// Uso: node scripts/validate-content.ts [--depth=14] [--tolerance=60] [--only=N1-TAC] [--strict]
//   --strict convierte los avisos en errores.

import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { Chess } from 'chess.js'
import { assessGuessMove, engineScore, guessUserPositions, MATE_SCORE, unknownThemes, validateLesson } from '../src/lib/lesson.ts'
import { parseInfo } from '../src/lib/uci.ts'
import type { Lesson } from '../src/content/schema.ts'

const opt = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const DEPTH = Number(opt('depth') ?? 14)
/** Pérdida máxima (centipeones) aceptada respecto a la mejor jugada. */
const TOLERANCE = Number(opt('tolerance') ?? 60)
const ONLY = opt('only')
const STRICT = process.argv.includes('--strict')
const ROOT = join(import.meta.dirname, '..')
const DIR = join(ROOT, 'src', 'content', 'lessons')
const THEMES = Object.keys(
  (JSON.parse(readFileSync(join(ROOT, 'public', 'data', 'puzzles', 'index.json'), 'utf8')) as { themes: object }).themes,
)

type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))

/** Las dos mejores jugadas (MultiPV 2) con su puntuación desde el bando que mueve. */
function analyse(fen: string, moves: string[] = []): Promise<{ uci: string; score: number }[]> {
  return new Promise((resolve) => {
    const lines: { uci: string; score: number }[] = []
    listener = (line) => {
      const i = parseInfo(line)
      if (i && i.pv.length) lines[i.multipv - 1] = { uci: i.pv[0], score: engineScore(i) }
      if (line.startsWith('bestmove')) resolve(lines.filter(Boolean))
    }
    engine.processCommand(`position fen ${fen}${moves.length ? ' moves ' + moves.join(' ') : ''}`)
    engine.processCommand(`go depth ${DEPTH}`)
  })
}

/** Puntuación (desde el bando que mueve) de jugar `san` en `fen`. */
async function scoreMove(fen: string, san: string) {
  const chess = new Chess(fen)
  const m = chess.move(san)
  const uci = m.from + m.to + (m.promotion ?? '')
  if (chess.isCheckmate()) return { uci, san: m.san, played: MATE_SCORE - 1 }
  if (chess.isDraw()) return { uci, san: m.san, played: 0 }
  const reply = await analyse(fen, [uci])
  let played = -(reply[0]?.score ?? 0)
  // "mate en N" tras la jugada equivale a mate en N+1 antes de ella (el de recibir mate no cambia).
  if (played > MATE_SCORE / 2) played -= 1
  return { uci, san: m.san, played }
}

async function checkGuess(fen: string, solution: string[], alsoAccept: string[] = []) {
  const errors: string[] = []
  const warnings: string[] = []
  for (const [k, p] of guessUserPositions(fen, solution).entries()) {
    const lines = await analyse(p.fen)
    const alts: Awaited<ReturnType<typeof scoreMove>>[] = []
    for (const san of k === 0 ? alsoAccept : []) alts.push(await scoreMove(p.fen, san))
    const main = await scoreMove(p.fen, p.san)
    for (const m of [main, ...alts]) {
      const r = assessGuessMove({ ...m, lines }, TOLERANCE, 30, [main, ...alts].map((a) => a.uci))
      if (r.error) errors.push(`${r.error} (${p.fen})`)
      if (r.warning && m === main) warnings.push(`${r.warning} (${p.fen})`)
    }
  }
  return { errors, warnings }
}

engine.processCommand('uci')
engine.processCommand('setoption name MultiPV value 2')
let failed = 0
let warned = 0
const files = readdirSync(DIR).filter((f) => f.endsWith('.json') && (!ONLY || f.startsWith(ONLY)))
for (const f of files) {
  const lesson = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Lesson
  const errs = validateLesson(lesson)
  const warns: string[] = []
  if (`${lesson.id}.json` !== f) errs.push(`el fichero debe llamarse ${lesson.id}.json`)
  for (const t of unknownThemes(lesson, THEMES)) errs.push(`etiqueta de puzzle desconocida: ${t}`)
  if (!lesson.steps?.some((s) => s.type === 'guess' || s.type === 'quiz')) errs.push('la lección no tiene ejercicios')
  if (!errs.length) {
    for (const [i, s] of lesson.steps.entries())
      if (s.type === 'guess') {
        const r = await checkGuess(s.fen, s.solution, s.alsoAccept)
        errs.push(...r.errors.map((e) => `paso ${i + 1}: ${e}`))
        if (!s.exact) warns.push(...r.warnings.map((e) => `paso ${i + 1}: ${e}`))
      }
  }
  if (STRICT) errs.push(...warns.splice(0))
  if (errs.length) {
    failed++
    console.error(`✗ ${f}\n  ${[...errs, ...warns.map((w) => `⚠ ${w}`)].join('\n  ')}`)
  } else if (warns.length) {
    warned++
    console.warn(`⚠ ${f}\n  ${warns.join('\n  ')}`)
  } else console.log(`✓ ${f}`)
}
engine.terminate()
console.log(`${files.length - failed}/${files.length} lecciones válidas${warned ? ` (${warned} con avisos)` : ''}`)
process.exit(failed ? 1 : 0)
