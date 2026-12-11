import { db, getProfile, getSetting } from '../../lib/db'
import { suggestedLevel } from '../../lib/external'
import { LEVELS, levelForPuzzleRating } from '../../lib/levels'

export interface PlacementResult {
  rating: number
  level: number
  at: number
}

export type LevelSource = 'elegido' | 'test' | 'cuentas' | 'puzzles'

/**
 * Nivel actual: el elegido por el usuario; si no, el del test de colocación; si no, el sugerido por
 * Lichess/Chess.com; si no, el del rating de puzzles (Iniciación mientras sea provisional).
 */
export async function currentLevel(): Promise<{ level: (typeof LEVELS)[number]; source: LevelSource }> {
  const chosen = await getSetting<number | null>('level', null)
  if (chosen) return { level: LEVELS.find((l) => l.id === chosen) ?? LEVELS[0], source: 'elegido' }
  const placement = await getSetting<PlacementResult | null>('placement', null)
  if (placement) return { level: LEVELS.find((l) => l.id === placement.level) ?? LEVELS[0], source: 'test' }
  const s = suggestedLevel(await db.links.toArray())
  if (s) return { level: s.level, source: 'cuentas' }
  return { level: levelForPuzzleRating((await getProfile()).puzzle), source: 'puzzles' }
}

export const SOURCE_TEXT: Record<LevelSource, string> = {
  elegido: 'elegido por ti',
  test: 'según tu test de colocación',
  cuentas: 'según tus cuentas de Lichess/Chess.com',
  puzzles: 'según tu rating de puzzles',
}
