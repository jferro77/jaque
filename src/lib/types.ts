import type { Color } from './chess.ts'

/** Tipos de datos sin dependencias (usables desde scripts de Node). */

/** Partida importada de Lichess o Chess.com (solo local). */
export interface ImportedGame {
  /** `lichess:<id>`, `chesscom:<id>`, `jaque:<id>` (partida contra el entrenador, NEW-001) o `pgn:<huella>` (pegada) */
  id: string
  source: 'lichess' | 'chesscom' | 'jaque' | 'pgn'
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
  /** Posición inicial (FEN de `startPosition`), solo si no es la de siempre. */
  startFen?: string
  /** 960, con ventaja de piezas o desde otra posición. Qué cuenta en cada sitio: `gameKind.ts`. */
  variant?: 'chess960' | 'odds' | 'position'
  /** Contra un bot de Chess.com o Lichess. */
  bot?: boolean
  /** De qué web es una partida pegada. */
  site?: 'lichess' | 'chesscom'
  /** Jugada en un tablero de verdad y apuntada a mano (`handGame.ts`): sus datos se pueden corregir. */
  hand?: boolean
  /** Torneo en el que se jugó (partidas apuntadas a mano). */
  event?: string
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
