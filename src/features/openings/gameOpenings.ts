import { useEffect, useState } from 'react'
import type { ImportedGame } from '../../lib/db'
import { gameOpening, type GameOpening, type OpeningIndex } from '../../lib/gameOpening'
import { loadOpeningIndex } from './openingsData'

type Game = Pick<ImportedGame, 'id' | 'moves' | 'startFen'>

/** Ya calculadas en esta sesión (las jugadas de una partida no cambian). */
const known = new Map<string, GameOpening | null>()

/** Milisegundos seguidos de cálculo antes de dejar respirar a la pantalla. */
const SLICE_MS = 8

/** Calcula las que falten, en el orden dado y a ratos cortos; `onStep` avisa de que hay nombres nuevos. */
async function fill(games: Game[], index: OpeningIndex, onStep: () => void, live: () => boolean) {
  let since = performance.now()
  let painted = since
  for (const g of games) {
    if (known.has(g.id)) continue
    known.set(g.id, g.startFen ? null : gameOpening(g.moves, index))
    if (performance.now() - since < SLICE_MS) continue
    if (performance.now() - painted > 150) {
      onStep()
      painted = performance.now()
    }
    await new Promise((ok) => setTimeout(ok))
    if (!live()) return
    since = performance.now()
  }
  onStep()
}

/**
 * Apertura de cada partida: `undefined` mientras se calcula (o si no se pudo cargar el libro), `null` si no sigue
 * ninguna conocida. Sale de las jugadas, sin análisis.
 */
export function useGameOpenings(games: Game[]): (id: string) => GameOpening | null | undefined {
  const [, setTick] = useState(0)
  useEffect(() => {
    if (games.every((g) => known.has(g.id))) return
    let live = true
    loadOpeningIndex().then(
      (index) => fill(games, index, () => live && setTick((n) => n + 1), () => live),
      () => {}, // sin libro (primera vez sin conexión) queda el nombre que dio Lichess o Chess.com
    )
    return () => {
      live = false
    }
  }, [games])
  return (id) => known.get(id)
}
