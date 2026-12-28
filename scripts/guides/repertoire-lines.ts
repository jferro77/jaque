// Apunta las líneas nuevas de los repertorios en src/content/repertoireLines.json (nunca quita una: su progreso se perdería).
// Uso: node scripts/guides/repertoire-lines.ts
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { lineId } from '../../src/lib/openings.ts'
import { SLOT_COLOR, type RepOption } from '../../src/lib/repertoire.ts'
import { repLineHash } from '../lib/repLineHash.ts'

const OUT = 'src/content/repertoireLines.json'
const old: Record<string, string> = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
const out: Record<string, string> = {}
for (const f of readdirSync('src/content/repertoires').sort()) {
  const r = JSON.parse(readFileSync(`src/content/repertoires/${f}`, 'utf8')) as RepOption & { lines: { san: string; was?: string[] }[] }
  const now = r.lines.flatMap((l) => [l.san, ...(l.was ?? [])]).map((san) => {
    const c = new Chess()
    return repLineHash(lineId(SLOT_COLOR[r.slot], san.split(' ').map((s) => c.move(s)).map((m) => m.from + m.to + (m.promotion ?? ''))))
  })
  const before = old[r.id]?.split(' ') ?? []
  const lost = before.filter((h) => !now.includes(h))
  if (lost.length) throw new Error(`${r.id}: ${lost.length} líneas publicadas ya no están: su progreso se perdería`)
  out[r.id] = [...before, ...now.filter((h) => !before.includes(h))].join(' ')
}
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
console.log(Object.entries(out).map(([id, h]) => `${id}: ${h.split(' ').length}`).join('\n'))
