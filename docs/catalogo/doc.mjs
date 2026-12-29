import { readFileSync, writeFileSync } from 'node:fs'
import { T, waves, G, r, W, clash } from './plan.mjs'
import { A } from './assign.mjs'
const ev = JSON.parse(readFileSync('.cache/cat/eval.json', 'utf8'))
const N = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '.'), dec = (x, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−')
const es = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' }
const sp = (s) => s.split(' ').map((m, i) => (i % 2 ? '' : i / 2 + 1 + '.') + (m === 'Bxf7' ? 'Axf7+' : m.replace(/[NBRQK]/g, (c) => es[c]))).join(' ')
const oldName = Object.fromEntries((await import('../../src/content/guideIndex.ts')).GUIDES.map((g) => [g.id, g.name]))
const num = new Map(waves.flat().map((t, i) => [t, i + 1]))
const code = (id) => '`' + id + '`'
const size = { C: 'Completa', c: 'Corta', d: 'Defensa' }
const bw = 0.04, bb = 0.029
const row = (id) => {
  const g = G.get(id), c = r.c[id], q = (g.color === 'w' ? c[3] : c[4]) / c[0], e = ev[g.starts[0]]?.cp
  const pay = e === undefined ? NaN : g.color === 'w' ? 35 - e : e - 35
  const fi = Number.isNaN(pay) ? 'Pendiente' : pay <= 60 ? 'Sí' : pay <= 120 ? 'Regular' : 'No'
  const hot = c[0] >= 100 && q >= 1.5 * (g.color === 'w' ? bw : bb)
  const tr = (hot ? 'Sí' : g.t ? 'Algo' : 'No') + (c[0] >= 100 ? ` (${dec(100 * q)} %)` : ' (pocos datos)')
  g.fi = fi; g.hot = hot
  const cp = e === undefined ? 'sin medir' : Math.abs(e) >= 9000 ? 'mate' : (e > 0 ? '+' : '') + dec(e / 100)
  return `| ${g.name} | ${code(id)} | ${g.color === 'w' ? 'Blancas' : 'Negras'} | ${sp(g.starts[0])}${g.starts.length > 1 ? ` *(y ${g.starts.length - 1} más)*` : ''} | ${N(c[0])} | ${fi} (${cp}) | ${tr} | ${size[g.size]} |`
}
const names = (ids) => ids.map(code).join(', ')
const all = [...G.values()], cnt = (f) => all.filter(f).length
let body = ''
waves.forEach((w, k) => {
  body += `### Oleada ${k + 1}\n\n`
  for (const t of w) {
    const out = [...new Set(t.ids.flatMap((i) => G.get(i).vs))].filter((x) => !t.ids.includes(x))
    const dep = [...new Set(t.ids.flatMap((i) => G.get(i).dep))].filter((x) => !t.ids.includes(x))
    body += `**T${num.get(t)}. ${t.name}** (tamaño ${dec(t.w)})\n\n| Guía | \`id\` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |\n|---|---|---|---|---|---|---|---|\n${t.ids.map(row).join('\n')}\n\n`
    if (dep.length) body += `- **Depende de**: ${dep.map((d) => code(d) + (G.has(d) ? ` (T${num.get(T.find((x) => x.ids.includes(d)))})` : ' (ya hecha o en marcha)')).join(', ')}.\n`
    if (out.length) body += `- **No contradecir a**: ${out.map((d) => code(d) + (G.has(d) ? ` (T${num.get(T.find((x) => x.ids.includes(d)))})` : '')).join(', ')}.\n`
    body += '\n'
  }
})
// Apéndice
const fall = (a) => {
  const s = a.san, h = (p) => s === p || s.startsWith(p + ' ')
  if (/Grünfeld/.test(a.name)) return ['grunfeld', 'contra-grunfeld']
  if (/^King's Indian/.test(a.name) || h('d4 Nf6 c4 g6')) return ['indiarey', 'contra-indiarey']
  if (/Benoni/.test(a.name) || h('d4 Nf6 c4 c5')) return ['benoni', 'contra-benoni']
  if (/^Queen's Gambit|^Slav Defense/.test(a.name)) return ['qgd', 'cambio']
  if (h('d4 Nf6 c4 e6')) return ['indiadama', 'contra-india-dama']
  if (h('d4 Nf6 c4') && s !== 'd4 Nf6 c4') return ['contra-raras-d4']
  if (h('d4 Nf6 Nf3') && s !== 'd4 Nf6 Nf3') return ['contra-sistemas-cf6', 'londres']
  if (h('d4 Nf6') && !['d4 Nf6', 'd4 Nf6 c4', 'd4 Nf6 Nf3'].includes(s)) return ['contra-sistemas-cf6']
  if (h('d4 e6')) return ['contra-raras-d4']
  if (h('d4 d5') && s !== 'd4 d5') return ['contra-colle', 'londres']
  if (h('e4 c5') && s !== 'e4 c5') return ['antisiciliana', 'contra-morra']
  if (h('e4 e5 Nf3 Nc6') && s !== 'e4 e5 Nf3 Nc6') return ['doscaballos', 'piano']
  return null
}
const by = new Map(), loose = []
for (const a of A) {
  const ids = a.ids.length ? [...new Set(a.ids)] : fall(a)
  if (!ids) { loose.push(a); continue }
  const [f, v = ''] = a.name.split(': '), parts = v.split(', ')
  const cut = parts.findIndex((p) => /Gambit|Countergambit|Sacrifice|Trap|Mate|Counterattack/.test(p))
  const nm = v ? `${f}: ${parts.slice(0, Math.max(1, cut + 1)).join(', ')}` : f
  const k = ids.join(' / '); const m = by.get(k) ?? by.set(k, new Map()).get(k)
  m.set(nm, Math.max(m.get(nm) ?? 0, a.n))
}
const order = new Map([...Object.keys(oldName), ...waves.flat().flatMap((t) => t.ids)].map((x, i) => [x, i]))
let ap = ''
for (const [k, m] of [...by].sort((a, b) => (order.get(a[0].split(' / ')[0]) ?? 40.5) - (order.get(b[0].split(' / ')[0]) ?? 40.5))) {
  const fam = new Map(); for (const [n, c] of m) { const [f, v] = n.split(': '); (fam.get(f) ?? fam.set(f, []).get(f)).push(v ? `${v} (${N(c)})` : null) }
  ap += `- **${k.split(' / ').map(code).join(' / ')}** — ${[...fam].map(([f, v]) => { const x = v.filter(Boolean); return f + (x.length ? `: ${x.join('; ')}` : '') }).join('. ')}.\n`
}
globalThis.stats = { total: G.size, C: cnt((g) => g.size === 'C'), c: cnt((g) => g.size === 'c'), d: cnt((g) => g.size === 'd'), T: T.length, w: waves.length, white: cnt((g) => g.color === 'w'), black: cnt((g) => g.color === 'b'), no: cnt((g) => g.fi === 'No'), reg: cnt((g) => g.fi === 'Regular'), small: all.filter((g) => r.c[g.id][0] < 300).map((g) => g.id), hot: cnt((g) => g.hot), loose: loose.map((a) => a.name + ' | ' + a.san), roce: waves.flatMap((w, k) => w.flatMap((a, i) => w.slice(i + 1).map((b) => [k + 1, ...clash(a, b)]))).filter((x) => x[1] > 0.005), units: T.map((t) => +t.w.toFixed(1)) }
export { body, ap }
if (process.argv[2] === 'ver') { console.log(JSON.stringify(stats, null, 1)); console.log(body.length, ap.length); console.log(ap.slice(0, 2500)) }
if (process.argv[2] === 'borrador') writeFileSync('docs/catalogo-aperturas.md', `# Catálogo de aperturas que faltan — BORRADOR, trabajo en pausa (2026-12-29)

**Estado:** ${G.size} guías previstas en ${T.length} tandas y ${waves.length} oleadas de 4. La lista, las partidas y el reparto están medidos; ${all.filter((g) => ev[g.starts[0]]).length} de ${G.size} guías tienen ya la cifra del motor.

## Qué falta y cómo seguir
1. Terminar el motor: \`node .cache/cat/eval.ts\` (2 motores, unos minutos; sigue donde se quedó).
2. \`node .cache/cat/doc.mjs ver\`: resumen, choques entre tandas de la misma oleada y nombres ECO sin guía. Está sin probar entero: revisarlo.
3. Escribir la versión final: cómo leer las tablas, reglas para ir en paralelo (ficheros comunes, no repetir posiciones), las tandas y el apéndice «dónde va cada nombre ECO».
4. Mirar qué deja hecho la 6h (jugar sin c4) antes de dar por buenas \`contra-sistemas-cf6\`, \`contra-colle\` y \`contra-londres\`.
5. Revisar, quitar este aviso, commit e informe final.

**Dónde está todo:** las fuentes van en \`docs/catalogo/\` (copia de \`.cache/cat/\`, que es donde se ejecutan): \`cat.txt\` es la lista de guías y \`tandas.txt\` el reparto. Las partidas ya extraídas (\`g0.txt\`…\`g5.txt\`, 1.810.772 partidas, media 1000–1900) solo están en la \`.cache/cat/\` de esta copia; si se pierden, \`dump.ts\` las rehace en unos minutos. \`docs/catalogo/\` se borra al terminar.

**Criterios:** una guía solo enseña una jugada por posición, así que las alternativas propias van en guías distintas y las del rival, dentro de la misma. Tamaño: completa 1, corta 0,4, defensa 0,2. «Fiable»: lo que cuesta frente al inicio (+0,35): hasta 0,6 peones sí, hasta 1,2 regular, más no. «De trampas»: porcentaje de partidas ganadas en 12 jugadas o menos (lo normal es 4,0 % con blancas y 2,9 % con negras).

## Tandas (provisional)

${body}`)
