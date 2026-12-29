// Cebos sin datos: en cada posición de la guía con turno del alumno, jugadas flojas tras las que una captura o jaque natural pierde mucho.
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { pool, score } from './pool.ts'
import { guideTurn, inOpening, sansOf, type Guide } from '../../src/lib/guide.ts'
const [id, maxLoss = '130', D = '9'] = process.argv.slice(2)
const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
const p = pool(3)
const at = new Map<string, string>()
for (const l of g.lines) { const s = sansOf(l.san); s.forEach((_, i) => { const pre = s.slice(0, i).join(' '); if (!guideTurn(g.color, i) || !inOpening(g, pre) || i > 24) return; const c = new Chess(); for (const m of s.slice(0, i)) c.move(m); const k = c.fen().split(' ').slice(0,4).join(' '); if (!at.has(k)) at.set(k, pre) }) }
const v = (l: any[]) => l.length ? score(l[0]) : 0
const out = await Promise.all([...at.values()].map(async (pre) => {
  const c = new Chess(); for (const m of pre.split(' ')) c.move(m)
  const best = v(await p.analyse(c.fen(), 12)); if (Math.abs(best) > 450) return []
  return (await Promise.all(c.moves().map(async (b) => {
    const d = new Chess(c.fen()); d.move(b); if (d.isGameOver()) return []
    const r = await p.analyse(d.fen(), Number(D)); const loss = best + v(r); if (loss > Number(maxLoss)) return []
    return (await Promise.all(d.moves({ verbose: true }).filter((m) => m.captured).map(async (m) => {
      const e = new Chess(d.fen()); e.move(m.san); if (e.isGameOver()) return ''
      const w = v(await p.analyse(e.fen(), Number(D))); if (w < 180 || w + v(r) < 230) return ''
      const w2 = await p.analyse(e.fen(), 14); if (v(w2) < 180) return ''
      return `${pre} [${b}] ${m.san} · cuesta ${loss}, gana ${v(w2)}: ${w2[0].pv.slice(0,4).join(' ')}`
    }))).filter(Boolean)
  }))).flat()
}))
p.close(); console.log(out.flat().join('\n'))
