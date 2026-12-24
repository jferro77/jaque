/**
 * Banco de pruebas de la revisión de partidas: revisa 49 partidas de referencia con el mismo código que la app
 * (`analyzeGame`/`buildReview`), compara cada jugada con la clase que le dio Chess.com y avisa si algo empeora.
 *
 * - La nota que vale es la del grupo de EXAMEN; los umbrales solo se ajustan con el de AJUSTE (`eval-split.json`).
 * - `--app` analiza como la app en cada dispositivo (ordenador, móvil y gama baja). Sin él, a prof. 16 con 3 líneas.
 * - Compara con `scripts/fixtures/eval-baseline.json`; si el examen empeora, acaba con código 1.
 * - Las evaluaciones se guardan en `.cache/eval-review/` (no versionado): la primera vez tarda minutos; luego, segundos.
 *
 * Uso: npm run eval:review -- [--app | --app=ordenador,movil,baja]
 *   --detail           tablas por clase y matriz de confusión de los dos grupos
 *   --try              mide las reglas propuestas (`lib/evalCandidates.ts`), sin implantarlas
 *   --save-baseline    guarda el resultado como línea base nueva (de los perfiles medidos)
 *   --games=id1,id2    solo esas partidas (sin comparar con la línea base)
 *   --json=salida.json filas jugada a jugada
 *   --procs=8          procesos a la vez
 *   --plan='{"lines":3}'  con `--app`: prueba otros valores de `analysisPlan` (no se compara con la línea base)
 *   --tuning='{"excellent":0.02}'  prueba otros umbrales de `TUNING` (no se compara con la línea base)
 *   --depth=16 --deep=16 --engine=full   otra profundidad o el Stockfish completo (sin `--app`; no se comparan)
 */
import { fork } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { availableParallelism, freemem } from 'node:os'
import { bookPositions, type MoveClass, type PositionEval } from '../src/lib/review.ts'
import { APP_PROFILES, appPlan, CODE, DESKTOP_NODES_PER_MS, LETTER, loadBank, PROFILES, type Group, type ProfileId } from './lib/evalBank.ts'
import { CANDIDATES } from './lib/evalCandidates.ts'
import { accuracyError, compare, KINDS, kindOf, levelOf, LEVELS, near, ROWS, severe, SHORT, tally, type Baseline, type Judged, type Measured } from './lib/evalReport.ts'
import type { GameResult, Job, Row } from './lib/evalWorker.ts'

const arg = (name: string, def = '') => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? def
const has = (name: string) => process.argv.includes(`--${name}`)
const t0 = Date.now()
const CACHE = '.cache/eval-review'
const BASELINE = 'scripts/fixtures/eval-baseline.json'

const known = [/^--(app|detail|try|save-baseline)$/, /^--(app|games|json|procs|depth|deep|engine|plan|tuning)=/]
const wrong = process.argv.slice(2).filter((a) => !known.some((k) => k.test(a)))
if (wrong.length) throw new Error(`Opción desconocida: ${wrong.join(' ')}`)
const profiles: ProfileId[] = has('app') ? APP_PROFILES : arg('app') ? (arg('app').split(',') as ProfileId[]) : ['banco']
if (profiles.some((p) => !PROFILES[p])) throw new Error(`Perfiles: ${APP_PROFILES.join(', ')}`)
const depth = Number(arg('depth', '16'))
const deep = Number(arg('deep', '16'))
const full = arg('engine') === 'full'
const plan: Job['plan'] = arg('plan') ? JSON.parse(arg('plan')) : undefined
const tuning: Job['tuning'] = arg('tuning') ? JSON.parse(arg('tuning')) : undefined
const ids = arg('games').split(',').filter(Boolean)
const games = loadBank().filter((g) => !ids.length || ids.includes(g.id))
if (!games.length || ids.length > games.length) throw new Error('Alguna partida de --games no está en el banco')
/** ¿Son las condiciones de la línea base? */
const standard = !ids.length && depth === 16 && deep === 16 && !full && !plan && !tuning

// ---------- Cálculo en varios procesos ----------

/** Las posiciones del libro tardan ~2 s en calcularse: se guardan mientras no cambie `openings.json`. */
function bookFile(): string {
  const text = readFileSync('public/data/openings.json', 'utf8')
  const file = `${CACHE}/book-${createHash('sha1').update(text).digest('hex').slice(0, 10)}.json`
  if (!existsSync(file)) {
    mkdirSync(CACHE, { recursive: true })
    const openings: string[][] = JSON.parse(text).openings
    writeFileSync(file, JSON.stringify([...bookPositions(openings.map((o) => o[3].split(' ')))]))
  }
  return file
}

/** La mitad de los núcleos lógicos y como mucho la mitad de la memoria libre (~50 MB por motor, y 150 MB del proceso). */
function processes(): number {
  const lanes = Math.max(...profiles.map((p) => (PROFILES[p].device ? appPlan(PROFILES[p]).lanes : full ? 4 : 1)))
  const byMemory = Math.floor(freemem() / 2 / ((150 + 50 * lanes) * 1024 * 1024))
  return Number(arg('procs')) || Math.max(1, Math.min(Math.floor(availableParallelism() / 2), byMemory))
}

const bankFile = `${CACHE}/evals-mpv3${full ? '-full' : ''}.json`
const fresh: Record<string, PositionEval> = {}
function saveFresh() {
  if (!Object.keys(fresh).length) return
  const old = existsSync(bankFile) ? JSON.parse(readFileSync(bankFile, 'utf8')) : {}
  writeFileSync(`${bankFile}.tmp`, JSON.stringify({ ...old, ...fresh }))
  renameSync(`${bankFile}.tmp`, bankFile)
  for (const k of Object.keys(fresh)) delete fresh[k]
}

async function runAll(jobs: Job[]): Promise<GameResult[]> {
  const book = bookFile()
  const out: GameResult[] = []
  let computed = 0
  const one = () =>
    new Promise<void>((resolve, reject) => {
      const child = fork(new URL('./lib/evalWorker.ts', import.meta.url), [book], { serialization: 'advanced' })
      let finished = false
      const next = () => {
        const job = jobs.shift()
        if (job) return void child.send(job)
        finished = true
        child.kill()
        resolve()
      }
      child.on('message', (m: { ready?: true; result?: GameResult; error?: string }) => {
        if (m.error) {
          finished = true
          child.kill()
          jobs.length = 0
          return reject(new Error(m.error))
        }
        if (m.result) {
          out.push(m.result)
          computed += m.result.computed
          Object.assign(fresh, m.result.fresh)
          if (m.result.fresh) saveFresh()
          if (m.result.computed) process.stderr.write(`· ${m.result.job.profile} ${m.result.job.game}: ${m.result.computed} posiciones (faltan ${jobs.length})\n`)
        }
        next()
      })
      child.on('exit', (code) => !finished && reject(new Error(`Un proceso del banco se cerró (código ${code})`)))
    })
  await Promise.all(Array.from({ length: Math.min(processes(), jobs.length) }, one))
  if (computed) process.stderr.write(`${computed} posiciones calculadas en ${Math.round((Date.now() - t0) / 1000)} s\n`)
  return out
}

// Las partidas largas primero: así ningún proceso se queda solo al final.
const jobs = profiles
  .flatMap((profile) => games.map((g) => ({ n: g.moves.length * PROFILES[profile].slowdown ** -1, job: { game: g.id, profile, depth, deep, full, plan, tuning, candidates: has('try') } })))
  .sort((a, b) => b.n - a.n)
  .map((x): Job => x.job)
const results = await runAll(jobs)

// ---------- Informe ----------

const pct = (a: number, b: number, d = 0) => (b ? `${((100 * a) / b).toFixed(d).replace('.', ',')} %` : '—')
const lines: string[] = []
const say = (...xs: string[]) => lines.push(...xs)
const GROUP: Record<Group, string> = { exam: 'examen', tuning: 'ajuste' }
const order = new Map(games.map((g, i) => [g.id, i]))
const of = (p: ProfileId) => results.filter((r) => r.job.profile === p).sort((a, b) => order.get(a.job.game)! - order.get(b.job.game)!)
const measured = (rs: GameResult[]): Measured => ({
  rows: rs.flatMap((r) => r.rows),
  accuracy: rs.flatMap((r) => (r.accuracy.theirs ? [0, 1].map((k) => ({ group: r.rows[0].group, ours: r.accuracy.ours[k], theirs: r.accuracy.theirs![k] })) : [])),
})
const data = new Map(profiles.map((p) => [p, measured(of(p))]))
const rowsOf = (p: ProfileId, group: Group) => data.get(p)!.rows.filter((r) => r.group === group) as Row[]

const version = results[0].version
say(`Revisión de Jaque frente a Chess.com — ${games.length} partidas, ${games.reduce((a, g) => a + g.moves.length, 0)} jugadas, REVIEW_VERSION ${version}`)
if (!profiles.some((p) => PROFILES[p].device)) say(`Prof. ${depth} (repaso ${deep}), 3 líneas, sin topes${full ? ', Stockfish completo' : ''}. Como la app: --app`)
say('', '| Perfil | Grupo | Jugadas | Exacto | Misma o vecina | Graves | Desvío de precisión |', '|---|---|---|---|---|---|---|')
for (const p of profiles)
  for (const group of ['exam', 'tuning'] as const) {
    const x = tally(rowsOf(p, group))
    if (!x.n) continue
    const acc = data.get(p)!.accuracy.filter((a) => a.group === group)
    const b = group === 'exam' ? '**' : ''
    say(`| ${PROFILES[p].name} | ${b}${GROUP[group]}${b} | ${x.n} | ${b}${pct(x.exact, x.n, 1)}${b} (${x.exact}) | ${pct(x.near, x.n, 1)} | ${x.severe} (${pct(x.severe, x.n, 1)}) | ${acc.length ? `±${accuracyError(acc).toFixed(1).replace('.', ',')} (${acc.length} jugadores)` : '—'} |`)
  }

const costs = profiles.filter((p) => PROFILES[p].device && of(p).every((r) => r.cost))
if (costs.length) say('', '| Perfil | Segundos por partida (estimados) | Millones de nodos por partida |', '|---|---|---|')
for (const p of costs) {
  const mean = (k: 'elapsed' | 'total') => of(p).reduce((a, r) => a + r.cost![k], 0) / of(p).length
  say(`| ${PROFILES[p].name} | ${((mean('elapsed') * PROFILES[p].slowdown) / DESKTOP_NODES_PER_MS / 1000).toFixed(1).replace('.', ',')} | ${(mean('total') / 1e6).toFixed(1).replace('.', ',')} |`)
}

/** Una fila por parte y dos columnas (examen y ajuste) por perfil: exacto · graves. */
function parts(title: string, names: string[], pick: (r: Judged) => string) {
  say('', `### ${title} (exacto · graves)`, '', `| | ${profiles.flatMap((p) => [`${PROFILES[p].name}: examen`, 'ajuste']).join(' | ')} |`, `|---|${profiles.map(() => '---|---|').join('')}`)
  for (const name of names) {
    const cells = profiles.flatMap((p) =>
      (['exam', 'tuning'] as const).map((g) => {
        const x = tally(rowsOf(p, g).filter((r) => pick(r) === name))
        return x.n ? `${pct(x.exact, x.n)} de ${x.n} · ${x.severe}` : '—'
      }),
    )
    say(`| ${name} | ${cells.join(' | ')} |`)
  }
}
parts('Por nivel de quien mueve', LEVELS, (r) => levelOf(r.rating))
parts('Por tipo de posición', KINDS, (r) => kindOf(r.before))
parts('Por clase de Chess.com', ROWS.map((c) => SHORT[c]), (r) => SHORT[r.ref])

if (has('detail'))
  for (const p of profiles)
    for (const group of ['exam', 'tuning'] as const) {
      const rs = rowsOf(p, group)
      if (!rs.length) continue
      say('', `### ${PROFILES[p].name} · ${GROUP[group]}`, '', '| Clase | Chess.com la pone | Jaque la encuentra | Misma o vecina | Jaque la pone | Cuando la pone, acierta |', '|---|---|---|---|---|---|')
      for (const c of ROWS) {
        const ref = rs.filter((r) => r.ref === c)
        const put = rs.filter((r) => r.ours === c)
        const ok = ref.filter((r) => r.ours === c).length
        if (ref.length || put.length) say(`| ${SHORT[c]} | ${ref.length} | ${pct(ok, ref.length)} (${ok}) | ${pct(ref.filter((r) => near(r.ref, r.ours)).length, ref.length)} | ${put.length} | ${pct(ok, put.length)} |`)
      }
      say('', 'Matriz de confusión (filas: Chess.com; columnas: Jaque)', '', `| | ${ROWS.map((c) => SHORT[c]).join(' | ')} |`, `|---|${ROWS.map(() => '---|').join('')}`)
      for (const c of ROWS) {
        const ref = rs.filter((r) => r.ref === c)
        if (ref.length) say(`| ${SHORT[c]} | ${ROWS.map((o) => ref.filter((r) => r.ours === o).length || '·').join(' | ')} |`)
      }
      const special = rs.filter((r) => r.ref !== r.ours && [r.ref, r.ours].some((c) => c === 'brilliant' || c === 'tricky' || c === 'forced'))
      if (special.length) say('', 'Fallos en Brillante, Complicado y Forzada:')
      for (const r of special) say(`- ${r.game} ${Math.ceil(r.ply / 2)}${r.ply % 2 ? '.' : '...'}${r.san} (${r.rating}): Chess.com ${SHORT[r.ref]}, Jaque ${SHORT[r.ours]}`)
    }

if (has('try')) {
  say('', '### Reglas propuestas, una a una (no implantadas)', '', '| Regla | Fase | Perfil | Grupo | Cambian | Exacto | Misma o vecina | Graves |', '|---|---|---|---|---|---|---|---|')
  const diff = (a: number, b: number) => `${a} → ${b} (${b > a ? '+' : ''}${b - a})`
  for (const c of CANDIDATES)
    for (const p of profiles)
      for (const group of ['tuning', 'exam'] as const) {
        const rs = rowsOf(p, group)
        const alt = rs.map((r) => ({ ref: r.ref, ours: r.tries![c.id] as MoveClass }))
        const [x, y] = [tally(rs), tally(alt)]
        say(`| ${c.name} | ${c.phase} | ${PROFILES[p].name} | ${GROUP[group]} | ${rs.filter((r) => r.tries![c.id] !== r.ours).length} | ${diff(x.exact, y.exact)} | ${diff(x.near, y.near)} | ${diff(x.severe, y.severe)} |`)
      }
}

// ---------- Línea base ----------

const base: Baseline | null = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null
let failed = false
if (standard && !has('save-baseline')) {
  say('', '### Frente a la línea base', '')
  for (const p of profiles) {
    const b = base?.profiles[p]
    if (!b) {
      say(`- ${PROFILES[p].name}: sin línea base (guárdala con --save-baseline)`)
      continue
    }
    const now = data.get(p)!
    const rs = of(p)
    const was = measured(rs.map((r) => ({ ...r, accuracy: { ...r.accuracy, ours: b.accuracy[r.job.game] }, rows: r.rows.map((x, i) => ({ ...x, ours: CODE[b.classes[r.job.game][i]] })) })))
    const changed = now.rows.filter((r, i) => r.ours !== was.rows[i].ours).length
    const other = rs.filter((r) => r.evals !== b.evals[r.job.game]).length
    const changes = compare(was, now)
    const bad = changes.filter((c) => c.level === 'fail')
    failed ||= bad.length > 0
    say(`- **${PROFILES[p].name}: ${bad.length ? '✗ EMPEORA' : changes.some((c) => c.level === 'better') ? '✓ mejora' : '✓ igual'}** en el examen (${changed} jugadas cambian de clase entre los dos grupos)`)
    if (other) say(`  - Ojo: ${other} partidas usan evaluaciones del motor distintas de las de la línea base`)
    for (const c of changes) say(`  - ${{ fail: '✗ empeora', warn: '⚠ baja', better: '✓ mejora' }[c.level]} · ${c.text}`)
  }
  if (base && base.reviewVersion !== version) say(`- La línea base es de REVIEW_VERSION ${base.reviewVersion}`)
}
if (has('save-baseline')) {
  if (!standard) throw new Error('La línea base se guarda con todas las partidas y las opciones normales')
  const next: Baseline = {
    note: 'Línea base del banco de la revisión: clase de cada jugada (letras de `CODE` en scripts/lib/evalBank.ts), precisión y huella de las evaluaciones. La escribe «npm run eval:review -- --save-baseline» (y con --app); no se toca a mano.',
    date: new Date().toISOString().slice(0, 10),
    reviewVersion: version,
    profiles: { ...base?.profiles },
  }
  for (const p of profiles) {
    const rs = of(p)
    next.profiles[p] = {
      classes: Object.fromEntries(rs.map((r) => [r.job.game, r.rows.map((x) => LETTER[x.ours]).join('')])),
      accuracy: Object.fromEntries(rs.map((r) => [r.job.game, r.accuracy.ours])),
      evals: Object.fromEntries(rs.map((r) => [r.job.game, r.evals])),
    }
  }
  writeFileSync(BASELINE, `${JSON.stringify(next, null, 1)}\n`)
  say('', `Línea base guardada en ${BASELINE}`)
}
say('', `(${results.reduce((a, r) => a + r.computed, 0)} posiciones calculadas ahora, ${Math.round((Date.now() - t0) / 1000)} s)`)
console.log(lines.join('\n'))
if (arg('json')) writeFileSync(arg('json'), JSON.stringify(profiles.flatMap((p) => data.get(p)!.rows.map((r) => ({ profile: p, ...r, severe: severe(r.ref, r.ours) }))), null, 1))
if (failed) process.exitCode = 1
