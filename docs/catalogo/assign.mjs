import { readFileSync, writeFileSync } from 'node:fs'
import { Board } from './board.ts'
import { load } from './build-t.mjs'
const G = load(), T = JSON.parse(readFileSync('.cache/cat/t.json')).filter((t) => t.id[0] !== '=')
const O = JSON.parse(readFileSync('public/data/openings.json')).openings, E = JSON.parse(readFileSync('.cache/cat/eco-o.json', 'utf8')).c
const b = new Board(), key = () => `${b.a},${b.h},${b.w}`, at = new Map()
for (const t of T) for (const s of t.starts) { b.reset(); for (const m of s.split(' ')) b.move(m.replace(/[+#]/g, '')); const k = key(); (at.get(k) ?? at.set(k, []).get(k)).push(t.id) }
export const A = O.map((x, i) => { b.reset(); let hit = [], ply = 0; const sans = x[2].replace(/\d+\. /g, '').split(' '); sans.forEach((m, j) => { b.move(m.replace(/[+#]/g, '')); const h = at.get(key()); if (h) { hit = h; ply = j + 1 } }); return { eco: x[0], name: x[1], san: sans.join(' '), n: E[i][0], ids: hit, ply } })
if (process.argv[2] === '1') {
  const no = A.filter((a) => !a.ids.length)
  console.log('sin guía:', no.length); for (const a of no) console.log(a.n, a.name, '|', a.san)
  console.log('--- gambitos/trampas con >=150 partidas sin guía propia')
  const own = new Set(T.flatMap((t) => t.starts))
  const seen = new Set()
  for (const a of A.filter((a) => /Gambit|Counterg|Sacrifice|Trap|Attack|Defense|System/.test(a.name.split(', ').pop()) && a.n >= 250 && a.san.split(' ').length > a.ply).sort((x, y) => y.n - x.n)) { if (seen.has(a.san) || a.san.split(' ').length - a.ply > 5) continue; seen.add(a.san); console.log(a.n, a.name, '|', a.san, '→', a.ids.join(',')) }
}
