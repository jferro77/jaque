import { readFileSync, writeFileSync } from 'node:fs'
export const load = () => readFileSync('.cache/cat/cat.txt', 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => {
  const [fam, id, name, color, size, starts, ...o] = l.split('|')
  const v = (k) => (o.find((x) => x.startsWith(k + '=')) ?? '').slice(k.length + 1).split(',').filter(Boolean)
  return { fam, id, name, color, size, starts: starts.split(';'), g: o.includes('g'), t: o.includes('t'), met: o.includes('met'), vs: v('vs'), dep: v('dep') }
})
if (process.argv[2] === 'go') {
  const G = load(), ids = new Set(G.map((g) => g.id))
  const old = (await import('../../src/content/guideIndex.ts')).GUIDES
  const oldIds = new Set([...old.map((g) => g.id), 'eslava', 'nimzo', 'indiadama', 'indiarey', 'grunfeld', 'cambio', 'catalana'])
  if (ids.size !== G.length) console.log('ids repetidos')
  for (const g of G) { if (oldIds.has(g.id)) console.log('ya existe', g.id); for (const x of [...g.vs, ...g.dep]) if (!ids.has(x) && !oldIds.has(x)) console.log(g.id, '→', x, '?') }
  const { OPENINGS } = await import('../../src/content/openingIndex.ts')
  const N = [...old.map((g) => ({ id: g.id, starts: [g.start, ...(g.starts ?? [])] })), ...OPENINGS.filter((o) => !o.guide).map((o) => ({ id: o.id, starts: [o.start] }))]
  const base = ['e4', 'd4', 'c4', 'Nf3', 'e4 e5', 'e4 c5', 'd4 d5', 'd4 Nf6'].map((s) => ({ id: '=' + s, starts: [s] }))
  writeFileSync('.cache/cat/t.json', JSON.stringify([...G.map((g) => ({ id: g.id, starts: g.starts })), ...N, ...base]))
  console.log(G.length, 'nuevas', N.length, 'hechas o en marcha')
}
