import { outcomeOf } from './highlights.ts'
import { openingFamily } from './insights.ts'
import type { ImportedGame } from './types.ts'
import { openingName } from './openingNames.ts'
import { t } from '../i18n/index.ts'
import { localSan } from './openings.ts'

/**
 * «Estudia a tu rival»: a partir de las partidas públicas de un jugador (importadas con su nombre, así que
 * `userColor` es su color), qué aperturas juega con cada color, cómo le van y cómo responde a 1.e4 y 1.d4.
 */

export interface OpeningUse {
  name: string
  games: number
  /** Puntos del rival en esas partidas, 0–100 (victoria 1, tablas ½). */
  score: number
}

export interface MoveUse {
  san: string
  games: number
  pct: number
}

export interface ScoutReport {
  games: number
  /** Partidas con cada color (para no sacar tendencias de muy pocas). */
  whiteGames: number
  blackGames: number
  score: number
  rating?: number
  white: OpeningUse[]
  black: OpeningUse[]
  firstMoves: MoveUse[]
  vsE4: MoveUse[]
  vsD4: MoveUse[]
  speeds: { speed: string; games: number }[]
}

const points = (g: ImportedGame) => ({ win: 1, draw: 0.5, loss: 0, unknown: 0 })[outcomeOf(g)]
const pct = (x: number, n: number) => (n ? Math.round((x / n) * 100) : 0)

/**
 * Familia de una apertura. Lichess separa con «:» («Sicilian Defense: Najdorf»); Chess.com no
 * («Four Knights Game Glek Variation»): se corta tras la primera palabra clave (Defense, Game, Gambit…).
 */
export function familyOf(name?: string): string | null {
  const f = openingFamily(name)
  if (!f) return null
  const m = /^(.*?\b(?:Defense|Defence|Game|Opening|Gambit|Attack|System))\b/.exec(f)
  return m ? m[1] : f
}

function openings(games: ImportedGame[], top: number): OpeningUse[] {
  const by = new Map<string, ImportedGame[]>()
  for (const g of games) {
    const name = familyOf(g.opening) ?? g.eco ?? t('Otras')
    by.set(name, [...(by.get(name) ?? []), g])
  }
  return [...by.entries()]
    .map(([name, gs]) => ({ name: openingName(name), games: gs.length, score: pct(gs.reduce((a, g) => a + points(g), 0), gs.length) }))
    .sort((a, b) => b.games - a.games || b.score - a.score)
    .slice(0, top)
}

function moves(list: string[], top = 4): MoveUse[] {
  const by = new Map<string, number>()
  for (const m of list) by.set(m, (by.get(m) ?? 0) + 1)
  return [...by.entries()]
    .map(([san, games]) => ({ san, games, pct: pct(games, list.length) }))
    .sort((a, b) => b.games - a.games)
    .slice(0, top)
}

export function scoutReport(games: ImportedGame[], top = 5): ScoutReport {
  const real = games.filter((g) => g.moves.length >= 2 && !g.variant)
  const white = real.filter((g) => g.userColor === 'white')
  const black = real.filter((g) => g.userColor === 'black')
  const latest = [...real].sort((a, b) => b.playedAt - a.playedAt)[0]
  const speeds = new Map<string, number>()
  for (const g of real) speeds.set(g.speed, (speeds.get(g.speed) ?? 0) + 1)
  return {
    games: real.length,
    whiteGames: white.length,
    blackGames: black.length,
    score: pct(real.reduce((a, g) => a + points(g), 0), real.length),
    rating: latest && (latest.userColor === 'white' ? latest.whiteRating : latest.blackRating),
    white: openings(white, top),
    black: openings(black, top),
    firstMoves: moves(white.map((g) => g.moves[0])),
    vsE4: moves(black.filter((g) => g.moves[0] === 'e4').map((g) => g.moves[1])),
    vsD4: moves(black.filter((g) => g.moves[0] === 'd4').map((g) => g.moves[1])),
    speeds: [...speeds.entries()].map(([speed, n]) => ({ speed, games: n })).sort((a, b) => b.games - a.games),
  }
}

/** Tus partidas contra ese rival (desde tu punto de vista): victorias, tablas y derrotas. */
export function headToHead(mine: ImportedGame[], rival: string) {
  const r = rival.trim().toLowerCase()
  const vs = mine.filter((g) => (g.userColor === 'white' ? g.black : g.white).toLowerCase() === r)
  const o = vs.map(outcomeOf)
  return {
    games: vs.sort((a, b) => b.playedAt - a.playedAt),
    wins: o.filter((x) => x === 'win').length,
    draws: o.filter((x) => x === 'draw').length,
    losses: o.filter((x) => x === 'loss').length,
  }
}

/** Partidas mínimas con un color para afirmar una tendencia («casi siempre abre…», «le cuesta en…»). */
export const MIN_TREND_GAMES = 8

/**
 * Consejos para preparar la partida: su primera jugada habitual y dónde puntúa peor (al menos 3 partidas en
 * esa apertura). Solo si hay `MIN_TREND_GAMES` partidas con ese color: con menos, no hay tendencia que afirmar.
 */
export function scoutTips(r: ScoutReport): string[] {
  const tips: string[] = []
  const first = r.firstMoves[0]
  const enoughWhite = r.whiteGames >= MIN_TREND_GAMES
  const enoughBlack = r.blackGames >= MIN_TREND_GAMES
  if (enoughWhite && first && first.pct >= 60)
    tips.push(t('Con blancas casi siempre abre {move} ({pct} %): prepara tu respuesta.', { move: '1.' + localSan(first.san), pct: first.pct }))
  const weak = (l: OpeningUse[]) => l.filter((o) => o.games >= 3).sort((a, b) => a.score - b.score)[0]
  const wb = enoughBlack ? weak(r.black) : undefined
  if (wb && wb.score < 50) tips.push(t('Con negras le cuesta en «{name}» (puntúa {pct} %). Si puedes, llévale ahí.', { name: wb.name, pct: wb.score }))
  const ww = enoughWhite ? weak(r.white) : undefined
  if (ww && ww.score < 50) tips.push(t('Con blancas sufre en «{name}» (puntúa {pct} %).', { name: ww.name, pct: ww.score }))
  return tips
}
