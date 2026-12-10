import type { Color } from './chess.ts'

/** Línea de repertorio mínima (ver RepertoireLine en db.ts). */
export interface RepLine {
  id: string
  name: string
  color: Color
  uci: string[]
}

export interface Deviation {
  lineId: string
  lineName: string
  /** Media jugada (índice) donde te saliste del repertorio. */
  ply: number
  expected: string
  played: string
}

/**
 * Primera jugada propia de una partida que se sale del repertorio mientras el rival seguía en él.
 * Si es el rival quien se sale primero, no hay desviación.
 */
export function findDeviation(game: string[], userColor: Color, lines: RepLine[]): Deviation | null {
  let cands = lines.filter((l) => l.color === userColor && l.uci.length > 0)
  for (let i = 0; i < game.length && cands.length; i++) {
    const mine = (i % 2 === 0) === (userColor === 'white')
    const live = cands.filter((l) => l.uci.length > i)
    if (!live.length) return null
    const same = live.filter((l) => l.uci[i] === game[i])
    if (!same.length) {
      if (!mine) return null
      const l = live[0]
      return { lineId: l.id, lineName: l.name, ply: i, expected: l.uci[i], played: game[i] }
    }
    cands = same
  }
  return null
}
