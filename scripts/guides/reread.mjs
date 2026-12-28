// Para releer una guía contra sus posiciones: cada nota con la cuenta del material vista desde el alumno, y las partidas parada a parada.
// Uso: node scripts/guides/reread.mjs <id> [texto]      (con texto, solo las notas que lo contienen; admite expresiones: "peón|pieza")
import { readFileSync } from 'node:fs'
import { Chess } from 'chess.js'

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const [id, find] = process.argv.slice(2)
const g = JSON.parse(readFileSync(`src/content/guides/${id}.json`, 'utf8'))
const count = (c) => {
  const n = c.board().flat().reduce((a, p) => a + (p ? (p.color === g.color[0] ? 1 : -1) * VALUE[p.type] : 0), 0)
  return (n > 0 ? '+' : '') + n
}
for (const [key, note] of Object.entries(g.notes)) {
  if (find && !new RegExp(find, 'i').test(note.text)) continue
  const c = new Chess()
  for (const san of key.split(' ')) c.move(san)
  console.log(`${count(c)}  ${key}  ·  ${note.text}`)
}
for (const game of find ? [] : (g.games ?? [])) {
  console.log(`\n${game.id}`)
  const c = new Chess()
  const sans = game.san.split(' ')
  sans.forEach((san, i) => {
    c.move(san)
    const stop = game.stops.find((s) => s.at === i + 1)
    if (stop) console.log(`${count(c)}  ${stop.at} ${san}  ·  ${stop.text}  [sigue ${sans.slice(i + 1, i + 4).join(' ')}]\n    ${c.fen()}`)
  })
}
