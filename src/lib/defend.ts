import type { Color } from './chess.ts'

/**
 * Diversión F6 · «Defiende tu repertorio» (lógica pura). El repaso de aperturas como partidas rápidas: cada ronda
 * empieza desde la posición inicial y el rival elige, en cada bifurcación de tu repertorio, la desviación que lleva a
 * tu línea más débil (la que menos recuerdas). Tú no sabes qué línea viene: tienes que reconocerla jugando.
 */

export interface DefLine {
  id: string
  color: Color
  uci: string[]
}

/** Líneas que siguen vivas tras las jugadas hechas (empiezan igual y aún tienen jugadas). */
export const liveLines = <T extends DefLine>(lines: T[], played: string[]) =>
  lines.filter((l) => l.uci.length > played.length && played.every((m, i) => l.uci[i] === m))

/** Línea que termina justo aquí (la ronda acaba). */
export const endedLine = <T extends DefLine>(lines: T[], played: string[]) =>
  lines.find((l) => l.uci.length === played.length && played.every((m, i) => l.uci[i] === m))

/** ¿Le toca al usuario en esta media jugada? */
export const userTurn = (color: Color, ply: number) => (ply % 2 === 0) === (color === 'white')

/** Jugadas tuyas aceptadas aquí: las de tus líneas vivas (normalmente una). */
export const expectedMoves = (lines: DefLine[], played: string[]) => [...new Set(liveLines(lines, played).map((l) => l.uci[played.length]))]

/**
 * Jugada del rival: entre las desviaciones posibles, la que lleva a la línea más urgente según `urgency`
 * (mayor = más urgente). A igualdad, decide `tie` (0–1) para que no sea siempre la misma.
 */
export function rivalMove(lines: DefLine[], played: string[], urgency: (lineId: string) => number, tie = 0): string | null {
  const live = liveLines(lines, played)
  if (!live.length) return null
  const best = new Map<string, number>()
  for (const l of live) {
    const m = l.uci[played.length]
    best.set(m, Math.max(best.get(m) ?? -Infinity, urgency(l.id)))
  }
  const top = Math.max(...best.values())
  const moves = [...best].filter(([, u]) => u === top).map(([m]) => m).sort()
  return moves[Math.min(moves.length - 1, Math.floor(tie * moves.length))]
}

/**
 * Urgencia de una línea para el rival: 1 − su peor salud (0–1). Las líneas ya jugadas en la tanda bajan al final, así
 * cada ronda busca otra rama.
 */
export const lineUrgency = (worstHealth: number, playedInTanda: boolean) => (playedInTanda ? -1 : 0) + (1 - worstHealth)

/** Rondas por tanda de «defiende tu repertorio». */
export const DEFEND_ROUNDS = 5

/**
 * Color de las rondas: el de la línea más urgente (cada ronda juega con un color; el rival solo elige entre tus líneas
 * de ese color).
 */
export function roundColor(lines: DefLine[], urgency: (lineId: string) => number): Color | null {
  let best: DefLine | null = null
  for (const l of lines) if (!best || urgency(l.id) > urgency(best.id)) best = l
  return best?.color ?? null
}
