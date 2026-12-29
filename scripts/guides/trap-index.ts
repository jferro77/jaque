// Lista de trampas para «Poner trampas» (src/content/trapIndex.json), sacada de las guías y sus frecuencias.
// Uso: node scripts/guides/trap-index.ts      (al cambiar las trampas de una guía o al juntar guías nuevas)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { trapIndex } from '../../src/lib/trapIndex.ts'

const read = (f: string) => JSON.parse(readFileSync(`src/content/${f}.json`, 'utf8'))
const ids = readdirSync('src/content/guides').map((f) => f.replace('.json', '')).sort()
const list = trapIndex(ids.map((id) => ({ guide: read(`guides/${id}`), en: read(`guides-en/${id}`), stats: read(`guide-stats/${id}`) })))
writeFileSync('src/content/trapIndex.json', JSON.stringify(list, null, 1) + '\n')
console.log(`${list.length} trampas de ${new Set(list.map((t) => t.guide)).size} guías`)
