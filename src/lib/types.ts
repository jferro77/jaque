import type { Color } from './chess.ts'

/** Tipos de datos sin dependencias (usables desde scripts de Node). */

/** Partida importada de Lichess o Chess.com (solo local). */
export interface ImportedGame {
  /** `lichess:<id>`, `chesscom:<id>` o `jaque:<id>` (partida contra el entrenador, NEW-001) */
  id: string
  source: 'lichess' | 'chesscom' | 'jaque'
  playedAt: number
  speed: string
  white: string
  black: string
  whiteRating?: number
  blackRating?: number
  userColor: Color
  result: '1-0' | '0-1' | '1/2-1/2' | '*'
  eco?: string
  opening?: string
  /** Jugadas en SAN inglesa. */
  moves: string[]
  /** Segundos restantes tras cada media jugada (si la fuente los da). */
  clocks?: number[]
  /** Tiempo inicial e incremento (s). */
  initialTime?: number
  increment?: number
  /** Cómo terminó: 'mate', 'resign', 'timeout', 'draw'… */
  termination?: string
  /** Partida contra el entrenador jugada con ayudas: no cuenta para estimar tu nivel. */
  practice?: boolean
}

/** Puzzle creado a partir de un error propio (error grave u oportunidad perdida). Se sincroniza. */
export interface MistakePuzzle {
  /** `<gameId>#<ply>` */
  id: string
  gameId: string
  ply: number
  /** Posición antes del error: juega el usuario. */
  fen: string
  color: Color
  /** Mejor jugada (UCI) y su línea. */
  best: string
  bestPv: string[]
  /** Lo que se jugó en la partida. */
  played: string
  cls: 'blunder' | 'miss' | 'mistake'
  themes: string[]
  phase: string
  createdAt: number
}
