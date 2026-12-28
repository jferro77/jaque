// Busca los momentos de una partida modelo: jugadas que eran la única buena (se pueden preguntar) y errores (`bad`).
// Uso: node scripts/guides/games.ts [--procs=10] <id de la base de maestros de Lichess> [más ids]
import { Chess } from 'chess.js'
import { pool, score } from './pool.ts'

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const p = pool(Number(process.argv.find((a) => a.startsWith('--procs='))?.split('=')[1] ?? 10))
for (const id of ids) {
  const r = await fetch(`https://explorer.lichess.ovh/masters/pgn/${id}`)
  if (!r.ok) throw new Error(`${id}: ${r.status}`)
  const c = new Chess()
  c.loadPgn(await r.text())
  const h = c.getHeaders()
  const moves = c.history({ verbose: true })
  console.log(`\n${id}: ${h.White} – ${h.Black}, ${h.Event} (${h.Site}) ${h.Date} ${h.Result}\n${moves.map((m) => m.san).join(' ')}`)
  const at = await Promise.all([...moves.map((m) => m.before), c.fen()].map((fen) => (new Chess(fen).isGameOver() ? null : p.analyse(fen))))
  for (const [i, m] of moves.entries()) {
    const [best, next] = [at[i]!, at[i + 1]]
    const gap = best.length > 1 ? score(best[0]) - score(best[1]) : 9999
    const loss = next ? score(best[0]) + score(next[0]) : 0
    const mine = best[0].pv[0] === m.from + m.to + (m.promotion ?? '')
    if (mine && gap >= 40) console.log(`  ${i + 1} ${m.san}: única buena (+${gap})`)
    if (loss >= 50) console.log(`  ${i + 1} ${m.san}: error (−${loss})`)
  }
}
p.close()
