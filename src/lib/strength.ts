import { accountRating } from './external.ts'
import { isProvisional, SEED_RD, type Glicko } from './glicko.ts'
import { levelForRating } from './levels.ts'
import type { LinkedAccount } from './db.ts'
import { t } from '../i18n/index.ts'

/**
 * Fuerza estimada del jugador (escala de la app, ≈ Elo de club) combinando todo lo que sabemos:
 * el rating de sus cuentas de Lichess/Chess.com, el rendimiento de sus partidas analizadas y,
 * si ya es fiable, su rating de puzzles; mientras no lo sea, el resultado de la prueba de nivel.
 */

export interface StrengthPart {
  kind: 'lichess' | 'chesscom' | 'games' | 'puzzles' | 'placement'
  label: string
  rating: number
  /** Peso en la media (más partidas o más datos → más peso). */
  weight: number
  detail: string
}

export interface Strength {
  rating: number
  level: ReturnType<typeof levelForRating>
  confidence: 'baja' | 'media' | 'alta'
  parts: StrengthPart[]
  /** Diferencia de rendimiento entre las últimas partidas analizadas y las anteriores (si hay bastantes). */
  trend: number | null
  /** Hay datos de partidas reales (cuentas o partidas analizadas), no solo puzzles o la prueba de nivel. */
  fromGames: boolean
}

export interface GamePerformance {
  performance: number
  playedAt: number
}

const RATE_NAMES: Record<string, string> = {
  rapid: t('rápidas'),
  classical: t('clásicas'),
  blitz: 'blitz',
  daily: t('diarias'),
  correspondence: t('correspondencia'),
  bullet: 'bullet',
}

/** Partidas analizadas que cuentan (las más recientes). */
export const GAMES_WINDOW = 20

/** Media recortada: con 5 o más valores quita el 10 % de cada extremo (partidas raras, abandonos). */
export function trimmedMean(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  const cut = s.length >= 5 ? Math.floor(s.length * 0.1) : 0
  const kept = s.slice(cut, s.length - cut)
  return kept.reduce((a, b) => a + b, 0) / kept.length
}

const round10 = (x: number) => Math.round(x / 10) * 10

export function estimateStrength(input: {
  links: LinkedAccount[]
  games: GamePerformance[]
  puzzle?: Glicko
  /** Resultado de la prueba de nivel (ya en escala de partida). */
  placement?: { rating: number } | null
}): Strength | null {
  const parts: StrengthPart[] = []

  for (const l of input.links) {
    const r = accountRating(l)
    if (!r) continue
    const name = l.id === 'lichess' ? 'Lichess' : 'Chess.com'
    parts.push({
      kind: l.id,
      label: `${name} · ${RATE_NAMES[r.key] ?? r.key}`,
      rating: r.rating,
      // Una cuenta con muchas partidas en ese ritmo es la mejor señal.
      weight: r.games >= 30 ? 3 : r.games >= 10 ? 2 : 1,
      detail: t('{rating} en {site}', { rating: r.original, site: name }) + (r.games ? ` (${t('{n} partidas', { n: r.games })})` : ''),
    })
  }

  const recent = [...input.games].sort((a, b) => b.playedAt - a.playedAt).slice(0, GAMES_WINDOW)
  if (recent.length) {
    parts.push({
      kind: 'games',
      label: t('Tus partidas analizadas'),
      rating: round10(trimmedMean(recent.map((g) => g.performance))),
      weight: (3 * recent.length) / GAMES_WINDOW,
      detail: recent.length === 1 ? t('rendimiento medio en 1 partida') : t('rendimiento medio en {n} partidas', { n: recent.length }),
    })
  }

  if (input.puzzle && !isProvisional(input.puzzle)) {
    parts.push({
      kind: 'puzzles',
      label: t('Puzzles en Jaque'),
      rating: Math.round(input.puzzle.rating),
      weight: 1,
      detail: t('tu rating de puzzles'),
    })
  }

  // La prueba siembra el rating de puzzles: cuando este ya es fiable, lo sustituye (no se cuenta dos veces).
  if (input.placement && !parts.some((p) => p.kind === 'puzzles')) {
    parts.push({
      kind: 'placement',
      label: t('Prueba de nivel'),
      rating: round10(input.placement.rating),
      weight: 1,
      detail: t('12 puzzles de la prueba'),
    })
  }

  if (!parts.length) return null
  const total = parts.reduce((a, p) => a + p.weight, 0)
  const rating = round10(parts.reduce((a, p) => a + p.rating * p.weight, 0) / total)

  let trend: number | null = null
  if (recent.length >= 10) {
    const half = Math.floor(recent.length / 2)
    trend = round10(trimmedMean(recent.slice(0, half).map((g) => g.performance)) - trimmedMean(recent.slice(half).map((g) => g.performance)))
  }

  return {
    rating,
    level: levelForRating(rating),
    confidence: total >= 4 ? 'alta' : total >= 2 ? 'media' : 'baja',
    parts,
    trend,
    fromGames: parts.some((p) => p.kind !== 'puzzles' && p.kind !== 'placement'),
  }
}

export interface StrengthPoint {
  at: number
  rating: number
  /** Partidas que entran en la media de ese punto. */
  games: number
}

/**
 * Evolución del rendimiento en partidas: tras cada partida analizada, la media recortada de las últimas `window`
 * (desde la tercera, para no dibujar ruido). Puntos en orden cronológico. La ventana por defecto es la misma que
 * usa `estimateStrength` (GAMES_WINDOW): así el último punto coincide con la parte «partidas» del nivel y, sin
 * cuentas enlazadas ni puzzles fiables, con el nivel estimado.
 */
export function strengthHistory(games: GamePerformance[], window = GAMES_WINDOW): StrengthPoint[] {
  const sorted = [...games].sort((a, b) => a.playedAt - b.playedAt)
  const out: StrengthPoint[] = []
  for (let i = 2; i < sorted.length; i++) {
    const w = sorted.slice(Math.max(0, i + 1 - window), i + 1)
    out.push({ at: sorted[i].playedAt, rating: round10(trimmedMean(w.map((g) => g.performance))), games: w.length })
  }
  return out
}

/** RD del rating de puzzles sembrado: sigue siendo provisional, pero sin saltos de ±150 por puzzle. */
export { SEED_RD }
/** La táctica de Chess.com guarda el máximo histórico y va algo inflada respecto a los puzzles de Lichess. */
export const CHESSCOM_TACTICS_OFFSET = 150

/**
 * Rating inicial de puzzles para quien aún no ha hecho ninguno, con lo mejor que se sepa de él:
 * su rating de puzzles de Lichess (mismos puzzles), el de táctica de Chess.com, su fuerza en partidas
 * o el nivel del test/elegido (estos dos últimos + `puzzleOffset`, porque los puzzles puntúan más alto).
 * Devuelve null si no hay nada mejor que el rating por defecto.
 */
export function seedPuzzleRating(input: {
  links: { id: 'lichess' | 'chesscom'; ratings: Record<string, { rating: number }> }[]
  gamesRating?: number | null
  placementRating?: number | null
  levelRange?: { min: number; max: number } | null
  puzzleOffset: number
}): { rating: number; rd: number; vol: number } | null {
  const lichess = input.links.find((l) => l.id === 'lichess')?.ratings.puzzle?.rating
  const chesscom = input.links.find((l) => l.id === 'chesscom')?.ratings.puzzle?.rating
  let rating: number | undefined
  if (lichess) rating = lichess
  else if (chesscom) rating = chesscom - CHESSCOM_TACTICS_OFFSET
  else if (input.gamesRating) rating = input.gamesRating + input.puzzleOffset
  else if (input.placementRating) rating = input.placementRating + input.puzzleOffset
  else if (input.levelRange) {
    const max = Number.isFinite(input.levelRange.max) ? input.levelRange.max : input.levelRange.min + 400
    rating = (input.levelRange.min + max) / 2 + input.puzzleOffset
  }
  if (rating === undefined) return null
  return { rating: Math.round(Math.max(400, Math.min(2800, rating))), rd: SEED_RD, vol: 0.06 }
}
