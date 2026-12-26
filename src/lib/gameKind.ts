import { startPosition } from './chessjs.ts'
import { boardFen, parsePlacement, setupFromFen, setupIssue } from './positionSetup.ts'
import type { ImportedGame } from './types.ts'

/**
 * Tipos de partida que no son una normal contra una persona, y qué cuenta en cada sitio:
 * - Revisión, compartir, «¿Y si…?», reintentar y ejercicios de tus errores: todas.
 * - Teoría, nombre de apertura, árbol y repertorio: solo si empiezan en la posición de siempre (sin `startFen`).
 * - Puntos débiles: esas mismas, también contra bots. «Remata tu ventaja»: todas menos las que ya empiezan desiguales.
 * - Logros, récords, brillantes, destacadas, nivel estimado y amigos: solo las normales (`isRegular`).
 */

/** Posición inicial de siempre. */
export const STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

type Kinded = Pick<ImportedGame, 'source' | 'variant' | 'bot'>

/** Partida normal contra una persona importada de la web, o contra el entrenador. */
export const isRegular = (g: Kinded): boolean => !g.variant && !g.bot && g.source !== 'pgn'

export type GameKind = 'normal' | 'bot' | 'chess960' | 'odds' | 'position'
export const kindsOf = (g: Kinded): GameKind[] => {
  const out: GameKind[] = [...(g.variant ? [g.variant] : []), ...(g.bot ? (['bot'] as const) : [])]
  return out.length ? out : ['normal']
}

/** A un bando le faltan piezas de la posición de siempre y nada más ha cambiado. */
function isOdds(fen: string): boolean {
  const usual = parsePlacement(STANDARD)
  const pieces = parsePlacement(fen)
  const full = (white: boolean) => Object.values(pieces).filter((p) => (p === p!.toUpperCase()) === white).length === 16
  return boardFen(pieces) !== boardFen(usual) && (full(true) || full(false)) && Object.entries(pieces).every(([s, p]) => usual[s as keyof typeof usual] === p)
}

/** Datos de una partida según su posición inicial; `null` si no es una posición de ajedrez que el motor pueda analizar. */
export function startOf(fen: string | undefined, is960: boolean): Pick<ImportedGame, 'startFen' | 'variant'> | null {
  if (!fen) return is960 ? null : {}
  const start = startPosition(fen)
  if (!start || setupIssue(setupFromFen(start))) return null
  const usual = start === STANDARD
  const variant = is960 ? 'chess960' : usual ? undefined : isOdds(start) ? 'odds' : 'position'
  return { ...(!usual && { startFen: start }), ...(variant && { variant }) }
}

/** Nombre de una variante escrito de cualquier manera → la que es; `null` si tiene otras reglas y no se puede analizar. */
export function readVariant(name: string | undefined): { is960: boolean } | null {
  const v = (name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (['', 'standard', 'chess', 'normal', 'fromposition', 'odds', 'oddschess', 'setupposition'].includes(v)) return { is960: false }
  return /^(chess960|fischer(e)?random(chess)?|freestyle(chess)?|960)$/.test(v) ? { is960: true } : null
}
