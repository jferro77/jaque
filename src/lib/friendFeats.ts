import type { Feat } from './friendFeed.ts'
import { levelsGained } from './playerLevel.ts'

/** Lo que se anuncia en el tablón además de los brillantes (lógica pura; tabla `friend_feats`, 0010_friend_feats.sql). */

/** Al empezar a compartir solo se cuenta lo reciente, no años de historial. */
export const FEAT_DAYS = 30
/** Se anuncia cada 50 puntos de Elo. */
export const ELO_STEP = 50

/** Niveles subidos desde `since`, con el momento en que se llegó. */
export function levelFeats(events: { at: number; amount: number }[], since: number): Feat[] {
  let total = 0
  return [...events]
    .sort((a, b) => a.at - b.at)
    .flatMap((e) => {
      const up = levelsGained(total, total + e.amount)
      total += e.amount
      return e.at >= since ? up.map((n): Feat => ({ kind: 'level', value: String(n), at: e.at })) : []
    })
}

/** Marca de Elo recién alcanzada, o null si no supera la mejor ya anunciada (bajar y volver a subir no se repite). */
export function eloFeat(elo: number, announced: number[], now: number): Feat | null {
  const mark = Math.floor(elo / ELO_STEP) * ELO_STEP
  return mark >= 100 && mark <= 3500 && mark > Math.max(0, ...announced) ? { kind: 'elo', value: String(mark), at: now } : null
}
