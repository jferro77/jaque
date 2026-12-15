import { useEffect, useState } from 'react'
import { db } from '../../lib/db'
import { findConversions, pendingSpots, type ConvertSpot } from '../../lib/convert'
import { REVIEWS_EVENT } from './analysisQueue'

/** Color de la habilidad «Aprovechar ventaja»: el del medio juego (lima). */
export const CONVERT_COLOR = 'var(--color-middlegame)'

export interface ConvertState {
  spots: ConvertSpot[]
  /** Vencimiento (ms) de las tarjetas `convert:` que existen. */
  cards: Map<string, { due: number }>
  pending: ConvertSpot[]
  now: number
}

/** Posiciones de «Remata tu ventaja» (NEW-003) a partir de las partidas revisadas en este dispositivo. */
export async function loadConvertSpots(now = Date.now()): Promise<ConvertState> {
  const [games, reviews, cs] = await Promise.all([db.games.toArray(), db.reviews.toArray(), db.cards.where('kind').equals('convert').toArray()])
  const byId = new Map(reviews.map((r) => [r.gameId, r]))
  const spots = findConversions(games.filter((g) => byId.has(g.id)).map((g) => ({ game: g, review: byId.get(g.id)! })))
  const cards = new Map(cs.map((c) => [c.id, { due: c.due }]))
  return { spots, cards, pending: pendingSpots(spots, cards, now), now }
}

/** Igual que `loadConvertSpots`, como estado de React; se recarga al analizar partidas. `version` fuerza recargar. */
export function useConvertSpots(version = 0): ConvertState | null {
  const [s, setS] = useState<ConvertState | null>(null)
  useEffect(() => {
    let live = true
    const load = () =>
      loadConvertSpots().then(
        (x) => live && setS(x),
        () => live && setS({ spots: [], cards: new Map(), pending: [], now: Date.now() }),
      )
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    return () => {
      live = false
      window.removeEventListener(REVIEWS_EVENT, load)
    }
  }, [version])
  return s
}
