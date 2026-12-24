/**
 * Prueba de extremo a extremo de la Fase 4 sin navegador: descarga las últimas partidas públicas de un
 * usuario de Lichess, las analiza con Stockfish (el mismo código que la app) y muestra el informe,
 * las debilidades, el curso adaptado y el plan diario.
 * Uso: node scripts/analyze-user.ts <usuario> [partidas=8] [profundidad=10]
 */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { analyzeGame } from '../src/lib/analyzeGame.ts'
import type { ImportedGame } from '../src/lib/types.ts'
import { buildReport, mistakePuzzles, SKILL_NAMES, type SkillId } from '../src/lib/insights.ts'
import { courseOrder, dailyPlan, DEFAULT_PLAN_SETTINGS, type CurriculumItem } from '../src/lib/plan.ts'
import { levelForRating } from '../src/lib/levels.ts'
import { bookPositions, CLASS_INFO, CLASS_ORDER, explain, type EngineLine, type PositionEval } from '../src/lib/review.ts'
import { parseInfo } from '../src/lib/uci.ts'

const [user, nArg, dArg] = process.argv.slice(2)
if (!user) {
  console.error('Uso: node scripts/analyze-user.ts <usuario> [partidas] [profundidad]')
  process.exit(1)
}
const N = Number(nArg ?? 8)
const DEPTH = Number(dArg ?? 10)

// El módulo de Stockfish sustituye `fetch` global al cargarse: guardamos el original.
const httpFetch = globalThis.fetch
type Engine = { processCommand(c: string): void; terminate(): void }
const require = createRequire(import.meta.url)
let listener: (line: string) => void = () => {}
const engine: Engine = require('stockfish')('lite-single', (line: string) => listener(line))

function analyse(fen: string): Promise<PositionEval> {
  return new Promise((resolve) => {
    const lines: EngineLine[] = []
    let depth = 0
    listener = (l) => {
      const info = parseInfo(l)
      if (info) {
        lines[info.multipv - 1] = { cp: info.cp, mate: info.mate, pv: info.pv }
        depth = info.depth
      } else if (l.startsWith('bestmove')) resolve({ lines: lines.filter(Boolean), depth })
    }
    engine.processCommand('setoption name MultiPV value 2')
    engine.processCommand(`position fen ${fen}`)
    engine.processCommand(`go depth ${DEPTH}`)
  })
}

const openings: [string, string, string, string, string][] = JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings
const bookEpds = bookPositions(openings.map((o) => o[3].split(' ')))
const curriculum: CurriculumItem[] = JSON.parse(readFileSync('src/content/curriculum.json', 'utf8'))

/** Descarga mínima (como lichessGames en src/lib/external.ts, sin depender de Dexie). */
async function lichessGames(username: string, max: number): Promise<ImportedGame[]> {
  const q = new URLSearchParams({ max: String(max), moves: 'true', opening: 'true', clocks: 'true', perfType: 'blitz,rapid,classical' })
  const res = await httpFetch(`https://lichess.org/api/games/user/${encodeURIComponent(username)}?${q}`, { headers: { Accept: 'application/x-ndjson' } })
  if (!res.ok) throw new Error(`Lichess ${res.status}`)
  return (await res.text())
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l))
    .filter((g) => (!g.variant || g.variant === 'standard') && g.moves)
    .map((g): ImportedGame => {
      const white = g.players.white.user?.name ?? '?'
      return {
        id: `lichess:${g.id}`,
        source: 'lichess',
        playedAt: g.createdAt,
        speed: g.speed ?? '',
        white,
        black: g.players.black.user?.name ?? '?',
        whiteRating: g.players.white.rating,
        blackRating: g.players.black.rating,
        userColor: white.toLowerCase() === username.toLowerCase() ? 'white' : 'black',
        result: g.winner === 'white' ? '1-0' : g.winner === 'black' ? '0-1' : '1/2-1/2',
        eco: g.opening?.eco,
        opening: g.opening?.name,
        moves: g.moves.split(' ').filter(Boolean),
        clocks: g.clocks?.slice(0, g.moves.split(' ').length).map((c: number) => c / 100),
        initialTime: g.clock?.initial,
        termination: g.status === 'outoftime' ? 'timeout' : g.status,
      }
    })
}

const games = (await lichessGames(user, N)).slice(0, N)
console.log(`${games.length} partidas de ${user} (profundidad ${DEPTH})\n`)
const reviewed = []
let mistakes = 0
for (const g of games) {
  const t0 = Date.now()
  const review = await analyzeGame(g, analyse, { bookEpds, depth: DEPTH })
  reviewed.push({ game: g, review })
  mistakes += mistakePuzzles(g, review).length
  const s = g.userColor === 'white' ? review.white : review.black
  const counts = CLASS_ORDER.filter((c) => s.counts[c]).map((c) => `${CLASS_INFO[c].name} ${s.counts[c]}`).join(', ')
  console.log(
    `${g.speed.padEnd(9)} ${g.userColor === 'white' ? 'B' : 'N'} ${g.result.padEnd(7)} precisión ${s.accuracy.toFixed(1)} rend. ${s.performance ?? '—'}  ${((Date.now() - t0) / 1000).toFixed(0)} s  [${counts}]`,
  )
  const bad = review.moves.find((m) => m.color === (g.userColor === 'white' ? 'w' : 'b') && (m.cls === 'blunder' || m.cls === 'miss'))
  if (bad) console.log(`   ${Math.floor(bad.ply / 2) + 1}${bad.color === 'w' ? '.' : '…'}${bad.san}: ${explain(bad, undefined, true, review.moves[bad.ply - 1])}`)
}
engine.terminate()

const rep = buildReport(reviewed)
console.log(`\nPrecisión media ${rep.accuracy.toFixed(1)} · puntos ${(rep.score * 100).toFixed(0)} % · puzzles propios creados: ${mistakes}`)
console.log('Habilidades:', Object.entries(rep.skills).map(([k, v]) => `${SKILL_NAMES[k as SkillId]} ${v ?? '—'}`).join(' · '))
console.log('Fases:', rep.phases.map((p) => `${p.phase} ${p.accuracy.toFixed(0)} % (${p.errorRate.toFixed(2)} err/10)`).join(' · '))
console.log('Temas:', rep.themes.map((t) => `${t.label} −${t.allowed}/+${t.missed}`).join(' · '))
console.log('\nDebilidades:')
for (const w of rep.weaknesses) console.log(` - ${w.label} (${w.severity.toFixed(2)}, ${w.pillar}): ${w.detail}`)
const ratings = games.map((g) => (g.userColor === 'white' ? g.whiteRating : g.blackRating)).filter((x): x is number => !!x)
const level = levelForRating(Math.max(0, ratings.reduce((a, b) => a + b, 0) / Math.max(1, ratings.length) - 300))
const input = {
  level: level.id,
  settings: DEFAULT_PLAN_SETTINGS,
  weaknesses: rep.weaknesses,
  due: { puzzle: 0, opening: 0, mistake: mistakes },
  done: new Set<string>(),
  available: new Set(['N1-TAC-02']),
  curriculum,
  hasRepertoire: false,
  reviewedGames: reviewed.length,
}
console.log(`\nNivel: ${level.name}. Curso adaptado:`)
for (const c of courseOrder(input, 6)) console.log(` - ${c.item.id} ${c.item.title} — ${c.reason}`)
const plan = dailyPlan(input)
console.log(`\nPlan de hoy (${plan.minutes} min):`)
for (const t of plan.tasks) console.log(` - [${t.minutes} min] ${t.title} — ${t.reason}`)
