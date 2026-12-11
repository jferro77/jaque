import { db, getProfile, getSetting } from '../../lib/db'
import { mySide } from '../../lib/highlights'
import { LEVELS, levelForPuzzleRating } from '../../lib/levels'
import { estimateStrength, type Strength } from '../../lib/strength'

export interface PlacementResult {
  rating: number
  level: number
  at: number
}

export type LevelSource = 'elegido' | 'partidas' | 'test' | 'puzzles'

/** Fuerza estimada con todo lo que hay en el dispositivo: cuentas, partidas analizadas y puzzles. */
export async function loadStrength(): Promise<Strength | null> {
  const [links, games, reviews, profile] = await Promise.all([db.links.toArray(), db.games.toArray(), db.reviews.toArray(), getProfile()])
  const byId = new Map(games.map((g) => [g.id, g]))
  const perfs = reviews.flatMap((r) => {
    const g = byId.get(r.gameId)
    return g ? [{ performance: mySide(g, r).performance, playedAt: g.playedAt }] : []
  })
  return estimateStrength({ links, games: perfs, puzzle: profile.puzzle })
}

/**
 * Nivel actual: el elegido por el usuario; si no, el que sale de sus partidas reales (cuentas de
 * Lichess/Chess.com y partidas analizadas); si no, el del test de colocación; si no, el del rating de
 * puzzles (Iniciación mientras sea provisional).
 */
export async function currentLevel(): Promise<{ level: (typeof LEVELS)[number]; source: LevelSource; strength: Strength | null }> {
  const strength = await loadStrength()
  const chosen = await getSetting<number | null>('level', null)
  if (chosen) return { level: LEVELS.find((l) => l.id === chosen) ?? LEVELS[0], source: 'elegido', strength }
  if (strength?.fromGames) return { level: strength.level, source: 'partidas', strength }
  const placement = await getSetting<PlacementResult | null>('placement', null)
  if (placement) return { level: LEVELS.find((l) => l.id === placement.level) ?? LEVELS[0], source: 'test', strength }
  return { level: levelForPuzzleRating((await getProfile()).puzzle), source: 'puzzles', strength }
}

export const SOURCE_TEXT: Record<LevelSource, string> = {
  elegido: 'elegido por ti',
  partidas: 'según tus partidas',
  test: 'según tu test de colocación',
  puzzles: 'según tu rating de puzzles',
}
