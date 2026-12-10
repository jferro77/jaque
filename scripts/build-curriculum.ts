/**
 * Extrae la lista de lecciones de docs/curriculum.md a src/content/curriculum.json
 * (id, nivel, pilar, título, temas de puzzles). La usan el plan diario y el curso adaptado.
 * Uso: node scripts/build-curriculum.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { parseCurriculum } from './lib/curriculum.ts'

const md = readFileSync('docs/curriculum.md', 'utf8')
const items = parseCurriculum(md)
writeFileSync('src/content/curriculum.json', JSON.stringify(items, null, 1) + '\n')
console.log(`${items.length} lecciones → src/content/curriculum.json`)
