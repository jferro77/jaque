// node count.ts <targets.json> <out.json>   targets: {id, starts:[ "e4 e5 …" ]}[]
import { readFileSync, writeFileSync } from 'node:fs'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { Board } from './board.ts'
const [tf, of] = isMainThread ? process.argv.slice(2) : [workerData.tf, '']
const T = JSON.parse(readFileSync(tf, 'utf8')) as { id: string; starts: string[] }[]
const pairs = T.length < 600
if (isMainThread) {
  const n = T.length, sum = { n: 0, bad: 0, c: Array.from({ length: n }, () => [0, 0, 0, 0, 0]), co: {} as Record<string, number> }
  let next = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let i; (i = next++) < 12; ) await new Promise<void>((ok, no) => new Worker(new URL(import.meta.url), { workerData: { tf, f: i % 6, half: i < 6 ? 0 : 1 } }).once('error', no).once('message', (r: typeof sum) => {
      sum.n += r.n; sum.bad += r.bad; r.c.forEach((x, j) => x.forEach((v, k) => (sum.c[j][k] += v)))
      for (const [k, v] of Object.entries(r.co)) sum.co[k] = (sum.co[k] ?? 0) + v
      ok()
    }))
  }))
  writeFileSync(of, JSON.stringify({ games: sum.n, bad: sum.bad, c: Object.fromEntries(T.map((t, i) => [t.id, sum.c[i]])), co: Object.fromEntries(Object.entries(sum.co).map(([k, v]) => [k.split(',').map((x) => T[+x].id).join(','), v])) }))
  console.log(sum.n, 'partidas;', sum.bad, 'con jugada no entendida')
} else {
  const map = new Map<string, number[]>(), b = new Board()
  const key = () => `${b.a},${b.h},${b.w}`
  T.forEach((t, i) => t.starts.forEach((s) => { b.reset(); for (const m of s.split(' ')) if (!b.move(m.replace(/[+#]/g, ''))) throw new Error(`${t.id}: ${s} (${m})`); const k = key(); map.has(k) ? map.get(k)!.push(i) : map.set(k, [i]) }))
  // filtro rápido por la primera clave
  const pre = new Set([...map.keys()].map((k) => +k.split(',')[0]))
  const r = { n: 0, bad: 0, c: T.map(() => [0, 0, 0, 0, 0]), co: {} as Record<string, number> }
  let li = 0
  for (const line of readFileSync(`.cache/cat/g${workerData.f}.txt`, 'utf8').split('\n')) {
    if (!line || (li++ & 1) !== workerData.half) continue
    const a = line.split(' '), res = a.pop()!
    r.n++
    b.reset()
    const hit = new Set<number>()
    for (const m of a) {
      if (!b.move(m)) { r.bad++; break }
      if (pre.has(b.a)) for (const i of map.get(key()) ?? []) hit.add(i)
    }
    const short = a.length < 24
    for (const i of hit) { const c = r.c[i]; c[0]++; if (res === 'w') c[1]++; else if (res === 'd') c[2]++; if (short && res === 'w') c[3]++; if (short && res === 'b') c[4]++ }
    if (pairs) { const h = [...hit].sort((x, y) => x - y); for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) { const k = `${h[i]},${h[j]}`; r.co[k] = (r.co[k] ?? 0) + 1 } }
  }
  parentPort!.postMessage(r)
}
