import { guideTurn, prefix, sansOf } from './guide.ts'
import type { Color } from './chess.ts'

/**
 * Cómo es una apertura, medido igual para todas (scripts/opening-facts.ts → src/content/openingFacts.json). Son partidas
 * de Lichess de aficionados (media 1000–1900) en tres tramos de nivel que pesan lo mismo, para no confundir cómo es la
 * apertura con quién la juega.
 */
export interface OpeningFacts {
  /** Partidas contadas (hasta 6.000 por apertura) y, de ellas, las que ha mirado el motor. */
  games: number
  looked: number
  /** De cada 100 partidas, quién comete el primer error grave (dos peones o más) en las 12 primeras jugadas: el rival, nadie o tú. */
  first: [number, number, number]
  /** De cada 100 partidas, las que ganas con mate en 25 jugadas o menos. */
  mates: number
  /** De cada 100 partidas, las que ganas. */
  win: number
  /** Peones que ya no están en el tablero tras la jugada 12, de media: más peones fuera, tablero más abierto. */
  pawns: number
  /** Motor, desde tu lado (centipeones): lo peor que te queda siguiendo lo que enseña Jaque. */
  worst: number
  /** Jugadas tuyas que hay que aprender: en cada repertorio (de menos a más nivel) o en la guía para saber defenderse. */
  study: number[]
  /** En la línea principal que enseña Jaque, los reyes enrocan en lados opuestos: los dos atacan y manda quien llega antes. */
  race?: true
}

/** Con menos partidas miradas, las cifras se enseñan avisando. */
export const FEW_LOOKED = 300

/** Los dos enrocan, y cada uno hacia su lado. */
export function kingsApart(san: string): boolean {
  const [white, black] = [0, 1].map((k) => sansOf(san).find((x, i) => i % 2 === k && x.startsWith('O-O'))?.replace(/[+#]$/, ''))
  return !!white && !!black && white !== black
}

/** Jugadas propias distintas que enseñan unas líneas (las repetidas cuentan una vez). */
export function movesToLearn(lines: { san: string }[], color: Color): number {
  const own = new Set<string>()
  for (const l of lines) for (const i of sansOf(l.san).keys()) if (guideTurn(color, i)) own.add(prefix(l.san, i + 1))
  return own.size
}
