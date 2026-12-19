import { db, getSetting, setSetting } from '../../lib/db'
import { DEFAULT_BLIND, type BlindProgress } from '../../lib/blind'
import { updateStat, VISION_GAMES, type SquareStat, type VisionGame } from '../../lib/vision'

/** Récords de Visión del tablero (en `settings`: se sincronizan con la cuenta). */
const BEST_KEY = 'vision:best'
export type VisionBest = Record<VisionGame, number>

export async function loadVisionBest(): Promise<VisionBest> {
  const saved = await getSetting<Partial<VisionBest>>(BEST_KEY, {})
  return Object.fromEntries(VISION_GAMES.map((g) => [g, saved[g] ?? 0])) as VisionBest
}

/** Guarda la puntuación; devuelve el récord anterior. */
export async function saveVisionScore(game: VisionGame, score: number): Promise<number> {
  const best = await loadVisionBest()
  const prev = best[game]
  if (score > prev) await setSetting(BEST_KEY, { ...best, [game]: score })
  return prev
}

export const loadSquareStats = (): Promise<SquareStat[]> => db.visionStats.toArray()

export async function recordSquare(square: string, ok: boolean, ms: number) {
  await db.transaction('rw', db.visionStats, async () => {
    await db.visionStats.put(updateStat(await db.visionStats.get(square), square, ok, ms, Date.now()))
  })
}

/** Progreso de Tácticas a ciegas: rating propio, profundidad y récords (se sincroniza con la cuenta). */
const BLIND_KEY = 'blind:progress'
export const loadBlind = () => getSetting<BlindProgress>(BLIND_KEY, DEFAULT_BLIND)
export const saveBlind = (b: BlindProgress) => setSetting(BLIND_KEY, b)
