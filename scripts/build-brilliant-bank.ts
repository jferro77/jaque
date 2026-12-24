/**
 * Pasa los sacrificios reales y falsos de `scripts/fixtures/brilliant-bank.json` a `src/lib/review.brilliant.json`, con las
 * evaluaciones de Stockfish (prof. 16, 2 líneas), para que `review.brilliant.test.ts` los pruebe sin motor.
 *
 * En los reales busca además la jugada del rival que acepta el sacrificio (`accept`): el test comprueba que no le conviene.
 * Hay que volver a ejecutarlo si cambian los casos.
 *
 * Uso: node scripts/build-brilliant-bank.ts
 */
import { fork } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { trimEval } from '../src/lib/gameEvals.ts'
import { buildReview, type PositionEval, type ReviewInput } from '../src/lib/review.ts'
import { cachedEngine } from './lib/engine.ts'
import { loadBank } from './lib/evalBank.ts'

interface Case {
  kind: string
  game?: string
  ply?: number
  fen?: string
  move?: string
  /** Fallo conocido: el test espera que siga fallando. */
  pending?: boolean
}
const DEPTH = 16
const PROCS = 6
const bank: { games: { id: string; pgn: string }[]; cases: Case[] } = JSON.parse(readFileSync('scripts/fixtures/brilliant-bank.json', 'utf8'))

/** Posición de partida y jugadas: la del caso y, si la hay, la anterior (dice qué estaba ya atacado o si es recaptura). */
function position(c: Case): { startFen: string; moves: string[]; rating: { whiteRating: number; blackRating: number } } {
  if (c.fen && c.move) return { startFen: c.fen, moves: [c.move], rating: { whiteRating: 1500, blackRating: 1500 } }
  const famous = bank.games.find((g) => g.id === c.game)
  const real = loadBank().find((g) => g.id === c.game)
  if (!famous && !real) throw new Error(`No está la partida ${c.game}`)
  const all = new Chess()
  if (famous) all.loadPgn(famous.pgn)
  const moves = real?.moves ?? all.history()
  const start = Math.max(0, c.ply! - 2)
  const chess = new Chess()
  for (const m of moves.slice(0, start)) chess.move(m)
  return { startFen: chess.fen(), moves: moves.slice(start, c.ply), rating: { whiteRating: real?.white.rating ?? 1500, blackRating: real?.black.rating ?? 1500 } }
}

async function build(c: Case, eng: ReturnType<typeof cachedEngine>) {
  const { startFen, moves, rating } = position(c)
  const chess = new Chess(startFen)
  const evals: PositionEval[] = []
  for (const san of [...moves, null]) {
    const fen = chess.fen()
    const e: PositionEval = chess.isGameOver() ? { lines: [], depth: 0 } : await eng.analyse(fen, DEPTH)
    const uci = san && chess.move(san).lan
    const played = uci && !chess.isGameOver() && !e.lines.some((l) => l.pv[0] === uci) ? (await eng.analyse(fen, DEPTH, uci)).lines[0] : undefined
    evals.push(trimEval({ ...e, ...(played && { played }) }))
  }
  const input: ReviewInput = { gameId: 'banco', startFen, moves, evals, bookPlies: 0, ...rating }
  const m = buildReview(input).moves.at(-1)!
  const { gameId: _, ...rest } = input
  // La captura más barata de la pieza entregada (la dama solo si no hay otra).
  const takes = m.sacrifice ? chess.moves({ verbose: true }).filter((x) => x.to === m.sacrifice!.square) : []
  const take = takes.sort((a, b) => 'pnbrqk'.indexOf(a.piece) - 'pnbrqk'.indexOf(b.piece))[0]
  const accept = c.kind === 'real' && take ? trimEval(await eng.analyse(chess.fen(), DEPTH, take.lan)).lines[0] : undefined
  return { kind: c.kind, name: `${m.san} (${c.game ?? 'posición'}${c.ply ? `, media jugada ${c.ply}` : ''})`, cls: m.cls, ...(c.pending && { pending: true }), ...(accept && { accept }), ...rest }
}

if (process.send) {
  const part = Number(process.argv[2])
  const eng = cachedEngine('.cache/brilliant-bank.json', 2, 'lite-single', { readOnly: true })
  const out: [number, unknown][] = []
  for (const [i, c] of bank.cases.entries()) if (i % PROCS === part) out.push([i, await build(c, eng)])
  process.send(out, () => process.exit(0))
} else {
  const parts = await Promise.all(
    Array.from({ length: PROCS }, (_, i) => new Promise<[number, Awaited<ReturnType<typeof build>>][]>((ok, no) => {
      const child = fork(new URL(import.meta.url), [String(i)])
      child.on('message', (m) => ok(m as never))
      child.on('exit', (code) => code && no(new Error(`Un proceso acabó con código ${code}`)))
    })),
  )
  const cases = parts.flat().sort((a, b) => a[0] - b[0]).map((x) => x[1])
  for (const c of cases) if (((c.cls === 'brilliant') !== (c.kind === 'real')) !== !!c.pending) console.log(`✗ ${c.kind}: ${c.name} sale «${c.cls}»${c.pending ? ' (estaba pendiente)' : ''}`)
  writeFileSync('src/lib/review.brilliant.json', `[\n${cases.map((c) => JSON.stringify({ ...c, cls: undefined })).join(',\n')}\n]\n`)
  console.log(`${cases.length} casos`)
}
