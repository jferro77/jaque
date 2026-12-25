import { db as defaultDb, type JaqueDB } from './db'
import { EMPTY_GAME_FEATS } from './gameFeats'
import { gameStats } from './highlights'

/**
 * Resumen de tus partidas para los logros (partidas analizadas, mejor precisión, brillantes, mayor «gigante»).
 * Calcularlo lee todas las partidas y sus análisis (~50 KB cada uno), así que se guarda hecho y solo se
 * recalcula al analizar, importar o borrar partidas. Va en `syncMeta` (local) y no en `settings`, que se
 * sincroniza: las partidas no se sincronizan y cada dispositivo pisaría el resumen del otro.
 */
export type GameStats = ReturnType<typeof gameStats>

/** Con otro nombre cada vez que el resumen lleva datos nuevos: el guardado de antes no los tiene. */
const ID = 'gameStatsCache2'
export const EMPTY_GAME_STATS: GameStats = { gamesAnalyzed: 0, bestGameAccuracy: 0, brilliantsTotal: 0, bestUpset: 0, ...EMPTY_GAME_FEATS }

/** Recalcula el resumen leyendo partidas y análisis, y lo guarda. */
export async function refreshGameStats(d: JaqueDB = defaultDb): Promise<GameStats> {
  const [games, reviews] = await Promise.all([d.games.toArray(), d.reviews.toArray()])
  const byId = new Map(reviews.map((r) => [r.gameId, r]))
  const stats = gameStats(games.map((game) => ({ game, review: byId.get(game.id) })))
  await d.syncMeta.put({ id: ID, value: JSON.stringify(stats) })
  return stats
}

/** El resumen guardado; la primera vez (o tras borrar los datos) lo calcula. */
export async function readGameStats(d: JaqueDB = defaultDb): Promise<GameStats> {
  const m = await d.syncMeta.get(ID)
  if (!m) return refreshGameStats(d)
  try {
    return { ...EMPTY_GAME_STATS, ...(JSON.parse(m.value) as Partial<GameStats>) }
  } catch {
    return refreshGameStats(d)
  }
}
