// Pone en una guía ya hecha las trampas de scripts/guides/trampas/<id>.mjs, en los dos idiomas y sin tocar nada más (docs/tandas/trampas.md).
// Uso: node scripts/guides/trampas.mjs [id …]      (sin ids, todas)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('scripts/guides/trampas').map((f) => f.replace('.mjs', ''))
for (const id of ids) {
  const file = (dir) => `src/content/${dir}/${id}.json`
  if (!existsSync(file('guides'))) throw new Error(`No hay guía ${id}`)
  const { default: list } = await import(`./trampas/${id}.mjs`)
  const g = JSON.parse(readFileSync(file('guides'), 'utf8'))
  const en = JSON.parse(readFileSync(file('guides-en'), 'utf8'))
  // Fuera las traducciones de las trampas de antes que no use nadie más.
  const { traps: old = [], ...rest } = g
  const used = JSON.stringify(rest)
  for (const t of old) for (const s of [t.title, t.text, t.win, t.safe]) if (!used.includes(JSON.stringify(s))) delete en[s]
  const T = ([es, e]) => {
    if (en[es] && en[es] !== e) throw new Error(`${id}: dos traducciones de «${es}»`)
    en[es] = e
    return es
  }
  rest.traps = list.map(({ id, title, theirs, after, bait, best, cost, text, arrow, fall, miss, win, dodge, safe }) => ({
    id, title: T(title), ...(theirs && { theirs }), after, bait, ...(!theirs && { best, cost }), text: T(text), ...(arrow && { arrow }), fall, ...(miss && { miss }), win: T(win), dodge, safe: T(safe),
  }))
  writeFileSync(file('guides'), JSON.stringify(rest, null, 2) + '\n')
  writeFileSync(file('guides-en'), JSON.stringify(en, null, 2) + '\n')
  console.log(`${id}: ${list.length} trampas`)
}
