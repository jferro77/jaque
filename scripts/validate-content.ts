// Valida todas las lecciones de src/content/lessons/: estructura y legalidad (chess.js), etiquetas de puzzles
// y, con Stockfish, que cada jugada del alumno en los pasos "guess" sea la mejor o casi (y avisa si hay otra
// jugada igual de buena, porque el visor solo acepta la de la solución), y que el objetivo de cada paso "play"
// (NEW-002) se pueda cumplir desde su posición (--play-depth, 24 por defecto).
// Después valida las partidas de «Adivina la jugada del maestro» (src/content/masters.json, NEW-010): legalidad,
// tramo y traducción, y con Stockfish que cada jugada de un momento clave sea la mejor o casi (--tolerance).
// Después valida el glosario (src/content/glossary.json, NEW-011) y los repertorios (src/content/repertoires/*.json): estructura, legalidad y coherencia
// (src/lib/repertoire.ts) y, con Stockfish, que cada jugada del alumno sea sana (cache en .cache/).
// También aplica las reglas pedagógicas de src/lib/lessonRules.ts (auditoría 14-12-2026): A-01 (la correcta
// de un quiz no puede ser >1,3× la siguiente opción) y A-04 (mínimo de práctica en N3–N5). Por defecto avisan.
// Uso: node scripts/validate-content.ts [--depth=14] [--tolerance=60] [--only=N1-TAC] [--level=3] [--strict]
//        [--strict-rules] [--no-engine] [--repertoires | --no-repertoires | --masters | --guides | --no-guides] [--rep-depth=12] [--rep-tolerance=80] [--fast]
//   --strict convierte todos los avisos en errores; --strict-rules, solo los de las reglas pedagógicas.
//   --only filtra lecciones por prefijo y omite los repertorios; --level=N equivale a --only=NN.
//   --no-engine omite Stockfish con las lecciones (solo estructura y reglas: segundos en vez de minutos).
//   --guides valida solo las guías de apertura (src/content/guides/), con --guide-depth=16; --no-guides las omite.
//   --guide=evans,viena (con --guides) mira solo esas: para ir rápido mientras se escriben. --procs=3: motores a la vez (8 si no se dice).
//   --repertoires valida solo los repertorios; --fast no usa el motor con los repertorios.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fork } from 'node:child_process'
import { createRequire } from 'node:module'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { Chess, validateFen } from 'chess.js'
import { glossaryErrors, type GlossaryTerm } from '../src/lib/glossary.ts'
import glossaryEn from '../src/i18n/en/glossary.ts'
import mastersEn from '../src/i18n/en/masters.ts'
import { keyIdeas, masterErrors, masterPlies, type MasterGame } from '../src/lib/masters.ts'
import { assessGuessMove, assessPlayStart, engineScore, guessUserPositions, MATE_SCORE, unknownThemes, validateLesson } from '../src/lib/lesson.ts'
import { parseInfo } from '../src/lib/uci.ts'
import { practiceWarnings, quizLengthStats, quizLengthWarnings } from '../src/lib/lessonRules.ts'
import { badMoveMarks, translationErrors } from '../src/lib/lessonI18n.ts'
import type { Lesson } from '../src/content/schema.ts'
import { assessGuideMove, assessTrap, checkGuide, guideTexts, trapBite, uncovered, type Guide, type GuideStats } from '../src/lib/guide.ts'
import { GUIDES } from '../src/content/guideIndex.ts'
import type { GuideFacts } from '../src/lib/guideFacts.ts'
import { guideFacts, guidePositions } from '../src/lib/guideFactsBuild.ts'
import { assessRepMove, checkRepertoire, unknownLessons, type RepOption, type UserMove } from '../src/lib/repertoire.ts'

const opt = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1]
const DEPTH = Number(opt('depth') ?? 14)
/** Pérdida máxima (centipeones) aceptada respecto a la mejor jugada. */
const TOLERANCE = Number(opt('tolerance') ?? 60)
const flag = (k: string) => process.argv.includes(`--${k}`)
const LEVEL = opt('level')
if (LEVEL && !/^[1-5]$/.test(LEVEL)) throw new Error('--level debe ser un número del 1 al 5')
const ONLY = opt('only') ?? (LEVEL ? `N${LEVEL}-` : undefined)
const STRICT = flag('strict')
const STRICT_RULES = STRICT || flag('strict-rules')
const ENGINE = !flag('no-engine')
const REP_ONLY = flag('repertoires')
/** --masters valida solo «Adivina la jugada del maestro». */
const MA_ONLY = flag('masters')
/** --guides valida solo las guías de apertura. */
const GU_ONLY = flag('guides')
const DO_REPS = REP_ONLY || (!ONLY && !MA_ONLY && !GU_ONLY && !flag('no-repertoires'))
const DO_GUIDES = GU_ONLY || (!ONLY && !MA_ONLY && !REP_ONLY && !flag('no-guides'))
const GUIDE_DEPTH = Number(opt('guide-depth') ?? 16)
const REP_DEPTH = Number(opt('rep-depth') ?? 12)
/** Profundidad para comprobar que el objetivo de un paso `play` es alcanzable (los mates largos piden más). */
const PLAY_DEPTH = Number(opt('play-depth') ?? 24)
const REP_TOLERANCE = Number(opt('rep-tolerance') ?? 80)
/** Momentos clave de «Adivina la jugada del maestro»: jugadas humanas, algo más de margen que un paso `guess`. */
const MASTER_TOLERANCE = Number(opt('master-tolerance') ?? 80)
const ROOT = join(import.meta.dirname, '..')
const DIR = join(ROOT, 'src', 'content', 'lessons')
const THEMES = Object.keys(
  (JSON.parse(readFileSync(join(ROOT, 'public', 'data', 'puzzles', 'index.json'), 'utf8')) as { themes: object }).themes,
)

type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))

/** Las dos mejores jugadas (MultiPV 2) con su puntuación desde el bando que mueve. */
function analyse(fen: string, moves: string[] = [], depth = DEPTH): Promise<{ uci: string; score: number }[]> {
  return new Promise((resolve) => {
    const lines: { uci: string; score: number }[] = []
    listener = (line) => {
      const i = parseInfo(line)
      if (i && i.pv.length) lines[i.multipv - 1] = { uci: i.pv[0], score: engineScore(i) }
      if (line.startsWith('bestmove')) resolve(lines.filter(Boolean))
    }
    engine.processCommand(`position fen ${fen}${moves.length ? ' moves ' + moves.join(' ') : ''}`)
    engine.processCommand(`go depth ${depth}`)
  })
}

const analyseAt = (fen: string, depth: number) => analyse(fen, [], depth)

/** Puntuación (desde el bando que mueve) de jugar `san` en `fen`. */
async function scoreMove(fen: string, san: string, depth = DEPTH) {
  const chess = new Chess(fen)
  const m = chess.move(san)
  const uci = m.from + m.to + (m.promotion ?? '')
  if (chess.isCheckmate()) return { uci, san: m.san, played: MATE_SCORE - 1 }
  if (chess.isDraw()) return { uci, san: m.san, played: 0 }
  const reply = await analyse(fen, [uci], depth)
  let played = -(reply[0]?.score ?? 0)
  // "mate en N" tras la jugada equivale a mate en N+1 antes de ella (el de recibir mate no cambia).
  if (played > MATE_SCORE / 2) played -= 1
  return { uci, san: m.san, played }
}

async function checkGuess(fen: string, solution: string[], alsoAccept: string[] = []) {
  const errors: string[] = []
  const warnings: string[] = []
  for (const [k, p] of guessUserPositions(fen, solution).entries()) {
    const lines = await analyse(p.fen)
    const alts: Awaited<ReturnType<typeof scoreMove>>[] = []
    for (const san of k === 0 ? alsoAccept : []) alts.push(await scoreMove(p.fen, san))
    const main = await scoreMove(p.fen, p.san)
    for (const m of [main, ...alts]) {
      const r = assessGuessMove({ ...m, lines }, TOLERANCE, 30, [main, ...alts].map((a) => a.uci))
      if (r.error) errors.push(`${r.error} (${p.fen})`)
      if (r.warning && m === main) warnings.push(`${r.warning} (${p.fen})`)
    }
  }
  return { errors, warnings }
}

engine.processCommand('uci')
engine.processCommand('setoption name MultiPV value 2')
let failed = 0
let warned = 0
/** Avisos de las reglas pedagógicas por nivel y regla, para el resumen final. */
const ruleCount = new Map<number, { a01: number; a04: number }>()
const loaded: Lesson[] = []
const files = REP_ONLY || MA_ONLY || GU_ONLY ? [] : readdirSync(DIR).filter((f) => f.endsWith('.json') && (!ONLY || f.startsWith(ONLY)))
for (const f of files) {
  // Cada lección, con el motor limpio: su resultado no depende de las que se hayan validado antes.
  engine.processCommand('ucinewgame')
  const lesson = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Lesson
  const errs = validateLesson(lesson)
  const warns: string[] = []
  loaded.push(lesson)
  if (`${lesson.id}.json` !== f) errs.push(`el fichero debe llamarse ${lesson.id}.json`)
  for (const t of unknownThemes(lesson, THEMES)) errs.push(`etiqueta de puzzle desconocida: ${t}`)
  if (!lesson.steps?.some((s) => s.type === 'guess' || s.type === 'quiz' || s.type === 'play')) errs.push('la lección no tiene ejercicios')
  const structureOk = !errs.length
  if (structureOk) {
    const a01 = quizLengthWarnings(lesson).map((w) => `A-01 ${w}`)
    const a04 = practiceWarnings(lesson).map((w) => `A-04 ${w}`)
    const c = ruleCount.get(lesson.level) ?? { a01: 0, a04: 0 }
    ruleCount.set(lesson.level, { a01: c.a01 + a01.length, a04: c.a04 + a04.length })
    ;(STRICT_RULES ? errs : warns).push(...a01, ...a04)
  }
  if (structureOk && ENGINE) {
    for (const [i, s] of lesson.steps.entries())
      if (s.type === 'guess') {
        const r = await checkGuess(s.fen, s.solution, s.alsoAccept)
        errs.push(...r.errors.map((e) => `paso ${i + 1}: ${e}`))
        if (!s.exact) warns.push(...r.warnings.map((e) => `paso ${i + 1}: ${e}`))
      } else if (s.type === 'play') {
        // NEW-002: el objetivo debe poderse cumplir desde la posición inicial contra el mejor juego.
        const best = (await analyseAt(s.fen, PLAY_DEPTH))[0]
        const e = best ? assessPlayStart({ goal: s.goal, maxMoves: s.maxMoves, score: best.score }) : 'sin evaluación del motor'
        if (e) errs.push(`paso ${i + 1}: ${e} (${s.fen})`)
      }
  }
  if (STRICT) errs.push(...warns.splice(0))
  if (errs.length) {
    failed++
    console.error(`✗ ${f}\n  ${[...errs, ...warns.map((w) => `⚠ ${w}`)].join('\n  ')}`)
  } else if (warns.length) {
    warned++
    console.warn(`⚠ ${f}\n  ${warns.join('\n  ')}`)
  } else console.log(`✓ ${f}`)
}
if (files.length) {
  console.log(`${files.length - failed}/${files.length} lecciones válidas${warned ? ` (${warned} con avisos)` : ''}`)
  if (!ENGINE) console.log('(sin Stockfish: --no-engine)')
  for (const [lvl, c] of [...ruleCount].sort((a, b) => a[0] - b[0])) {
    const st = quizLengthStats(loaded.filter((l) => l.level === lvl))
    const pct = st.quizzes ? Math.round((100 * st.longest) / st.quizzes) : 0
    console.log(
      `N${lvl}: A-01 ${c.a01} quiz delatados por la longitud · A-04 ${c.a04} lecciones con poca práctica · ` +
        `correcta = la más larga en ${st.longest}/${st.quizzes} quiz (${pct} %)`,
    )
  }
}
const trFailed = REP_ONLY || MA_ONLY || GU_ONLY ? 0 : validateTranslations()
const glFailed = REP_ONLY || MA_ONLY || GU_ONLY ? 0 : validateGlossary()
const maFailed = REP_ONLY || GU_ONLY || ONLY ? 0 : await validateMasters()
const repFailed = DO_REPS ? await validateRepertoires() : 0
const guFailed = DO_GUIDES ? await validateGuides() : 0
engine.terminate()
process.exit(failed || trFailed || glFailed || maFailed || repFailed || guFailed ? 1 : 0)

/**
 * Traducciones (src/content/lessons-<idioma>/<id>.json, Fase 6d): cada una debe tener su lección española y
 * coincidir con ella en todo salvo el texto (FEN, jugadas, respuestas, número de opciones…). Como las jugadas
 * son las mismas, la comprobación con Stockfish de la original vale para la traducción. Devuelve los fallos.
 */
function validateTranslations() {
  const CONTENT = join(ROOT, 'src', 'content')
  let bad = 0
  let total = 0
  for (const d of readdirSync(CONTENT).filter((x) => x.startsWith('lessons-'))) {
    for (const f of readdirSync(join(CONTENT, d)).filter((x) => x.endsWith('.json') && (!ONLY || x.startsWith(ONLY)))) {
      total++
      const tr = JSON.parse(readFileSync(join(CONTENT, d, f), 'utf8')) as Lesson
      const errs = existsSync(join(DIR, f))
        ? translationErrors(JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Lesson, tr)
        : ['no existe la lección original en src/content/lessons/']
      if (errs.length) {
        bad++
        console.error(`✗ ${d}/${f}\n  ${errs.join('\n  ')}`)
      } else console.log(`✓ ${d}/${f}`)
    }
  }
  if (total) console.log(`${total - bad}/${total} traducciones coinciden con su lección`)
  return bad
}

/**
 * Glosario (NEW-011, src/content/glossary.json): ids y formas únicos, lecciones que existen, traducción inglesa
 * completa (src/i18n/en/glossary.ts) y mini-tableros con FEN legal (chess.js). Devuelve el número de errores.
 */
function validateGlossary() {
  const terms = (JSON.parse(readFileSync(join(ROOT, 'src', 'content', 'glossary.json'), 'utf8')) as { terms: GlossaryTerm[] }).terms
  const ids = new Set(readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)))
  const errs = glossaryErrors(terms, ids, glossaryEn)
  for (const t of terms)
    if (t.fen) {
      const v = validateFen(t.fen)
      if (!v.ok) errs.push(`${t.id}: FEN no válido (${v.error})`)
      else {
        try {
          new Chess(t.fen)
        } catch (e) {
          errs.push(`${t.id}: FEN no válido (${(e as Error).message})`)
        }
      }
    }
  if (errs.length) console.error(`✗ glossary.json\n  ${errs.join('\n  ')}`)
  else console.log(`✓ glossary.json: ${terms.length} términos (${terms.filter((t) => t.fen).length} con tablero)`)
  return errs.length
}

/**
 * «Adivina la jugada del maestro» (NEW-010): estructura con `masterErrors` y, con el motor, que la jugada del
 * maestro en cada momento clave (los que llevan comentario) no pierda más de --master-tolerance (80) frente a la mejor.
 */
async function validateMasters() {
  const games = (JSON.parse(readFileSync(join(ROOT, 'src', 'content', 'masters.json'), 'utf8')) as { games: MasterGame[] }).games
  const errs = masterErrors(games, mastersEn)
  if (ENGINE && !errs.length)
    for (const g of games) {
      const plies = masterPlies(g)
      for (const i of keyIdeas(g, plies).keys()) {
        const p = plies[i]
        // Profundidad 18 como mínimo: a 14 el motor no es determinista y estas posiciones son tácticas.
        const best = (await analyse(p.fen, [], Math.max(DEPTH, 18)))[0]
        const m = await scoreMove(p.fen, p.san, Math.max(DEPTH, 18))
        const loss = (best?.score ?? 0) - m.played
        if (loss > MASTER_TOLERANCE) errs.push(`${g.id}: ${p.label} pierde ${loss} cp frente a ${best?.uci} (${p.fen})`)
      }
    }
  if (errs.length) console.error(`✗ masters.json\n  ${errs.join('\n  ')}`)
  else console.log(`✓ masters.json: ${games.length} partidas (${games.reduce((a, g) => a + g.keys.length, 0)} momentos clave)`)
  return errs.length
}

/** Repertorios: comprobaciones puras y, salvo --fast, cada jugada del alumno con el motor. Devuelve los fallos. */
async function validateRepertoires() {
  const REP_DIR = join(ROOT, 'src', 'content', 'repertoires')
  const options = readdirSync(REP_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const o = JSON.parse(readFileSync(join(REP_DIR, f), 'utf8')) as RepOption
      if (`${o.id}.json` !== f) console.error(`✗ ${f}: el fichero debe llamarse ${o.id}.json`)
      return o
    })
  const lessonIds = readdirSync(DIR).map((f) => f.replace(/\.json$/, ''))
  const errs = new Map<string, string[]>()
  const add = (id: string, e: string) => errs.set(id, [...(errs.get(id) ?? []), e])
  const ids = new Set<string>()
  const moves: { option: string; m: UserMove }[] = []
  for (const o of options) {
    if (ids.has(o.id)) add(o.id, 'id repetido')
    ids.add(o.id)
    const r = checkRepertoire(o)
    r.errors.forEach((e) => add(o.id, e))
    for (const m of r.userMoves.values()) moves.push({ option: o.id, m })
  }
  for (const e of unknownLessons(options, lessonIds)) add(e.split(':')[0], e)
  for (const l of [1, 2, 3, 4, 5])
    for (const s of ['white', 'vsE4', 'vsD4'])
      if (!options.some((o) => o.level === l && o.slot === s)) add(`nivel ${l}`, `sin opciones para ${s}`)

  if (!flag('fast')) {
    const cacheFile = join(ROOT, '.cache', 'repertoire-eval.json')
    const cache: Record<string, { best: number; played: number }> = existsSync(cacheFile)
      ? JSON.parse(readFileSync(cacheFile, 'utf8'))
      : {}
    const unique = new Map<string, { option: string; m: UserMove }[]>()
    for (const x of moves) {
      const k = `${REP_DEPTH}|${x.m.fen.split(' ').slice(0, 4).join(' ')}|${x.m.uci}`
      unique.set(k, [...(unique.get(k) ?? []), x])
    }
    let n = 0
    for (const [k, xs] of unique) {
      if (++n % 50 === 0) {
        console.log(`  motor: ${n}/${unique.size} jugadas de repertorio`)
        mkdirSync(join(ROOT, '.cache'), { recursive: true })
        writeFileSync(cacheFile, JSON.stringify(cache))
      }
      const { fen, san, uci } = xs[0].m
      if (!cache[k]) {
        const lines = await analyseAt(fen, REP_DEPTH)
        const inPv = lines.find((l) => l.uci === uci)
        cache[k] = { best: lines[0]?.score ?? 0, played: inPv ? inPv.score : (await scoreMove(fen, san, REP_DEPTH)).played }
      }
      const e = assessRepMove({ san, ...cache[k] }, REP_TOLERANCE)
      if (e) for (const x of xs) add(x.option, `${x.m.where}: ${e} (${fen})`)
    }
    mkdirSync(join(ROOT, '.cache'), { recursive: true })
    writeFileSync(cacheFile, JSON.stringify(cache))
  }
  for (const [id, es] of errs) console.error(`✗ repertorio ${id}\n  ${es.join('\n  ')}`)
  const bad = options.filter((o) => errs.has(o.id)).length
  const lines = options.reduce((a, o) => a + o.lines.length, 0)
  console.log(`${options.length - bad}/${options.length} repertorios válidos (${lines} líneas, ${moves.length} jugadas del alumno)`)
  return errs.size
}

/**
 * Guías de apertura (src/content/guides/<id>.json): estructura (`checkGuide`), índice, frecuencias, traducción inglesa
 * completa y, con el motor, que cada jugada enseñada sea sana (o diga lo que cuesta), que los errores del rival y los
 * del alumno lo sean de verdad y que los castigos ganen algo. Devuelve los fallos.
 */
async function validateGuides() {
  const read = (...p: string[]) => JSON.parse(readFileSync(join(ROOT, 'src', 'content', ...p), 'utf8'))
  const ids = readdirSync(join(ROOT, 'src', 'content', 'guides')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
  const some = opt('guide')?.split(',')
  const cacheFile = join(ROOT, '.cache', 'guide-eval.json')
  const cache: Record<string, { uci: string; score: number }[] | number> = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, 'utf8')) : {}
  const pos = (fen: string) => fen.split(' ').slice(0, 4).join(' ')
  const bestKey = (fen: string) => `${GUIDE_DEPTH}|${pos(fen)}`
  const playKey = (fen: string, san: string) => `${bestKey(fen)}|${san}`
  // Cada posición empieza de cero: el resultado no depende de las anteriores ni del reparto.
  const evaluate = async (fen: string, san?: string) => {
    engine.processCommand('ucinewgame')
    return san ? (await scoreMove(fen, san, GUIDE_DEPTH)).played : analyseAt(fen, GUIDE_DEPTH)
  }
  const best = (fen: string) => cache[bestKey(fen)] as { uci: string; score: number }[]
  const play = (fen: string, san: string) => cache[playKey(fen, san)] as number
  // Proceso ayudante: evalúa su parte de la lista y la deja en un fichero.
  const job = opt('guide-job')
  if (job) {
    const list = JSON.parse(readFileSync(job, 'utf8')) as [string, string | null][]
    const out: typeof cache = {}
    for (const [fen, san] of list) out[san ? playKey(fen, san) : bestKey(fen)] = await evaluate(fen, san ?? undefined)
    writeFileSync(job, JSON.stringify(out))
    return 0
  }
  /** Evalúa lo que falte repartiéndolo en varios procesos (cada uno con su motor). */
  const fill = async (wanted: [string, string | null][]) => {
    const todo = [...new Map(wanted.map((w) => [w[1] ? playKey(w[0], w[1]) : bestKey(w[0]), w])).entries()].filter(([k]) => !(k in cache)).map(([, w]) => w)
    const n = Math.min(Number(opt('procs') ?? 8), Math.max(1, availableParallelism() >> 1), todo.length)
    const tmp = mkdtempSync(join(tmpdir(), 'jaque-guias-'))
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        const file = join(tmp, `${i}.json`)
        writeFileSync(file, JSON.stringify(todo.filter((_, k) => k % n === i)))
        const code = await new Promise((ok) => fork(import.meta.filename, ['--guides', `--guide-job=${file}`, `--guide-depth=${GUIDE_DEPTH}`]).once('exit', ok))
        if (code !== 0) throw new Error('un proceso del motor ha fallado')
        Object.assign(cache, JSON.parse(readFileSync(file, 'utf8')))
      }),
    )
    rmSync(tmp, { recursive: true })
    mkdirSync(join(ROOT, '.cache'), { recursive: true })
    writeFileSync(cacheFile, JSON.stringify(cache))
  }
  const facts = read('guideFacts.json') as Record<string, GuideFacts>
  let bad = 0
  for (const x of GUIDES) if (!ids.includes(x.id)) {
    bad++
    console.error(`✗ guía ${x.id}: está en el índice y no hay fichero`)
  }
  for (const id of ids) {
    if (some && !some.includes(id)) continue
    const g = read('guides', `${id}.json`) as Guide
    const { errors, moves, faults, traps } = checkGuide(g)
    const warnings: string[] = []
    const entry = GUIDES.find((x) => x.id === id)
    if (g.id !== id) errors.push(`el fichero debe llamarse ${g.id}.json`)
    if (!entry) errors.push('falta en src/content/guideIndex.ts')
    else for (const k of ['name', 'eco', 'color', 'start', 'against', 'met'] as const) if (entry[k] !== g[k]) errors.push(`${k} no coincide con src/content/guideIndex.ts`)
    if (entry && JSON.stringify(entry.starts) !== JSON.stringify(g.starts)) errors.push('starts no coincide con src/content/guideIndex.ts')
    if (existsSync(join(ROOT, 'src', 'content', 'guide-stats', `${id}.json`))) {
      const stats = read('guide-stats', `${id}.json`) as GuideStats
      for (const l of g.lines)
        if (l.from && !stats.pos[l.san.split(' ').slice(0, l.from).join(' ')]) errors.push(`${l.id}: sin frecuencias (node scripts/guide-stats.ts write ${id})`)
      if (JSON.stringify(guideFacts(g, stats, facts[id]?.worst)) !== JSON.stringify(facts[id])) warnings.push('la ficha sincera está anticuada: node scripts/guide-facts.ts')
      for (const t of g.traps ?? []) if (!stats.pos[trapBite(t).san]) errors.push(`${t.id}: sin frecuencias (node scripts/guide-stats.ts traps ${id})`)
      for (const u of uncovered(g, stats)) errors.push(`respuesta frecuente sin contestar: ${u}`)
    } else errors.push(`faltan las frecuencias: node scripts/guide-stats.ts write ${id}`)
    const dict: Record<string, string> = existsSync(join(ROOT, 'src', 'content', 'guides-en', `${id}.json`)) ? read('guides-en', `${id}.json`) : {}
    const texts = guideTexts(g)
    const marks = (s: string) => [...s.matchAll(/\{[^}]+\}/g)].map((m) => m[0]).sort().join(' ')
    for (const s of texts) {
      if (!dict[s]) errors.push(`sin inglés: «${s}»`)
      else if (marks(s) !== marks(dict[s])) warnings.push(`el inglés no nombra las mismas jugadas: «${s}»`)
      if (dict[s]) for (const m of badMoveMarks(dict[s])) errors.push(`inglés: ${m} no es una jugada («${dict[s]}»)`)
    }
    for (const s of Object.keys(dict)) if (!texts.includes(s)) errors.push(`traducción sin usar: «${s}»`)
    if (!errors.length && !flag('fast') && ENGINE) {
      await fill([
        ...moves.flatMap((m): [string, string | null][] => [[m.fen, null], ...[m.san, ...m.also].map((s): [string, string] => [m.fen, s])]),
        ...traps.flatMap((t): [string, string | null][] => [t.bait, t.fall, t.punish, t.last, t.dodge, ...(t.best ? [t.best] : []), ...t.rest].flatMap((m): [string, string | null][] => [[m.fen, null], [m.fen, m.san]])),
        ...faults.flatMap((f): [string, string | null][] => [[f.fen, f.good ?? null], [f.fen, f.san]]),
      ])
      for (const m of moves) {
        const r = assessGuideMove(m, best(m.fen), play(m.fen, m.san), m.also.map((san) => ({ san, played: play(m.fen, san) })))
        errors.push(...r.errors.map((e) => `${m.where}: ${e} (${m.fen})`))
        warnings.push(...r.warnings.map((e) => `${m.where}: ${e} (${m.fen})`))
      }
      for (const f of faults) {
        const loss = (f.good ? play(f.fen, f.good) : (best(f.fen)[0]?.score ?? 0)) - play(f.fen, f.san)
        if (loss < 50) errors.push(`${f.where}: ${f.san} no es un error (solo pierde ${loss}) (${f.fen})`)
      }
      for (const t of traps) errors.push(...assessTrap(t, (fen) => best(fen)[0]?.score ?? 0, play).map((e) => `${t.where}: ${e}`))
      // La ficha sincera se miró más a fondo, pero tiene que decir más o menos lo mismo que aquí.
      const low = Math.min(...guidePositions(g).map((p) => play(p.fen, p.san)))
      const said = facts[id]?.worst
      if (said === undefined || Math.abs(low - said) > 70) errors.push(`ficha: el motor da ${low} en el peor caso, no ${said} (node scripts/guide-facts.ts)`)
    }
    warned += warnings.length
    if (warnings.length) console.warn(`! guía ${id}\n  ${warnings.join('\n  ')}`)
    if (errors.length) {
      bad++
      console.error(`✗ guía ${id}\n  ${errors.join('\n  ')}`)
    } else console.log(`✓ guía ${id}: ${g.lines.length} líneas, ${moves.length} jugadas del alumno, ${faults.length} errores comprobados${traps.length ? `, ${traps.length} trampas` : ''}`)
  }
  if (flag('strict') && warned) bad++
  return bad
}
