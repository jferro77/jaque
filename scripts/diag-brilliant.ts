/**
 * Diagnóstico de «Brillante» (Análisis · arreglo): analiza partidas como la app (prof. 12 + repaso 16) y, para cada
 * jugada que entrega una pieza (SEE legal, sin mirar la pérdida), la compara con Stockfish a prof. 22 y dice qué
 * condición la deja fuera de «Brillante».
 *
 * Uso: node scripts/diag-brilliant.ts [--set=famous|user|all] [--ref=22] [--json=salida.json]
 *      node scripts/diag-brilliant.ts --rows=filas.json (salida `--json` de eval:review: solo los Brillantes de
 *      Chess.com y los que pone Jaque)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { analyzeGame } from '../src/lib/analyzeGame.ts'
import { bookPositions, expectedPoints, findSacrifice, winProb, type Score } from '../src/lib/review.ts'
import type { ImportedGame } from '../src/lib/types.ts'
import { cachedEngine } from './lib/engine.ts'

const arg = (name: string, def: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def
const SET = arg('set', 'all')
const REF = Number(arg('ref', '22'))
const JSON_OUT = arg('json', '')

const eng = cachedEngine('.cache/eval-review/evals-mpv3.json', 3)
const openings: [string, string, string, string, string][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
const bookEpds = bookPositions(openings.map((o) => o[3].split(' ')))

interface G {
  id: string
  moves: string[]
  white: number
  black: number
}
const games: G[] = []
const sans = (pgn: string) => {
  const c = new Chess()
  c.loadPgn(pgn)
  return c.history()
}
if (SET !== 'user') {
  const bank = JSON.parse(readFileSync('scripts/fixtures/brilliant-bank.json', 'utf8'))
  for (const g of bank.games) games.push({ id: g.id, moves: sans(g.pgn), white: 1500, black: 1500 })
}
if (SET !== 'famous') {
  const user = JSON.parse(readFileSync('scripts/fixtures/chesscom-games-2026-12.json', 'utf8'))
  for (const g of user.games) {
    if (g.rules !== 'chess' || g.initial_setup !== 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1') continue
    games.push({ id: g.url.split('/').pop(), moves: sans(g.pgn), white: g.white.rating, black: g.black.rating })
  }
}

const neg = (s: Score): Score => ({ cp: s.cp !== undefined ? -s.cp : undefined, mate: s.mate !== undefined ? -s.mate : undefined })
const fmt = (s?: Score) => (!s ? '?' : s.mate !== undefined ? `#${s.mate}` : `${((s.cp ?? 0) / 100).toFixed(2)}`)

const ROWS = arg('rows', '')
if (ROWS) {
  type R = { game: string; ply: number; san: string; ref: string; ours: string; fenBefore: string; rating: number; wpBefore: number; wpAfter: number; gap?: number }
  const rows: R[] = JSON.parse(readFileSync(ROWS, 'utf8'))
  for (const r of rows.filter((x) => x.ref === 'brilliant' || x.ours === 'brilliant')) {
    const before = new Chess(r.fenBefore)
    const after = new Chess(r.fenBefore)
    const mv = after.move(r.san)
    const sac = findSacrifice(new Chess(r.fenBefore), mv, after, 1)
    const rb = await eng.analyse(r.fenBefore, REF)
    const ra = after.isGameOver() ? null : await eng.analyse(after.fen(), REF)
    const uci = mv.from + mv.to + (mv.promotion ?? '')
    const idx = rb.lines.findIndex((l) => l.pv[0] === uci)
    const sMove: Score = idx >= 0 ? rb.lines[idx] : ra ? neg(ra.lines[0]) : { mate: 1 }
    const ep = (s: Score) => expectedPoints(s, r.rating)
    const second = rb.lines[1]
    console.log(
      `${r.game} ${Math.ceil(r.ply / 2)}${r.ply % 2 ? '.' : '...'}${r.san} (${r.rating}) ref=${r.ref} ours=${r.ours} sac=${sac ? sac.piece + sac.gain : '-'} l12=${(r.wpBefore - r.wpAfter).toFixed(3)} ep12=${r.wpAfter.toFixed(2)} gap=${r.gap?.toFixed(3)} check=${before.isCheck()} | ref#${idx + 1} best ${fmt(rb.lines[0])} 2nd ${fmt(second)} mv ${fmt(sMove)} loss ${Math.max(0, ep(rb.lines[0]) - ep(sMove)).toFixed(3)}`,
    )
  }
  eng.close()
  process.exit(0)
}

const out: Record<string, unknown>[] = []
for (const g of games) {
  const game: ImportedGame = {
    id: g.id,
    source: 'chesscom',
    playedAt: 0,
    speed: '',
    white: 'w',
    black: 'b',
    whiteRating: g.white,
    blackRating: g.black,
    userColor: 'white',
    result: '*',
    moves: g.moves,
  }
  const review = await analyzeGame(game, (fen, depth, _lane, o) => eng.analyse(fen, depth, o?.only), { bookEpds, depth: 12, deepDepth: 16 })
  for (const m of review.moves) {
    const before = new Chess(m.fenBefore)
    const after = new Chess(m.fenBefore)
    const mv = after.move(m.san)
    const sac = findSacrifice(new Chess(m.fenBefore), mv, after)
    if (!sac || 'pk'.includes(sac.piece)) continue
    const rating = m.color === 'w' ? g.white : g.black
    // Referencia a prof. REF: pérdida, EP después y «ya ganado» (2.ª línea).
    const rb = await eng.analyse(m.fenBefore, REF)
    const ra = after.isGameOver() ? null : await eng.analyse(after.fen(), REF)
    const idx = rb.lines.findIndex((l) => l.pv[0] === m.uci)
    const sMove: Score = idx >= 0 ? rb.lines[idx] : ra ? neg(ra.lines[0]) : { mate: 1 }
    const ep = (s: Score) => expectedPoints(s, rating)
    const refLoss = Math.max(0, ep(rb.lines[0]) - ep(sMove))
    const second = rb.lines[1]
    const refDecided = second ? winProb(second) >= 0.93 || (second.mate ?? 0) > 0 : winProb(rb.lines[0]) >= 0.93
    const row = {
      game: g.id,
      move: `${Math.floor(m.ply / 2) + 1}${m.color === 'w' ? '.' : '...'}${m.san}`,
      rating,
      piece: sac.piece,
      gain: sac.gain,
      cls: m.cls,
      loss12: +(m.wpBefore - m.wpAfter).toFixed(3),
      wpAfter12: +m.wpAfter.toFixed(2),
      best12: m.bestUci,
      gap12: m.gap !== undefined ? +m.gap.toFixed(3) : null,
      inCheck: before.isCheck(),
      refRank: idx + 1,
      refBest: fmt(rb.lines[0]),
      refSecond: fmt(second),
      refMove: fmt(sMove),
      refLoss: +refLoss.toFixed(3),
      refEpAfter: +ep(sMove).toFixed(2),
      refDecided,
    }
    out.push(row)
    console.log(
      `${row.game.padEnd(18)} ${row.move.padEnd(12)} ${row.piece}${row.gain} ${String(row.cls).padEnd(10)} l12=${row.loss12.toFixed(3)} gap=${row.gap12} | ref#${row.refRank} best ${row.refBest} 2nd ${row.refSecond} mv ${row.refMove} loss ${row.refLoss.toFixed(3)} ep ${row.refEpAfter}${row.refDecided ? ' DECIDED' : ''}${row.inCheck ? ' CHECK' : ''}`,
    )
  }
  eng.save()
}
eng.close()
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(out, null, 1))
