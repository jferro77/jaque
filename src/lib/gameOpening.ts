import { Chess } from './chessjs.ts'
import { playUci, type Color } from './chess.ts'
import { openingName } from './openingNames.ts'
import type { OpeningTuple } from './openings.ts'

/**
 * Qué apertura se jugó en una partida, por posición y no por orden de jugadas: así valen también las transposiciones.
 * No necesita el análisis ni guarda nada: sale de las jugadas y del libro (`public/data/openings.json`).
 */

/** Media jugada de la línea más larga del libro: más allá no hay nada que buscar. */
const BOOK_PLIES = 36

const epd = (fen: string) => fen.split(' ', 4).join(' ')

export type OpeningIndex = Map<string, Pick<GameOpening, 'name' | 'eco'>>

export interface GameOpening {
  /** Nombre del libro (en inglés); para enseñarlo, `openingName`. */
  name: string
  eco: string
  /** Medias jugadas hasta la última posición con nombre. */
  ply: number
  /** Medias jugadas al entrar en la familia (1…c5 en una Najdorf): desde ahí ya se está jugando esta apertura. */
  since: number
}

/** Familias que solo dicen con qué peón se sale: pasar por ellas no es jugar la misma apertura. */
const GENERIC = new Set(["King's Pawn Game", "Queen's Pawn Game", 'Indian Defense'])

const family = (name: string) => name.split(/[:,]/)[0].trim()

/** Posición → apertura. El libro ya trae la posición final de cada línea: no hay que jugar ninguna. */
export function openingIndex(list: OpeningTuple[]): OpeningIndex {
  return new Map(list.map(([eco, name, , , pos]) => [pos, { eco, name }]))
}

/**
 * Última posición con nombre por la que pasa la partida; null si no hay ninguna o si las jugadas no son legales desde
 * la posición inicial (la partida empezó en otra).
 */
export function gameOpening(moves: string[], index: OpeningIndex): GameOpening | null {
  const chess = new Chess()
  let found: GameOpening | null = null
  for (const [i, san] of moves.slice(0, BOOK_PLIES).entries()) {
    try {
      chess.move(san)
    } catch {
      return null
    }
    const o = index.get(epd(chess.fen()))
    if (!o) continue
    const same: boolean = !!found && family(found.name) === family(o.name) && !GENERIC.has(family(o.name))
    found = { ...o, ply: i + 1, since: same ? found!.since : i + 1 }
  }
  return found
}

/** Familia de la apertura, sin la variante («Defensa siciliana: Variante Najdorf» → «Defensa siciliana»). */
export const openingFamily = (name: string, lang?: string): string => family(openingName(name, lang))

/** Posición en la que acaba la teoría conocida de la partida. */
export function theoryFen(moves: string[], ply: number): string {
  const chess = new Chess()
  for (const san of moves.slice(0, ply)) chess.move(san)
  return chess.fen()
}

interface Line {
  uci: string[]
  color: Color
}

/**
 * La línea que mejor sirve para practicar la apertura de esta partida: de tu color, que coincida con la partida ya
 * dentro de la misma apertura y durante más jugadas. Con empate, la primera.
 */
export function practiceLine<L extends Line>(moves: string[], opening: Pick<GameOpening, 'since'>, color: Color, lines: L[]): L | undefined {
  const chess = new Chess()
  const seen = new Map<string, number>()
  for (const [i, san] of moves.slice(0, BOOK_PLIES).entries()) {
    try {
      chess.move(san)
    } catch {
      break
    }
    seen.set(epd(chess.fen()), i + 1)
  }
  let best: L | undefined
  let bestScore = 0
  for (const l of lines) {
    if (l.color !== color) continue
    const c = new Chess()
    let score = 0
    let through = false
    for (const [i, u] of l.uci.entries()) {
      if (!playUci(c, u)) break
      const at = seen.get(epd(c.fen()))
      if (!at) continue
      score = i + 1
      if (at >= opening.since) through = true
    }
    if (through && score > bestScore) {
      best = l
      bestScore = score
    }
  }
  return best
}
