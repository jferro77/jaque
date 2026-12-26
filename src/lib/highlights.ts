import type { GameReview, MoveReview, PlayerSummary } from './review.ts'
import type { ImportedGame } from './types.ts'
import { t } from '../i18n/index.ts'
import { gameFeats } from './gameFeats.ts'
import { isRegular } from './gameKind.ts'

/** Partidas destacadas de un periodo: mejor precisión, más brillantes, mejor rendimiento, mejor victoria. */

export type Period = 'week' | 'month' | 'year' | 'all'

export const PERIOD_NAMES: Record<Period, string> = {
  week: t('Semana'),
  month: t('Mes'),
  year: t('Año'),
  all: t('Siempre'),
}

const DAY = 86_400_000
const PERIOD_DAYS: Record<Period, number> = { week: 7, month: 30, year: 365, all: Infinity }

export interface GameItem {
  game: ImportedGame
  review?: GameReview
}

export type Outcome = 'win' | 'draw' | 'loss' | 'unknown'

export function outcomeOf(g: ImportedGame): Outcome {
  if (g.result === '*') return 'unknown'
  if (g.result === '1/2-1/2') return 'draw'
  return (g.result === '1-0') === (g.userColor === 'white') ? 'win' : 'loss'
}

/** Resumen del jugador (sus jugadas) en una partida analizada. */
export const mySide = (g: ImportedGame, r: Pick<GameReview, 'white' | 'black'>): PlayerSummary => (g.userColor === 'white' ? r.white : r.black)

export const opponentOf = (g: ImportedGame) =>
  g.userColor === 'white' ? { name: g.black, rating: g.blackRating } : { name: g.white, rating: g.whiteRating }

export const myRating = (g: ImportedGame) => (g.userColor === 'white' ? g.whiteRating : g.blackRating)

export interface Highlight {
  item: GameItem
  value: number
  /** Por qué se eligió («42 jugadas, remontaste una posición peor contra un 1900»). */
  why?: string
}

/**
 * Mínimo de jugadas tuyas fuera de teoría para optar a «Mejor precisión», «Tu mejor partida» y similares (M-17):
 * una partida de 3 jugadas de libro con abandono del rival sale con ~100 % y no dice nada de cómo juegas.
 */
export const MIN_OWN_MOVES = 20

const ownMoves = (g: ImportedGame, r: GameReview): MoveReview[] => r.moves?.filter((m) => m.color === (g.userColor === 'white' ? 'w' : 'b')) ?? []
/** Tus jugadas fuera de teoría. */
export const ownPlayed = (g: ImportedGame, r: GameReview) => ownMoves(g, r).filter((m) => m.cls !== 'book').length
/** ¿Cuenta la partida para los destacados por calidad? */
export const isSubstantial = (i: GameItem) => !!i.review && ownPlayed(i.game, i.review) >= MIN_OWN_MOVES

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const CRITICAL = new Set(['mistake', 'blunder', 'miss'])

export interface GameMerit {
  /** 0..100 */
  score: number
  why: string
  parts: { length: number; complexity: number; opponent: number; critical: number; result: number }
}

/**
 * «Tu mejor partida» (petición del usuario): puntuación combinada de cómo se jugó, no solo de la precisión.
 * Premia partidas largas, posiciones complicadas (volatilidad de la evaluación), rival fuerte, pocos errores en
 * los momentos críticos (cuando la partida aún no estaba decidida) y el resultado, con extra por remontar.
 * Sin el mínimo de jugadas propias fuera de teoría, null.
 */
export function gameMerit(g: ImportedGame, r: GameReview): GameMerit | null {
  const mine = ownMoves(g, r)
  const played = mine.filter((m) => m.cls !== 'book').length
  if (played < MIN_OWN_MOVES) return null
  const white = g.userColor === 'white'
  const wp = (m: MoveReview) => (white ? m.wpWhite : 1 - m.wpWhite)
  // Volatilidad: cuánto se mueve la evaluación por media jugada fuera de teoría.
  const live = r.moves.filter((m) => m.cls !== 'book')
  let swing = 0
  for (let i = 1; i < live.length; i++) swing += Math.abs(live[i].wpWhite - live[i - 1].wpWhite)
  const volatility = live.length > 1 ? swing / (live.length - 1) : 0
  // Errores tuyos con la partida aún abierta (ni ganada ni perdida antes de mover).
  const critical = mine.filter((m) => CRITICAL.has(m.cls) && m.wpBefore >= 0.2 && m.wpBefore <= 0.85).length
  const out = outcomeOf(g)
  const worst = Math.min(...r.moves.map(wp))
  const comeback = worst <= 0.3 && (out === 'win' || out === 'draw')
  const opp = opponentOf(g).rating
  const me = myRating(g)
  const acc = mySide(g, r).accuracy

  const parts = {
    length: clamp01((played - MIN_OWN_MOVES) / 30),
    complexity: clamp01(volatility / 0.06),
    // Rival: de 300 por debajo de ti (0) a 300 por encima (1); sin tu rating, neutro.
    opponent: opp && me ? clamp01((opp - me + 300) / 600) : opp ? 0.5 : 0.4,
    critical: 0.6 * Math.max(0, 1 - 0.35 * critical) + 0.4 * clamp01(acc / 100),
    result: Math.min(1, (out === 'win' ? 0.8 : out === 'draw' ? 0.45 : 0) + (comeback ? 0.3 : 0)),
  }
  const score = Math.round(100 * (0.15 * parts.length + 0.2 * parts.complexity + 0.25 * parts.opponent + 0.25 * parts.critical + 0.15 * parts.result))

  const n = mine.length
  const bits = [t('{n} jugadas', { n })]
  if (comeback) bits.push(out === 'win' ? t('remontaste una posición peor') : t('salvaste una posición peor'))
  else if (critical === 0) bits.push(t('sin errores en los momentos clave'))
  else if (parts.complexity >= 0.7) bits.push(t('en una posición muy complicada'))
  else if (out === 'win') bits.push(t('victoria'))
  const vs = opp ? ` ${t('contra un {rating}', { rating: opp })}` : ''
  return { score, why: bits.join(', ') + vs, parts }
}

export interface PeriodSummary {
  period: Period
  games: number
  wins: number
  draws: number
  losses: number
  analyzed: number
  /** Precisión media de las partidas analizadas, o null. */
  accuracy: number | null
  bestAccuracy?: Highlight
  mostBrilliants?: Highlight
  /** «Tu mejor partida»: la de más mérito según `gameMerit`, con el porqué. */
  bestGame?: Highlight
  /** Mayor rendimiento estimado (entre las que tienen el mínimo de jugadas). */
  bestPerformance?: Highlight
  /** Victoria contra el rival con más rating. */
  bestWin?: Highlight
  /** Racha de victorias más larga del periodo. */
  winStreak: number
}

export function inPeriod(items: GameItem[], period: Period, now = Date.now()): GameItem[] {
  const from = now - PERIOD_DAYS[period] * DAY
  return items.filter((i) => i.game.playedAt >= from)
}

function best(items: GameItem[], value: (i: GameItem) => number | undefined, min = -Infinity): Highlight | undefined {
  let out: Highlight | undefined
  for (const item of items) {
    const v = value(item)
    if (v === undefined || v <= min) continue
    // En empate, la más reciente.
    if (!out || v > out.value || (v === out.value && item.game.playedAt > out.item.game.playedAt)) out = { item, value: v }
  }
  return out
}

export function periodSummary(all: GameItem[], period: Period, now = Date.now()): PeriodSummary {
  const items = inPeriod(all, period, now).filter((i) => isRegular(i.game))
  const analyzed = items.filter((i) => i.review)
  const substantial = analyzed.filter(isSubstantial)
  let bestGame: Highlight | undefined
  for (const i of substantial) {
    const m = gameMerit(i.game, i.review!)
    if (m && (!bestGame || m.score > bestGame.value || (m.score === bestGame.value && i.game.playedAt > bestGame.item.game.playedAt)))
      bestGame = { item: i, value: m.score, why: m.why }
  }
  const side = (i: GameItem) => (i.review ? mySide(i.game, i.review) : undefined)
  const outcomes = items.map((i) => outcomeOf(i.game))

  let winStreak = 0
  let run = 0
  for (const i of [...items].sort((a, b) => a.game.playedAt - b.game.playedAt)) {
    run = outcomeOf(i.game) === 'win' ? run + 1 : 0
    winStreak = Math.max(winStreak, run)
  }

  return {
    period,
    games: items.length,
    wins: outcomes.filter((o) => o === 'win').length,
    draws: outcomes.filter((o) => o === 'draw').length,
    losses: outcomes.filter((o) => o === 'loss').length,
    analyzed: analyzed.length,
    accuracy: analyzed.length ? Math.round((analyzed.reduce((a, i) => a + side(i)!.accuracy, 0) / analyzed.length) * 10) / 10 : null,
    bestAccuracy: best(substantial, (i) => side(i)?.accuracy),
    mostBrilliants: best(analyzed, (i) => side(i)?.counts.brilliant, 0),
    bestGame,
    bestPerformance: best(substantial, (i) => side(i)?.performance),
    bestWin: best(items.filter((i) => outcomeOf(i.game) === 'win'), (i) => opponentOf(i.game).rating),
    winStreak,
  }
}

/** Estadísticas de tus partidas para los logros. */
export function gameStats(all: GameItem[]) {
  const items = all.filter((i) => isRegular(i.game))
  let bestGameAccuracy = 0
  let brilliantsTotal = 0
  let bestUpset = 0
  let gamesAnalyzed = 0
  for (const { game, review } of items) {
    if (review) {
      const s = mySide(game, review)
      gamesAnalyzed++
      // El logro de precisión pide una partida de verdad (M-17), no 3 jugadas de libro.
      if (ownPlayed(game, review) >= MIN_OWN_MOVES) bestGameAccuracy = Math.max(bestGameAccuracy, Math.floor(s.accuracy))
      brilliantsTotal += s.counts.brilliant ?? 0
    }
    const mine = myRating(game)
    const theirs = opponentOf(game).rating
    if (outcomeOf(game) === 'win' && mine && theirs) bestUpset = Math.max(bestUpset, theirs - mine)
  }
  return { gamesAnalyzed, bestGameAccuracy, brilliantsTotal, bestUpset, ...gameFeats(items) }
}
