import { db, getProfile, getSetting } from '../../lib/db'
import { mySide } from '../../lib/highlights'
import { LEVELS, levelForPuzzleRating } from '../../lib/levels'
import { PUZZLE_OFFSET } from '../../lib/placement'
import { estimateStrength, seedPuzzleRating, type GamePerformance, type Strength } from '../../lib/strength'
import { t } from '../../i18n'

export interface PlacementResult {
  rating: number
  level: number
  at: number
}

export type LevelSource = 'elegido' | 'partidas' | 'test' | 'puzzles'

/** Rendimiento de cada partida analizada (tus jugadas), para el nivel y su evolución. */
export async function loadGamePerformances(): Promise<GamePerformance[]> {
  const [games, reviews] = await Promise.all([db.games.toArray(), db.reviews.toArray()])
  const byId = new Map(games.map((g) => [g.id, g]))
  return reviews.flatMap((r) => {
    const g = byId.get(r.gameId)
    // Las partidas contra el entrenador con ayudas no dicen cuánto juegas (NEW-001).
    return g && !g.practice ? [{ performance: mySide(g, r).performance, playedAt: g.playedAt }] : []
  })
}

/** Fuerza estimada con todo lo que hay en el dispositivo: cuentas, partidas analizadas, puzzles y prueba de nivel. */
export async function loadStrength(): Promise<Strength | null> {
  const [links, games, profile, placement] = await Promise.all([
    db.links.toArray(),
    loadGamePerformances(),
    getProfile(),
    getSetting<PlacementResult | null>('placement', null),
  ])
  return estimateStrength({ links, games, puzzle: profile.puzzle, placement })
}

/**
 * Nivel actual: el elegido por el usuario; si no, el que sale de sus partidas reales (cuentas de
 * Lichess/Chess.com y partidas analizadas); si no, el de la prueba de nivel; si no, el del rating de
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
  elegido: t('elegido por ti'),
  partidas: t('según tus partidas'),
  test: t('según tu prueba de nivel'),
  puzzles: t('según tu rating de puzzles'),
}

/**
 * Si aún no has hecho ningún puzzle, pone tu rating de puzzles de partida según lo que ya se sabe de
 * ti (cuentas, partidas, test o nivel elegido) en vez de empezar todos en 1000.
 */
export async function seedPuzzleRatingIfNew(): Promise<void> {
  const profile = await getProfile()
  if (profile.updatedAt > 0 || (await db.puzzleAttempts.count()) > 0) return
  const [links, strength, chosen, placement] = await Promise.all([
    db.links.toArray(),
    loadStrength(),
    getSetting<number | null>('level', null),
    getSetting<PlacementResult | null>('placement', null),
  ])
  const seed = seedPuzzleRating({
    links,
    gamesRating: strength?.fromGames ? strength.rating : null,
    placementRating: placement?.rating ?? null,
    levelRange: chosen ? (LEVELS.find((l) => l.id === chosen) ?? null) : null,
    puzzleOffset: PUZZLE_OFFSET,
  })
  if (!seed) return
  await db.profile.put({ id: 'me', puzzle: seed, seed, updatedAt: Date.now() })
}
