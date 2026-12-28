// Las tres mejores jugadas de muchas posiciones a la vez, para decidir las líneas de una guía.
// Uso: node scripts/guides/probe.ts <posiciones.txt> [procesos=6] [abreviaturas.json]
//   Una posición por línea, en jugadas (SAN inglesa). Las cifras son de quien mueve, en centésimas.
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { expand, pool } from './pool.ts'

const [file, procs = '6', abbrFile] = process.argv.slice(2)
const abbr: [string, string][] = abbrFile ? JSON.parse(readFileSync(abbrFile, 'utf8')) : []
const p = pool(Number(procs))
const out = await Promise.all(
  readFileSync(file, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean).map(async (line) => {
    const c = new Chess()
    for (const s of expand(abbr, line).split(' '))
      try {
        c.move(s)
      } catch {
        return `${line}\n    ILEGAL: ${s}`
      }
    const best = (await p.analyse(c.fen())).map((l) => {
      const d = new Chess(c.fen())
      return `${l.mate !== undefined ? `#${l.mate}` : l.cp} ${l.pv.slice(0, 6).map((u) => d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san).join(' ')}`
    })
    return `${line}  (${c.turn()})\n    ${best.join(' | ')}`
  }),
)
p.close()
console.log(out.join('\n'))
