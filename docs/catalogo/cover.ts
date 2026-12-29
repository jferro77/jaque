// Cobertura: de cada bando de cada partida, a qué oleada pertenece la primera guía que le sirve
import { readFileSync, writeFileSync } from 'node:fs'
import { Board } from './board.ts'
import { waves, G } from './plan.mjs'
const { GUIDES } = await import('../../src/content/guideIndex.ts')
const X: Record<string, string> = { 'contra-francesa': 'e4 e6', 'contra-caro': 'e4 c6', 'contra-escandinava': 'e4 d5', 'contra-philidor': 'e4 e5 Nf3 d6', 'contra-petrov': 'e4 e5 Nf3 Nf6', 'contra-alekhine': 'e4 Nf6', 'contra-indiarey': 'd4 Nf6 c4 g6', 'contra-englund': 'd4 e5;d4 Nf6 c4 e5', abierta: 'e4 c5', alapin: 'e4 c5', cambio: 'd4 d5 c4 e6', catalana: 'd4 Nf6 c4 e6 g3;d4 d5 c4 e6 g3', eslava: 'd4 d5 c4 c6', nimzo: 'd4 Nf6 c4 e6 Nc3 Bb4', indiadama: 'd4 Nf6 c4 e6 Nf3 b6', indiarey: 'd4 Nf6 c4 g6 Nc3 Bg7;d4 Nf6 Nf3 g6 c4 Bg7', grunfeld: 'd4 Nf6 c4 g6 Nc3 d5' }
const color: Record<string, string> = { cambio: 'w', catalana: 'w', eslava: 'b', nimzo: 'b', indiadama: 'b', indiarey: 'b', grunfeld: 'b' }
const b = new Board(), key = () => `${b.a},${b.h},${b.w}`, M = new Map<string, [number, number]>(), K = waves.length
const add = (id: string, c: string, starts: string[], w: number) => { for (const s of (X[id]?.split(';') ?? starts)) { b.reset(); for (const m of s.split(' ')) if (!b.move(m.replace(/[+#]/g, ''))) throw s; const k = key(), v = M.get(k) ?? [99, 99]; const i = c[0] === 'w' ? 0 : 1; v[i] = Math.min(v[i], w); M.set(k, v) } }
for (const g of GUIDES) add(g.id, g.color, [g.start, ...(g.starts ?? [])], 0)
for (const [id, c] of Object.entries(color)) add(id, c, [], 0)
waves.forEach((w: any, i: number) => w.forEach((t: any) => t.ids.forEach((id: string) => add(id, G.get(id).color, G.get(id).starts, i + 1))))
const pre = new Set([...M.keys()].map((k) => +k.split(',')[0]))
const H = [new Array(100).fill(0), new Array(100).fill(0)]; let n = 0
for (let f = 0; f < 6; f++) for (const line of readFileSync(`.cache/cat/g${f}.txt`, 'utf8').split('\n')) {
  if (!line) continue
  const a = line.split(' '); a.pop(); if (!a[0]) continue
  n++; b.reset(); let x = 99, y = 99
  for (const m of a.slice(0, 16)) { b.move(m); if (pre.has(b.a)) { const v = M.get(key()); if (v) { if (v[0] < x) x = v[0]; if (v[1] < y) y = v[1] } } if (!x && !y) break }
  H[0][x]++; H[1][y]++
}
let c0 = 0, c1 = 0; const out = []
for (let i = 0; i <= K; i++) { c0 += H[0][i]; c1 += H[1][i]; out.push([i, 100 * c0 / n, 100 * c1 / n, 50 * (c0 + c1) / n]) }
writeFileSync('.cache/cat/cover.json', JSON.stringify(out)); for (const o of out) console.log(o.map((x) => x.toFixed(1)).join('  '))
