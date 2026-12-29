// Busca trampas para una guía: jugadas algo peores tras las que la gente falla mucho (docs/tandas/trampas.md).
// Uso: node scripts/guides/traps.ts <id> [--sample=<fichero de .cache/guides>] [--min=25] [--pct=12] [--max=22] [--depth=11] [--top=1200] [--procs=3]
//   «PONES»: el cebo es tuyo. «TE PONEN»: el cebo es del rival y quien falla eres tú. Solo sigue partidas en las que juegas lo que enseña la guía.
//   Cada fila: lo que cuesta el cebo, cuántos de cada 100 pican (y partidas), lo que ganas si pican y si no pican, y las jugadas.
import { createReadStream, readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Chess } from 'chess.js'
import { guideTurn, sansOf, startsOf, type Guide } from '../../src/lib/guide.ts'
import { pool, score, type Line } from './pool.ts'

const [id] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const opt = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const num = (k: string, d: number) => Number(opt(k) ?? d)
const [min, pct, max, depth, top, procs] = [num('min', 25), num('pct', 12), num('max', 22), num('depth', 11), num('top', 1200), num('procs', 3)]
const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
const norm = (s: string) => s.replace(/[+#]/g, '')
const epd = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

/** Lo que enseña la guía en cada posición. */
const taught = new Map<string, Set<string>>()
for (const l of g.lines) {
  const c = new Chess()
  sansOf(l.san).forEach((s, i, all) => {
    if (guideTurn(g.color, i)) {
      const set = taught.get(epd(c)) ?? taught.set(epd(c), new Set()).get(epd(c))!
      set.add(norm(s))
      for (const a of l.also?.[all.slice(0, i).join(' ')] ?? []) set.add(norm(a))
    }
    c.move(s)
  })
}

// Cuenta por orden de jugadas; las posiciones solo se miran en las que se repiten.
interface Node { n: number; kids: Map<string, Node> }
const root: Node = { n: 0, kids: new Map() }
const starts = startsOf(g).map((s) => sansOf(s).map(norm))
for await (const line of createInterface({ input: createReadStream(`.cache/guides/${opt('sample') ?? id}.txt`) })) {
  const sans = line.slice(2).split(' ').slice(0, max + 2)
  if (!starts.some((s) => s.every((x, i) => sans[i] === x))) continue
  let at = root
  at.n++
  for (const s of sans) {
    let k = at.kids.get(s)
    if (!k) at.kids.set(s, (k = { n: 0, kids: new Map() }))
    k.n++
    at = k
  }
}

interface Cand { path: string[]; fen: string; bait: string; after: string; n: number; replies: [string, number][]; mine: boolean }
const cands: Cand[] = []
const seen = new Set<string>()
const startLen = Math.min(...starts.map((s) => s.length))
function walk(at: Node, path: string[], c: Chess) {
  if (path.length > max) return
  const here = epd(c)
  const mine = guideTurn(g.color, path.length)
  const known = mine ? taught.get(here) : undefined
  for (const [san, k] of [...at.kids].sort((a, b) => b[1].n - a[1].n)) {
    if (k.n < min) break
    try {
      c.move(san)
    } catch {
      continue
    }
    const key = epd(c)
    // El cebo: una jugada que la guía no enseña (tuya) o cualquiera del rival, ya dentro de la apertura.
    if (path.length >= startLen - 1 && !(mine && known?.has(san)) && !seen.has(key)) {
      seen.add(key)
      const all = [...k.kids.values()].reduce((a, x) => a + x.n, 0)
      const replies = [...k.kids].filter(([, x]) => (100 * x.n) / all >= pct && x.n >= 5).map(([s, x]): [string, number] => [s, x.n / all])
      if (all >= min && replies.length) cands.push({ path: [...path], fen: here, bait: san, after: key, n: all, replies, mine })
    }
    if (!mine || !known || known.has(san)) walk(k, [...path, san], c)
    c.undo()
  }
}
walk(root, [], new Chess())
cands.sort((a, b) => b.n - a.n)
console.error(`${id}: ${root.n} partidas, ${cands.length} candidatas (miro ${Math.min(top, cands.length)})`)

const p = pool(procs)
const memo = new Map<string, Promise<Line[]>>()
const look = (fen: string, d = depth) => memo.get(fen + d) ?? memo.set(fen + d, p.analyse(`${fen} 0 1`, d)).get(fen + d)!
const val = (l: Line[]) => (l.length ? Math.max(-2000, Math.min(2000, score(l[0]))) : 0)
const rows = await Promise.all(
  cands.slice(0, top).map(async (x) => {
    const best = val(await look(x.after)) // de quien contesta
    const falls = await Promise.all(
      x.replies.map(async ([s, share]) => {
        const c = new Chess(`${x.after} 0 1`)
        c.move(s)
        if (c.isGameOver()) return null
        const v = val(await look(epd(c)))
        return v >= 150 && v + best >= 150 ? { s, share, v, fen: epd(c) } : null
      }),
    )
    const bad = falls.filter((f) => f !== null)
    if (!bad.length) return null
    const [deep, before] = await Promise.all([look(x.after, 15), look(x.fen, 15)])
    const loss = val(before) + val(deep)
    if (loss > 170) return null
    const fell = await Promise.all(
      bad.map(async (f) => {
        const l = (await look(f.fen, 15))[0]
        const c = new Chess(`${f.fen} 0 1`)
        return { ...f, v: score(l), pv: l.pv.slice(0, 5).map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' ') }
      }),
    )
    const good = fell.filter((f) => f.v >= 150 && f.v + val(deep) >= 150)
    if (!good.length) return null
    const sum = good.reduce((a, f) => a + f.share, 0)
    const c = new Chess(`${x.after} 0 1`)
    const dodge = deep[0].pv.slice(0, 4).map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' ')
    return { mine: x.mine, sum, text: `cuesta ${loss} · pican ${Math.round(100 * sum)} de ${x.n} · si no ${-val(deep)} (${dodge})\n     ${x.path.join(' ')} [${x.bait}]\n${good.map((f) => `       ${Math.round(100 * f.share)} % ${f.s} → +${f.v}: ${f.pv}`).join('\n')}` }
  }),
)
p.close()
for (const mine of [true, false]) {
  console.log(`== ${id}: ${mine ? 'PONES' : 'TE PONEN'}`)
  for (const r of rows.filter((r) => r?.mine === mine).sort((a, b) => b!.sum - a!.sum)) console.log(`  ${r!.text}`)
}
