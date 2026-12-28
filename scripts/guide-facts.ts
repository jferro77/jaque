// Ficha sincera de cada guía (src/lib/guideFacts.ts y guideFactsBuild.ts): riesgo, trampas, estudio, motor y resultados, todo con datos.
//   node scripts/guide-facts.ts      → escribe src/content/guideFacts.json (después de validar las guías y sus frecuencias)
// Lo que dice el motor: de todas las posiciones a las que lleva la guía, la peor para el alumno. Las candidatas salen de la
// caché del validador (profundidad 16) y se vuelven a mirar más a fondo.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { GUIDES } from '../src/content/guideIndex.ts'
import type { Guide, GuideStats } from '../src/lib/guide.ts'
import type { GuideFacts } from '../src/lib/guideFacts.ts'
import { guideFacts, guidePositions } from '../src/lib/guideFactsBuild.ts'
import { cachedEngine } from './lib/engine.ts'

const DEPTH = 20
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
const quick: Record<string, number> = existsSync('.cache/guide-eval.json') ? read('.cache/guide-eval.json') : {}
const engine = cachedEngine('.cache/guide-facts.json', 1)

const out: Record<string, GuideFacts> = {}
for (const { id } of GUIDES) {
  const g = read(`src/content/guides/${id}.json`) as Guide
  const stats = read(`src/content/guide-stats/${id}.json`) as GuideStats
  const at = guidePositions(g).map(({ fen, san }) => {
    const score = quick[`16|${fen.split(' ').slice(0, 4).join(' ')}|${san}`]
    if (score === undefined) throw new Error(`${id}: falta pasar antes npm run validate:content -- --guides`)
    return { fen, san, score }
  })
  let worst = Infinity
  for (const p of at.sort((a, b) => a.score - b.score).slice(0, 6)) {
    const c = new Chess(p.fen)
    c.move(p.san)
    const top = (await engine.analyse(c.fen(), DEPTH)).lines[0]
    const score = top?.mate !== undefined ? -10000 * Math.sign(top.mate) : -(top?.cp ?? 0)
    if (score < worst) worst = score
    console.log(`  ${id} ${p.san} ${c.fen().split(' ')[0]}: ${p.score} → ${score}`)
  }
  out[id] = guideFacts(g, stats, worst)
  console.log(id, JSON.stringify(out[id]))
}
engine.save()
engine.close()
writeFileSync('src/content/guideFacts.json', `{\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`)
