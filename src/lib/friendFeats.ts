import type { LinkedAccount } from './db.ts'
import { ELO_SPEEDS, type Feat } from './friendFeed.ts'
import { levelsGained } from './playerLevel.ts'
import { isRegular } from './gameKind.ts'
import type { ImportedGame } from './types.ts'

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

/** Las primeras partidas de un ritmo no cuentan: en una cuenta nueva el rating da saltos de más de 100 puntos. */
export const SETTLE_GAMES = 10

const markOf = (elo: number) => Math.floor(elo / ELO_STEP) * ELO_STEP
const valid = (mark: number) => mark >= 100 && mark <= 3500

/** Marca del Elo de Jaque recién alcanzada, o null si no supera la mejor ya anunciada (bajar y volver a subir no se repite). */
export function eloFeat(elo: number, announced: number[], now: number): Feat | null {
  const mark = markOf(elo)
  return valid(mark) && mark > Math.max(0, ...announced) ? { kind: 'elo', value: `jaque:${mark}`, at: now } : null
}

/**
 * Marcas de Elo alcanzadas en Lichess y Chess.com desde `since`, por ritmo: cada vez que el rating supera su mejor marca
 * en las partidas importadas, con la fecha en que pasó. La primera que cuenta solo dice por dónde se iba.
 */
export function siteEloFeats(games: ImportedGame[], links: LinkedAccount[], since: number): Feat[] {
  const points = new Map<string, { at: number; elo: number }[]>()
  const add = (site: string, speed: string, at: number, elo?: number) => {
    if (!elo || !(ELO_SPEEDS as readonly string[]).includes(speed)) return
    const id = `${site}:${speed}`
    points.set(id, [...(points.get(id) ?? []), { at, elo }])
  }
  for (const g of games) if (g.source !== 'jaque' && isRegular(g)) add(g.source, g.speed, g.playedAt, g.userColor === 'white' ? g.whiteRating : g.blackRating)
  // El rating actual, solo si hay partidas de ese ritmo con las que compararlo.
  for (const l of links) for (const [speed, r] of Object.entries(l.ratings)) if (points.has(`${l.id}:${speed}`)) add(l.id, speed, l.updatedAt, r.rating)
  return [...points].flatMap(([id, list]) => {
    const [first, ...rest] = list.sort((a, b) => a.at - b.at).slice(SETTLE_GAMES)
    if (!first) return []
    let best = markOf(first.elo)
    return rest.flatMap(({ at, elo }): Feat[] => {
      const mark = markOf(elo)
      if (mark <= best) return []
      best = mark
      return at >= since && valid(mark) ? [{ kind: 'elo', value: `${id}:${mark}`, at }] : []
    })
  })
}
