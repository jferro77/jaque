import { Chess } from 'chess.js'
import { playUci, type Color } from './chess.ts'

/** Tupla tal como está en public/data/puzzles/rXXXX.json */
export type PuzzleTuple = [id: string, fen: string, moves: string, rating: number, themes: string]

export interface Puzzle {
  id: string
  /** Posición ANTES de la jugada del rival (moves[0]). */
  fen: string
  moves: string[]
  rating: number
  themes: string[]
}

export interface PuzzleBand {
  min: number
  max: number
  file: string
  count: number
}

export interface PuzzleIndex {
  bands: PuzzleBand[]
  themes: Record<string, number>
}

export function parsePuzzle([id, fen, moves, rating, themes]: PuzzleTuple): Puzzle {
  return { id, fen, moves: moves.split(' '), rating, themes: themes.split(' ') }
}

/** Franja cuyo rango contiene `rating` (se ajusta a la primera/última si se sale). */
export function bandFor(rating: number, bands: PuzzleBand[]): PuzzleBand {
  const sorted = [...bands].sort((a, b) => a.min - b.min)
  return (
    sorted.find((b) => rating >= b.min && rating <= b.max) ??
    (rating < sorted[0].min ? sorted[0] : sorted[sorted.length - 1])
  )
}

export interface SelectOptions {
  rating: number
  theme?: string
  exclude?: Set<string>
  /** Ventana de rating alrededor del objetivo. */
  window?: number
  random?: () => number
}

/**
 * Elige un puzzle no visto del tema pedido cerca del rating objetivo.
 * Si no hay ninguno en la ventana, devuelve el más cercano disponible.
 */
export function selectPuzzle(list: Puzzle[], opts: SelectOptions): Puzzle | undefined {
  const { rating, theme, exclude, window = 100, random = Math.random } = opts
  const pool = list.filter((p) => (!theme || p.themes.includes(theme)) && !exclude?.has(p.id))
  if (!pool.length) return undefined
  const near = pool.filter((p) => Math.abs(p.rating - rating) <= window)
  if (near.length) return near[Math.floor(random() * near.length)]
  return pool.reduce((best, p) =>
    Math.abs(p.rating - rating) < Math.abs(best.rating - rating) ? p : best,
  )
}

export interface PuzzleStart {
  /** Posición tras la jugada del rival: aquí empieza a jugar el usuario. */
  fen: string
  lastMove: string
  userColor: Color
}

export function puzzleStart(p: Puzzle): PuzzleStart {
  const chess = new Chess(p.fen)
  const m = playUci(chess, p.moves[0])
  if (!m) throw new Error(`Puzzle ${p.id}: primera jugada ilegal`)
  return { fen: chess.fen(), lastMove: p.moves[0], userColor: chess.turn() === 'w' ? 'white' : 'black' }
}

export type MoveVerdict = 'correct' | 'solved' | 'wrong'

/**
 * Comprueba la jugada del usuario en el índice `ply` de la solución (impar = usuario).
 * Como en Lichess, cualquier jugada que dé mate se acepta como solución.
 */
export function checkPuzzleMove(p: Puzzle, ply: number, uci: string, fenBefore: string): MoveVerdict {
  const isLast = ply >= p.moves.length - 1
  if (uci === p.moves[ply]) return isLast ? 'solved' : 'correct'
  const chess = new Chess(fenBefore)
  if (playUci(chess, uci) && chess.isCheckmate()) return 'solved'
  return 'wrong'
}

/** Nombres en español de los temas más comunes de Lichess. */
export const THEME_NAMES: Record<string, string> = {
  mateIn1: 'Mate en 1',
  mateIn2: 'Mate en 2',
  mateIn3: 'Mate en 3',
  mate: 'Mate',
  fork: 'Ataque doble',
  pin: 'Clavada',
  skewer: 'Enfilada',
  hangingPiece: 'Pieza colgada',
  discoveredAttack: 'Ataque a la descubierta',
  doubleCheck: 'Jaque doble',
  backRankMate: 'Mate del pasillo',
  sacrifice: 'Sacrificio',
  deflection: 'Desviación',
  attraction: 'Atracción',
  trappedPiece: 'Pieza atrapada',
  promotion: 'Coronación',
  advancedPawn: 'Peón avanzado',
  endgame: 'Final',
  middlegame: 'Medio juego',
  opening: 'Apertura',
  defensiveMove: 'Jugada defensiva',
  quietMove: 'Jugada tranquila',
  zugzwang: 'Zugzwang',
  kingsideAttack: 'Ataque al rey',
  rookEndgame: 'Final de torres',
  pawnEndgame: 'Final de peones',
  intermezzo: 'Jugada intermedia',
  clearance: 'Despeje',
  interference: 'Interferencia',
  xRayAttack: 'Rayos X',
  capturingDefender: 'Eliminar al defensor',
  exposedKing: 'Rey expuesto',
  smotheredMate: 'Mate de la coz',
}

export const themeName = (t: string) => THEME_NAMES[t] ?? t
