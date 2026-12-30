// Cebos sin datos: en cada posición de la guía con turno del alumno, jugadas flojas tras las que una captura o jaque natural pierde mucho.
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { pool, score } from './pool.ts'
import { guideTurn, inOpening, sansOf, type Guide } from '../../src/lib/guide.ts'
// Uso: node scripts/guides/traps-hypo.ts <id> [coste máximo=130] [profundidad=7] [segundos=100]
// Escribe según encuentra y empieza por las posiciones que más se ven: si se acaba el tiempo, faltan solo las raras.
const [id, maxLoss = '130', D = '7', secs = '100'] = process.argv.slice(2)
const pos = (JSON.parse(readFileSync(`src/content/guide-stats/${id}.json`, 'utf8')) as { pos: Record<string, { n: number }> }).pos
setTimeout(() => (console.log(`— se acabó el tiempo: ${seen} de ${at.size} posiciones`), process.exit()), Number(secs) * 1000)
let seen = 0
const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
const p = pool(3)
const at = new Map<string, string>()
for (const l of g.lines) { const s = sansOf(l.san); s.forEach((_, i) => { const pre = s.slice(0, i).join(' '); if (!guideTurn(g.color, i) || !inOpening(g, pre) || i > 24) return; const c = new Chess(); for (const m of s.slice(0, i)) c.move(m); const k = c.fen().split(' ').slice(0,4).join(' '); if (!at.has(k)) at.set(k, pre) }) }
/** Partidas que llegan ahí: las de la jugada del rival que lleva a esa posición. */
const many = (pre: string) => { const s = pre.split(' '); return (pos[s.slice(0, -1).join(' ')] as any)?.moves?.find((m: any[]) => m[0] === s.at(-1))?.[1] ?? 0 }
const v = (l: any[]) => l.length ? score(l[0]) : 0
// De tres en tres, para acabar cada posición antes de abrir otra.
let room = 3; const wait: (() => void)[] = []
const gate = () => (room > 0 ? (room--, Promise.resolve()) : new Promise<void>((ok) => wait.push(ok)))
const free = () => { const n = wait.shift(); if (n) n(); else room++ }
const out = await Promise.all([...at.values()].sort((a, b) => many(b) - many(a)).map(async (pre) => {
  const c = new Chess(); for (const m of pre.split(' ')) c.move(m)
  await gate(); try {
  const best = v(await p.analyse(c.fen(), 12)); if (Math.abs(best) > 450) return []
  return (await Promise.all(c.moves().map(async (b) => {
    const d = new Chess(c.fen()); d.move(b); if (d.isGameOver()) return []
    const r = await p.analyse(d.fen(), Number(D)); const loss = best + v(r); if (loss > Number(maxLoss)) return []
    return (await Promise.all(d.moves({ verbose: true }).filter((m) => m.captured).map(async (m) => {
      const e = new Chess(d.fen()); e.move(m.san); if (e.isGameOver()) return ''
      const w = v(await p.analyse(e.fen(), Number(D))); if (w < 180 || w + v(r) < 230) return ''
      const w2 = await p.analyse(e.fen(), 14); if (v(w2) < 180) return ''
      console.log(`${many(pre)} partidas · ${pre} [${b}] ${m.san} · cuesta ${loss}, gana ${v(w2)}: ${w2[0].pv.slice(0,4).join(' ')}`)
      return ''
    }))).filter(Boolean)
  }))).flat()
  } finally { seen++; free() }
}))
p.close(); console.log(`— ${out.length} posiciones miradas`); process.exit()
