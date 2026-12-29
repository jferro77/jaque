import { readFileSync, writeFileSync } from 'node:fs'
import { load } from './build-t.mjs'
const G = new Map(load().map((g) => [g.id, g]))
export const T = readFileSync('.cache/cat/tandas.txt', 'utf8').trim().split('\n').map((l) => { const [name, ids] = l.split('|'); return { name, ids: ids.split(' ') } })
const W = { C: 1, c: 0.4, d: 0.2 }
const seen = new Map(); for (const t of T) for (const i of t.ids) { if (!G.has(i)) console.log('no existe', i); if (seen.has(i)) console.log('dos veces', i); seen.set(i, t) }
for (const i of G.keys()) if (!seen.has(i)) console.log('sin tanda', i)
const r = JSON.parse(readFileSync('.cache/cat/t-out.json', 'utf8')), n = (i) => r.c[i][0], MEET = { 'contra-caro': 92982, 'contra-philidor': 50771, 'contra-petrov': 30722, 'contra-alekhine': 13375, 'contra-escandinava': 119879, 'contra-indiarey': 7287 }, co = (a, b) => r.co[`${a},${b}`] ?? r.co[`${b},${a}`] ?? 0
for (const t of T) { t.w = t.ids.reduce((a, i) => a + W[G.get(i).size], 0); t.n = Math.max(n(t.ids[0]), ...t.ids.filter((i) => !G.get(i).met).map((i) => MEET[i] ?? n(i))); t.dep = [...new Set(t.ids.flatMap((i) => G.get(i).dep).map((d) => seen.get(d)).filter((x) => x && x !== t))] }
export const clash = (a, b) => { let m = 0, w = ''; for (const x of a.ids) for (const y of b.ids) { const c = co(x, y), f = c / Math.min(n(x), n(y)); if (c >= 20 && f > m) { m = f; w = `${x}/${y} ${c}` } } return [m, w] }
export const LIMIT = +(process.env.LIM ?? 0.02)
const waves = []; const left = [...T].sort((a, b) => b.n - a.n)
while (left.length) { const w = []; for (const t of [...left]) { if (w.length === 4) break; if (t.dep.some((d) => !waves.flat().includes(d)) || w.some((o) => clash(o, t)[0] > LIMIT)) continue; w.push(t); left.splice(left.indexOf(t), 1) } waves.push(w) }
export { waves, G, seen, r, W }
if (process.argv[2] === 'ver') { waves.forEach((w, i) => { console.log('OLEADA', i + 1); for (const t of w) console.log('  ', t.w.toFixed(1), t.n, t.name, '<', t.dep.map((d) => d.name).join('+'), '| roce', w.filter((o) => o !== t).map((o) => clash(o, t)).filter((x) => x[0] > 0.01).map((x) => (100 * x[0]).toFixed(0) + '% ' + x[1]).join('; ')) }); console.log(T.length, 'tandas', T.reduce((a, t) => a + t.w, 0)) }
