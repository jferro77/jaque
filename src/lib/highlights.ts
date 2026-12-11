import type { GameReview, PlayerSummary } from './review.ts'
import type { ImportedGame } from './types.ts'

/** Partidas destacadas de un periodo: mejor precisión, más brillantes, mejor rendimiento, mejor victoria. */

export type Period = 'week' | 'month' | 'year' | 'all'

export const PERIOD_NAMES: Record<Period, string> = {
  week: 'Semana',
  month: 'Mes',
  year: 'Año',
  all: 'Siempre',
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
export const mySide = (g: ImportedGame, r: GameReview): PlayerSummary => (g.userColor === 'white' ? r.white : r.black)

export const opponentOf = (g: ImportedGame) =>
  g.userColor === 'white' ? { name: g.black, rating: g.blackRating } : { name: g.white, rating: g.whiteRating }

export const myRating = (g: ImportedGame) => (g.userColor === 'white' ? g.whiteRating : g.blackRating)

export interface Highlight {
  item: GameItem
  value: number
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
  /** «Mejor partida»: mayor rendimiento estimado. */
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
  const items = inPeriod(all, period, now)
  const analyzed = items.filter((i) => i.review)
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
    bestAccuracy: best(analyzed, (i) => side(i)?.accuracy),
    mostBrilliants: best(analyzed, (i) => side(i)?.counts.brilliant, 0),
    bestPerformance: best(analyzed, (i) => side(i)?.performance),
    bestWin: best(items.filter((i) => outcomeOf(i.game) === 'win'), (i) => opponentOf(i.game).rating),
    winStreak,
  }
}

/** Estadísticas de tus partidas para los logros. */
export function gameStats(items: GameItem[]) {
  let bestGameAccuracy = 0
  let brilliantsTotal = 0
  let bestUpset = 0
  let gamesAnalyzed = 0
  for (const { game, review } of items) {
    if (review) {
      const s = mySide(game, review)
      gamesAnalyzed++
      bestGameAccuracy = Math.max(bestGameAccuracy, Math.floor(s.accuracy))
      brilliantsTotal += s.counts.brilliant ?? 0
    }
    const mine = myRating(game)
    const theirs = opponentOf(game).rating
    if (outcomeOf(game) === 'win' && mine && theirs) bestUpset = Math.max(bestUpset, theirs - mine)
  }
  return { gamesAnalyzed, bestGameAccuracy, brilliantsTotal, bestUpset }
}
