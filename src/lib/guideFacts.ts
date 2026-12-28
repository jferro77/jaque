/**
 * Ficha sincera de una guía: riesgo, trampas, estudio, motor y resultados. Nada se pone a mano: sale de la guía, de las
 * partidas y del motor (scripts/guide-facts.ts la escribe en src/content/guideFacts.json y el validador mira que esté al día).
 * Va siempre cargada, para buscar y recomendar aperturas sin abrir sus guías.
 */
export interface GuideFacts {
  /** Partidas reales que llegaron a la apertura, desde tu lado: ganadas, tablas y perdidas. */
  results: [number, number, number]
  /** Media de los jugadores de esas partidas. */
  band: [number, number]
  /** Cuántos rivales de cada 100 te dejan llegar a ella, tras la primera jugada de cada uno. */
  reach: number
  /** Lo que has entregado al acabar la línea principal: letras de pieza («n», «pp»). Vacío si nada. */
  gives: string
  /** Motor, desde tu lado (centipeones): lo peor que te queda siguiendo la guía si el rival acierta siempre. */
  worst: number
  /** Rivales de cada 100 que, ya en la apertura, cometen un error de los que la guía enseña a castigar. */
  traps: number
  /** Partes que hay que estudiar para cada nivel (cada uno incluye los anteriores). */
  parts: [number, number, number]
}

export type Risk = 1 | 2 | 3

/** Riesgo: cuánto te falta si el rival lo hace todo bien (1 poco, 2 medio, 3 alto). */
export const riskOf = (f: Pick<GuideFacts, 'worst'>): Risk => (f.worst <= -150 ? 3 : f.worst <= -60 ? 2 : 1)

/** Con menos partidas, los resultados se enseñan avisando de que son pocas. */
export const FEW_RESULTS = 2500

export const totalGames = (f: Pick<GuideFacts, 'results'>) => f.results[0] + f.results[1] + f.results[2]

/** Porcentajes enteros que suman 100. */
export function resultShares(f: Pick<GuideFacts, 'results'>): [number, number, number] {
  const n = totalGames(f) || 1
  const win = Math.round((100 * f.results[0]) / n)
  const loss = Math.round((100 * f.results[2]) / n)
  return [win, 100 - win - loss, loss]
}
