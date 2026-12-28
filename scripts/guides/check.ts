// Revisa una guía sin el motor, en un segundo: estructura y respuestas frecuentes sin contestar.
// Uso: node scripts/guides/check.ts <id> [más ids]
import { existsSync, readFileSync } from 'node:fs'
import { checkGuide, uncovered, type Guide, type GuideStats } from '../../src/lib/guide.ts'

for (const id of process.argv.slice(2)) {
  const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8')) as Guide
  const stats = `src/content/guide-stats/${id}.json`
  const bad = [...checkGuide(g).errors, ...(existsSync(stats) ? uncovered(g, JSON.parse(readFileSync(stats, 'utf8')) as GuideStats) : ['faltan las frecuencias'])]
  console.log(bad.length ? `✗ ${id}\n  ${bad.join('\n  ')}` : `✓ ${id}`)
}
