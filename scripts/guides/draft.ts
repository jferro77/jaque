// Revisa un borrador de líneas antes de escribir los textos: jugadas tuyas flojas, respuestas sin contestar y errores comunes del rival.
// Uso: node scripts/guides/draft.ts <muestra[,muestra]> <white|black> <líneas.txt> [--min=100] [--pct=4] [--err=25] [--procs=10] [--plies=16]
//   Una línea por fila, en SAN inglesa. `muestra`: .cache/guides/<id>.txt. Las cifras son tuyas, en centésimas.
//   FLOJA: pierde 40 o más · FALTA: responden eso y no está · ERROR: jugada del rival (vista `err` veces o más) que pierde 70 y te deja +60.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { pool, score, type Line } from './pool.ts'

const [ids, color, file] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const opt = (k: string, d: number) => Number(process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d)
const [min, pct, err, procs, plies] = [opt('min', 100), opt('pct', 4), opt('err', 25), opt('procs', 10), opt('plies', 16)]
const side = color === 'white' ? 'w' : 'b'
const epd = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

const at = new Map<string, { path: string; fen: string; turn: string; taught: Set<string> }>()
for (const line of readFileSync(file, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'))) {
  const c = new Chess()
  const done: string[] = []
  for (const s of line.split(' ')) {
    const k = epd(c)
    const p = at.get(k) ?? at.set(k, { path: done.join(' '), fen: c.fen(), turn: c.turn(), taught: new Set() }).get(k)!
    try {
      const { san } = c.move(s)
      p.taught.add(san)
      done.push(san)
    } catch {
      console.log(`ILEGAL ${s} en «${line}»`)
      break
    }
  }
  if (c.turn() === side) console.log(`acaba en el rival: ${line}`)
}
for (const p of at.values()) if (p.turn === side && p.taught.size > 1) console.log(`DOS JUGADAS tras «${p.path}»: ${[...p.taught].join(' / ')}`)

// Qué juega la gente en las posiciones en que mueve el rival.
const human = new Map<string, Map<string, number>>()
const keys = new Map<string, string>()
for (const id of ids.split(','))
  for (const line of readFileSync(`.cache/guides/${id}.txt`, 'utf8').split('\n')) {
    const sans = line.slice(2).split(' ')
    const c = new Chess()
    let [n, path, away] = [0, '', 0]
    for (let i = 0; i < Math.min(sans.length, plies); i++) {
      let k = keys.get(path)
      if (!k) {
        try {
          while (n < i) c.move(sans[n++])
        } catch {
          break
        }
        keys.set(path, (k = epd(c)))
      }
      away = at.has(k) ? 0 : away + 1
      if (away > 4) break // ya no vuelve a las líneas
      if (!away) {
        const m = human.get(k) ?? human.set(k, new Map()).get(k)!
        m.set(sans[i], (m.get(sans[i]) ?? 0) + 1)
      }
      path += ` ${sans[i]}`
    }
  }

// Lo ya evaluado se guarda: repetir tras un retoque cuesta segundos.
const CACHE = '.cache/guides/draft-eval.json'
const done: Record<string, Line[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
const engines = pool(procs)
const p = { analyse: async (fen: string, depth: number) => (done[`${depth} ${fen}`] ??= await engines.analyse(fen, depth)) }
const out = await Promise.all(
  [...at].map(async ([k, pos]) => {
    const said: string[] = []
    const best = await p.analyse(pos.fen, 14)
    const top = score(best[0])
    const show = best.map((l) => `${score(l)} ${new Chess(pos.fen).move({ from: l.pv[0].slice(0, 2), to: l.pv[0].slice(2, 4), promotion: l.pv[0][4] }).san}`).join(' | ')
    const after = async (san: string) => {
      const c = new Chess(pos.fen)
      c.move(san)
      return c.isGameOver() ? (c.isCheckmate() ? 9999 : 0) : -score((await p.analyse(c.fen(), 14))[0])
    }
    if (pos.turn === side) {
      for (const san of pos.taught) {
        const v = await after(san)
        if (top - v >= 40) said.push(`FLOJA ${san} (${v})  [${show}]`)
      }
    } else {
      const seen = human.get(k)
      const all = [...(seen?.values() ?? [])].reduce((a, n) => a + n, 0)
      const plain = new Set([...pos.taught].map((s) => s.replace(/[+#]/g, '')))
      for (const [san, n] of seen ?? []) {
        const c = new Chess(pos.fen)
        try {
          c.move(san)
        } catch {
          continue
        }
        const known = plain.has(san) || at.has(epd(c))
        if (!known && n >= min && (100 * n) / all >= pct) said.push(`FALTA ${san} ${Math.round((100 * n) / all)} % (${n})`)
        if (n >= err) {
          const v = await after(san)
          if (top - v >= 70 && -v >= 60) said.push(`${known ? 'error ya puesto' : 'ERROR'} ${san} ${Math.round((100 * n) / all)} % (${n}): ${-v} para ti  ${known ? '' : (await reply(pos.fen, san))}`)
        }
      }
    }
    return said.length ? `${pos.path}\n    ${said.join('\n    ')}` : ''
  }),
)
async function reply(fen: string, san: string) {
  const c = new Chess(fen)
  c.move(san)
  if (c.isGameOver()) return ''
  const [l] = await p.analyse(c.fen(), 14)
  return '→ ' + l.pv.slice(0, 5).map((u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' ')
}
engines.close()
writeFileSync(CACHE, JSON.stringify(done))
console.log(out.filter(Boolean).join('\n'))
