import { readFileSync, writeFileSync } from 'node:fs'
import { T, waves, G, r, W, clash } from './plan.mjs'
import { A } from './assign.mjs'
const ev = JSON.parse(readFileSync('.cache/cat/eval.json', 'utf8'))
const N = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '.'), dec = (x, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−')
const es = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' }
const sp = (s) => s.split(' ').map((m, i) => (i % 2 ? '' : i / 2 + 1 + '.') + (m === 'Bxf7' ? 'Axf7+' : m.replace(/[NBRQK]/g, (c) => es[c]))).join(' ')
const oldName = Object.fromEntries((await import('../../src/content/guideIndex.ts')).GUIDES.map((g) => [g.id, g.name]))
const SAME = { 'contra-londres': 'qgd eslava', 'contra-escocesa': 'doscaballos piano contra-escoces', 'contra-cuatro-caballos': 'contra-vienesa doscaballos piano', 'contra-raras-e5': 'contra-alfil contra-vienesa contra-danes', 'contra-petrov': 'italiana escocesa contra-stafford', 'contra-philidor': 'italiana escocesa', 'contra-raras-cf3': 'italiana escocesa espanola', 'contra-rossolimo': 'najdorf dragon', 'contra-cerrada': 'kan taimanov dragon najdorf', alfil: 'italiana', vienesa: 'viena', 'contra-raras-gd': 'cambio catalana', 'contra-eslava': 'cambio', 'espanola-cerrada': 'berlinesa doscaballos piano', 'contra-nimzo': 'cambio catalana', 'contra-reti': 'qgd', petrov: 'stafford' }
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
const CUT = 7
const bodies = ['', '']
waves.forEach((w, k) => {
  let body = `### Oleada ${k + 1}\n\n`
  for (const t of w) {
    const out = [...new Set(t.ids.flatMap((i) => [...G.get(i).vs, ...(SAME[i]?.split(' ') ?? [])]))].filter((x) => !t.ids.includes(x))
    const dep = [...new Set(t.ids.flatMap((i) => G.get(i).dep))].filter((x) => !t.ids.includes(x))
    body += `**T${num.get(t)}. ${t.name}** (tamaño ${dec(t.w)})\n\n| Guía | \`id\` | Color | Empieza con | Partidas | ¿Fiable? | ¿De trampas? | Tamaño |\n|---|---|---|---|---|---|---|---|\n${t.ids.map(row).join('\n')}\n\n`
    if (dep.length) body += `- **Depende de**: ${dep.map((d) => code(d) + (G.has(d) ? ` (T${num.get(T.find((x) => x.ids.includes(d)))})` : ' (ya hecha o en marcha)')).join(', ')}.\n`
    if (out.length) body += `- **No contradecir a**: ${out.map((d) => code(d) + (G.has(d) ? ` (T${num.get(T.find((x) => x.ids.includes(d)))})` : '')).join(', ')}.\n`
    body += '\n'
  }
  bodies[k < CUT ? 0 : 1] += body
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
  if (h('d4 d5') && s !== 'd4 d5') return ['contra-londres', 'londres']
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
const body = bodies.join('')
export { body, ap }
if (process.argv[2] === 'mira') { console.log(JSON.stringify(stats, null, 1)); console.log(body.length, ap.length);  }

if (process.argv[2] === 'doc') {
  const cov = JSON.parse(readFileSync('.cache/cat/cover.json', 'utf8')), P = (k) => dec(cov[k][3]) + ' %'
  const folds = readFileSync('.cache/cat/folds.txt', 'utf8').trim().split('\n').map((l) => l.split('|'))
  const fn = JSON.parse(readFileSync('.cache/cat/folds-n.json', 'utf8')).c
  const miss = all.filter((g) => !ev[g.starts[0]]); if (miss.length) throw new Error('sin motor: ' + miss.map((g) => g.id))
  const p1 = waves.slice(0, CUT).flat(), p2 = waves.slice(CUT).flat(), ng = (ts) => ts.reduce((a, t) => a + t.ids.length, 0)
  const s = stats, few = all.filter((g) => r.c[g.id][0] < 300).map((g) => `${code(g.id)} (${r.c[g.id][0]})`)
  const list = (x) => all.filter((g) => g.fi === x).map((g) => code(g.id)).join(', ')
  const nm = (id) => oldName[id] ?? G.get(id)?.name ?? id
  const max = cov.at(-1)[3]
  writeFileSync('docs/catalogo-aperturas.md', `# Catálogo de aperturas que faltan

Escrito el 2026-12-29. Dice qué guías faltan, con sus cifras, y en qué orden hacerlas en varias sesiones a la vez. Las reglas de contenido y los pasos de una
guía están en \`docs/plan-aperturas.md\`; aquí no se repiten.

## Resumen

| | Tandas | Oleadas de 4 | Guías | Partidas cubiertas al acabar |
|---|---|---|---|---|
| Ya hechas, más las 7 de la 6h | – | – | ${Object.keys(oldName).length + 7} | ${P(0)} |
| **Primera parte: lo que se encuentra un aficionado** | ${p1.length} (T1–T${p1.length}) | ${CUT} | ${ng(p1)} | **${P(CUT)}** |
| **Segunda parte: el resto, para más adelante** | ${p2.length} (T${p1.length + 1}–T${s.T}) | ${s.w - CUT} | ${ng(p2)} | ${P(s.w)} |
| **Total que falta** | **${s.T}** | **${s.w}** | **${s.total}** | |

- De las ${s.total}: ${s.C} completas y ${s.c} cortas; ${s.white} con blancas y ${s.black} con negras.
- **El corte va tras la oleada ${CUT}.** La primera parte sube la cobertura ${dec(cov[CUT][3] - cov[0][3])} puntos; la segunda, ${dec(max - cov[CUT][3])}. La segunda sirve para dominar algo concreto (una variante de la Francesa, un
  gambito raro), no para estar preparado ante más rivales.
- **Cómo se mide la cobertura**: se mira cada partida desde los dos lados y se cuenta si en las 8 primeras jugadas aparece una apertura que tenga guía para ese color (para «contra
  la Francesa», basta con que el rival juegue 1…e6). El ${dec(100 - max)} % que queda fuera son partidas que en las 8 primeras jugadas no pasan por ninguna de estas guías con ese color (no se ha medido por qué).

| Oleada | ${waves.map((_, i) => i + 1).join(' | ')} |
|---|${waves.map(() => '---').join('|')}|
| Cobertura acumulada (%) | ${waves.map((_, i) => dec(cov[i + 1][3])).join(' | ')} |

## De 226 a ${s.total} guías: qué se ha agrupado y por qué

La primera lista tenía 226. ${folds.length} eran en realidad un apartado de otra. El criterio sale de cómo funciona una guía: **en cada posición enseña una sola jugada tuya**.
- Si varias cosas **las elige el rival**, van juntas: tú solo necesitas una guía que las conteste todas. Por eso casi todas las «contra…» de variantes raras se han unido.
- Si son la **misma idea por otro orden**, van juntas.
- Si las **eliges tú** y son planes distintos, van separadas: no caben en la misma guía sin contradecirse. Por eso siguen aparte los gambitos con nombre, que además son cortos.
- Con **menos de 100 partidas** en la muestra no se puede saber qué responde la gente: se enseñan desde el otro lado. No tendrán guía para jugarlos; si se quieren, haría falta otra muestra.

| Lo que era una guía | Partidas | Ahora va dentro de | Por qué |
|---|---|---|---|
${folds.map(([id, n, to, why]) => `| ${n} | ${N(fn[id][0])} | ${nm(to)} (${code(to)}) | ${why[0].toUpperCase() + why.slice(1)} |`).join('\n')}

Lo que pide tocar una guía ya hecha (\`rey\`, \`contra-rey\`, \`viena\`, \`qgd\`) son ampliaciones pequeñas: Hamppe-Muzio (en \`viena\`), Allgaier (en \`contra-rey\`) y repasar la Catalana (en \`qgd\`). Las hace la
sesión que junta, no una tanda.

## Cómo leer las tablas
- **Partidas**: cuántas de las ${N(r.games)} de la muestra de Lichess (noviembre de 2026, media 1000–1900, 3 minutos o más) pasan por la posición, por cualquier orden de jugadas. En las guías
  «contra…» cuenta la posición donde empieza la guía. (\`plan-aperturas.md\` habla de 1,42 M: el recuento de ahora da más y coincide con los datos de las guías publicadas.)
- **¿Fiable?**: entre paréntesis, la cifra del motor vista desde blancas al empezar (Stockfish, la versión de la app; profundidad 20 o 4 segundos). Se compara con el inicio normal (+0,35). **Sí**: cuesta como mucho
  0,6 peones, el mismo listón del validador. **Regular**: hasta 1,2. **No**: más; se puede enseñar, pero diciendo su coste. Si hay varios comienzos, es la cifra del primero.
- **¿De trampas?**: entre paréntesis, partidas ganadas por quien la juega en menos de 12 jugadas completas (mate, abandono o tiempo). Lo normal es 4,0 % con blancas y 2,9 % con negras. **Sí**: al menos vez y media lo
  normal. **Algo**: tiene trampas conocidas, pero no se nota en las cifras. Es una pista, no la medida de la ficha (\`traps\`), que sale al hacer la guía.
- **Tamaño**: *completa*, de 100 a 200 líneas (cuenta 1); *corta*, de 30 a 70 (cuenta 0,4). Cada tanda suma entre ${dec(Math.min(...s.units))} y ${dec(Math.max(...s.units))}, como las últimas (6c a 6g-2).
- **«y N más»**: otros comienzos de la misma guía; están todos en \`docs/catalogo/cat.txt\`.

## Reglas para trabajar a la vez
1. **Posiciones**: las cuatro tandas de una oleada no comparten apertura. Está medido: en ningún par llegan al 2 % las partidas que pasan por dos guías de tandas distintas. Lo que coincide son trasposiciones
   sueltas${s.roce.length ? ` (la mayor, ${s.roce.sort((a, b) => b[1] - a[1])[0][2].replace('/', ' y ').replace(/ (\d+)$/, ', $1 partidas')})` : ''}. Hay que evitar que dos sesiones enseñen jugadas distintas ahí: al juntar, lo caza la prueba de «misma posición, misma jugada» si se añaden a ella las guías nuevas.
2. **Ficheros propios**: \`scripts/guides/<id>.mjs\`, \`guides/<id>.json\`, \`guides-en/<id>.json\` y \`guide-stats/<id>.json\`. Los trozos comunes entre guías de una tanda, en un fichero nuevo con el nombre de la tanda.
3. **Ficheros de todos**: \`guideIndex.ts\` y \`openingIndex.ts\` los necesita cada sesión para validar, así que cada una añade solo sus entradas, en un bloque seguido. \`guideFacts.json\` y \`openingFacts.json\` se generan:
   al juntar **no se mezclan a mano**, se vuelven a generar. El tutorial, \`STATUS.md\`, \`plan-aperturas.md\` y las guías ya hechas solo los toca la sesión que junta.
4. **Trozos comunes que ya existen** (\`antes.mjs\`, \`sin-cc6.mjs\`, \`fork.mjs\`, \`sin-c4.mjs\` de la 6h…): usarlos sin cambiarlos. Si hay que cambiarlos, se apunta para la que junta.
5. **Juntar tras cada oleada**, antes de empezar la siguiente: hay tandas que dependen de otras («Depende de») y todas deben respetar lo ya enseñado («No contradecir a»).
6. **Antes de la oleada 1 tiene que estar juntada la 6h.** Su fichero \`sin-c4.mjs\` (qué hacer con negras si el rival no juega c4) es la base de \`contra-londres\` (T1).

## Avisos
- **No fiables según el motor** (decir el coste siempre): ${list('No')}.
- **Regulares**: ${list('Regular')}.
- **Pocas partidas** (menos de 300; usar la muestra ampliada, \`--wide\`): ${few.join(', ')}.

## Primera parte: lo que se encuentra un aficionado (oleadas 1 a ${CUT})

Orden: lo que más se juega primero. En las «contra…» cuenta cuántas veces te juegan esa defensa.

${bodies[0]}## Segunda parte: el resto (oleadas ${CUT + 1} a ${s.w})

${bodies[1]}## Dónde va cada nombre de la base ECO

La app usa la base de Lichess (\`public/data/openings.json\`, ${N(A.length)} entradas). **Todas tienen sitio.** Aquí está cada nombre hasta la primera variante, y también todos los gambitos y trampas, con sus partidas entre
paréntesis; lo que cuelga de un nombre va con él. Dos guías separadas por «/» son los dos lados o dos formas de jugar lo mismo. El reparto es automático (la última guía por la que pasan sus jugadas): dice
en qué guía hay que nombrarlo, no que deba tener líneas.

- **Generales, sin guía única** (posiciones de paso, de las que salen muchas guías): ${loose.map((a) => `${a.name} (${sp(a.san)})`).join('; ')}.
${ap}
## Cómo se rehace
Las fuentes están en \`docs/catalogo/\`: \`cat.txt\` (guías), \`folds.txt\` (agrupadas) y \`tandas.txt\` (reparto). Se copian a \`.cache/cat/\` y, desde la raíz: \`dump.ts\` (una pasada a la muestra), \`build-t.mjs go\`,
\`count.ts .cache/cat/t.json .cache/cat/t-out.json\`, \`eval.ts\` (motor), \`cover.ts\` (cobertura), \`assign.mjs\` (nombres ECO, usa \`eco-o.json\`) y \`doc.mjs doc\` (escribe este documento).
`)
}
