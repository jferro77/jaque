// Qué responde la gente en cada posición (de .cache/guides/<id>.txt, `guide-stats.ts extract`) y qué dice el motor.
// Uso: node scripts/guides/tree.ts <id> <white|black> "<jugadas de partida>" [--min=20] [--pct=4] [--max=16] [--procs=6] [--force=forzadas.json] [--reps=id,id]
//   Sigue tu mejor jugada, o la que diga `forzadas.json` ({ "e4 c5 c3 d5": "exd5" }) o los repertorios de `--reps`, venga por el orden que venga, y abre las respuestas que salen al
//   menos `min` veces y en el `pct` % de las partidas, hasta `max` medias jugadas. Varias ramas a la vez = varias llamadas.
import { existsSync, readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { pool, score } from './pool.ts'

const [id, color, root] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const opt = (k: string, d: number) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d)
const forceFile = process.argv.find((a) => a.startsWith('--force='))?.split('=')[1]
const [min, pct, max, procs] = [opt('min', 20), opt('pct', 4), opt('max', 16), opt('procs', 6)]
const side = color === 'white' ? 'w' : 'b'
const epd = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

/** Jugada decidida de antemano en cada posición. */
const force = new Map<string, string>()
const reps = process.argv.find((a) => a.startsWith('--reps='))?.slice(7).split(',') ?? []
for (const r of reps)
  for (const l of JSON.parse(readFileSync(`src/content/repertoires/${r}.json`, 'utf8')).lines as { san: string }[]) {
    const c = new Chess()
    for (const s of l.san.split(' ')) {
      if (c.turn() === side) force.set(epd(c), s)
      c.move(s)
    }
  }
if (forceFile && existsSync(forceFile))
  for (const [line, mv] of Object.entries(JSON.parse(readFileSync(forceFile, 'utf8')) as Record<string, string>)) {
    const c = new Chess()
    for (const s of line.split(' ')) c.move(s)
    force.set(epd(c), mv)
  }

const human = new Map<string, Map<string, { n: number; w: number }>>()
const keys = new Map<string, string>()
for (const line of readFileSync(`.cache/guides/${id}.txt`, 'utf8').split('\n')) {
  if (!line) continue
  const sans = line.slice(2).split(' ')
  const c = new Chess()
  let at = 0
  let path = ''
  for (let i = 0; i < Math.min(sans.length, max + 1); i++) {
    let k = keys.get(path)
    if (!k) {
      try {
        while (at < i) c.move(sans[at++])
      } catch {
        break
      }
      keys.set(path, (k = epd(c)))
    }
    const at2 = human.get(k) ?? human.set(k, new Map()).get(k)!
    const m = at2.get(sans[i]) ?? at2.set(sans[i], { n: 0, w: 0 }).get(sans[i])!
    m.n++
    if (line[0] === 'w') m.w++
    path += ` ${sans[i]}`
  }
}

const p = pool(procs)
const seen = new Set<string>()
async function node(line: string, ind: number): Promise<string[]> {
  const c = new Chess()
  for (const s of line.split(' ')) c.move(s)
  const pad = ' '.repeat(ind)
  if (c.isGameOver()) return [`${pad}— final`]
  if (seen.has(epd(c))) return [`${pad}= (ya visto)`]
  seen.add(epd(c))
  const plies = line.split(' ').length
  const best = await p.analyse(c.fen(), 15)
  const san = (u: string) => new Chess(c.fen()).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san
  const said = best.map((l) => `${score(l) * (c.turn() === side ? 1 : -1)} ${san(l.pv[0])}`).join(' | ')
  const here = human.get(epd(c)) ?? new Map<string, { n: number; w: number }>()
  const all = [...here.values()].reduce((a, m) => a + m.n, 0)
  if (c.turn() === side) {
    const mv = force.get(epd(c)) ?? san(best[0].pv[0])
    const head = `${pad}> ${mv}   [${said}]`
    return plies >= max ? [head] : [head, ...(await node(`${line} ${mv}`, ind + 1))]
  }
  const kids = [...here].filter(([, m]) => m.n >= min && (100 * m.n) / all >= pct).sort((a, b) => b[1].n - a[1].n)
  const below = await Promise.all(
    kids.map(async ([mv, m]) => [`${pad}${mv} ${Math.round((100 * m.n) / all)} % (${m.n}; blancas ${Math.round((100 * m.w) / m.n)} %)`, ...(await node(`${line} ${mv}`, ind + 1))]),
  )
  return [`${pad}· ${all} partidas, motor: ${said}`, ...below.flat()]
}
console.log((await node(root, 0)).join('\n'))
p.close()
