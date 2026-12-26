import { Chess } from './chessjs.ts'
import type { PlayGoal } from '../content/schema.ts'
import { gameStatus, type Color } from './chess.ts'

/**
 * Prácticas jugables (NEW-002): reglas puras para decidir si el alumno cumple el objetivo de un paso `play`
 * y desde qué posición conviene reintentar. El componente (`lessons/steps/PlayStep.tsx`) juega con `BotGame`.
 */

/** Por qué termina una práctica. */
export type PracticeReason =
  | 'mate'
  | 'decisive'
  | 'promoted'
  | 'held'
  | 'drawn'
  | 'stalemate'
  | 'threefold'
  | 'fifty'
  | 'insufficient'
  | 'mated'
  | 'moves'
  | 'lostWin'
  | 'lost'
  | 'promoHangs'
  | 'resign'

export interface PracticeEnd {
  ok: boolean
  reason: PracticeReason
}

export interface PracticeState {
  goal: PlayGoal
  side: Color
  /** Jugadas del alumno permitidas desde `fens[0]` (ya descontadas las de intentos anteriores). */
  maxMoves?: number
  /** Posiciones desde el inicio del intento (la primera, con el alumno al turno). */
  fens: string[]
  sans: string[]
  /** Evaluación del motor (cp desde el rival, `lineScore`) de la posición `fens[i]`, si la hay. */
  evals: Record<number, number>
  /**
   * Con `win`: ventaja (cp, desde el alumno) tras tu jugada que ya cuenta como ganada (NEW-003, posiciones de
   * medio juego de tus partidas). Sin él, hace falta mate o dejar al rival con el rey solo.
   */
  winAt?: number
}

/** A partir de esta ventaja (cp, desde el alumno) el objetivo de ganar sigue vivo. */
export const KEEP_WIN = 200
/** Con objetivo de tablas, una ventaja del rival de esta cantidad (cp) ya es una posición perdida. */
export const LOST_DRAW = 400
const MATE = 100_000

const letter = (c: Color) => (c === 'white' ? 'w' : 'b')

/** Piezas de un bando (en minúscula) en el FEN. */
function pieces(fen: string, c: Color): string[] {
  const board = fen.split(' ')[0]
  return [...board].filter((ch) => /[a-z]/i.test(ch) && (c === 'white' ? ch === ch.toUpperCase() : ch === ch.toLowerCase())).map((ch) => ch.toLowerCase())
}

/** ¿Puede este bando dar mate todavía? (peón, dama, torre o dos piezas menores). */
export function canStillMate(fen: string, c: Color): boolean {
  const p = pieces(fen, c)
  if (p.some((x) => x === 'p' || x === 'q' || x === 'r')) return true
  return p.filter((x) => x === 'b' || x === 'n').length >= 2
}

/** Rival con el rey solo y tú con dama o torre: ganado sin discusión. */
export function decisive(fen: string, side: Color): boolean {
  const other: Color = side === 'white' ? 'black' : 'white'
  return pieces(fen, other).length === 1 && pieces(fen, side).some((x) => x === 'q' || x === 'r')
}

/** Jugadas del alumno en el intento. */
export function userMoves(s: Pick<PracticeState, 'fens' | 'side'>): number {
  return s.fens.slice(0, -1).filter((f) => f.split(' ')[1] === letter(s.side)).length
}

/** Puntuación desde el alumno de la posición `i` (que el motor evaluó con el rival al turno). */
const userScore = (s: PracticeState, i: number) => (i in s.evals ? -s.evals[i] : undefined)

/** ¿Ha terminado la práctica? null = se sigue jugando. */
export function judgePractice(s: PracticeState): PracticeEnd | null {
  const n = s.fens.length - 1
  const fen = s.fens[n]
  const st = gameStatus(fen, s.fens)
  const mine = fen.split(' ')[1] === letter(s.side)
  const used = userMoves(s)
  if (st.over) {
    if (st.reason === 'checkmate') return st.winner === s.side ? { ok: true, reason: 'mate' } : { ok: false, reason: 'mated' }
    if (s.goal === 'draw') return { ok: true, reason: 'drawn' }
    return { ok: false, reason: st.reason }
  }
  const lastSan = s.sans[n - 1]
  if (s.goal === 'draw') {
    const score = userScore(s, n - (mine ? 1 : 0))
    if (score !== undefined && score <= -LOST_DRAW) return { ok: false, reason: 'lost' }
    const other: Color = s.side === 'white' ? 'black' : 'white'
    if (!canStillMate(fen, other)) return { ok: true, reason: 'held' }
    if (mine && s.maxMoves !== undefined && used >= s.maxMoves) return { ok: true, reason: 'held' }
    return null
  }
  // Tras tu jugada (le toca al rival).
  if (!mine && n > 0) {
    if (s.goal === 'promote' && lastSan?.includes('=')) {
      const sq = /([a-h][1-8])=/.exec(lastSan)?.[1]
      const hangs = new Chess(fen).moves({ verbose: true }).some((m) => m.to === sq)
      return hangs ? { ok: false, reason: 'promoHangs' } : { ok: true, reason: 'promoted' }
    }
    if (s.goal === 'win' && decisive(fen, s.side)) return { ok: true, reason: 'decisive' }
    if (s.goal === 'promote' && !pieces(fen, s.side).includes('p')) return { ok: false, reason: 'lostWin' }
    if (!canStillMate(fen, s.side)) return { ok: false, reason: 'lostWin' }
    if (s.maxMoves !== undefined && used >= s.maxMoves) return { ok: false, reason: 'moves' }
  }
  // La evaluación de tu última jugada llega antes de la respuesta del rival.
  const score = userScore(s, n - (mine ? 1 : 0))
  if (score !== undefined && score < KEEP_WIN) return { ok: false, reason: 'lostWin' }
  if (s.goal === 'win' && s.winAt !== undefined && score !== undefined && score >= s.winAt && n > 0) return { ok: true, reason: 'decisive' }
  return null
}

/** ¿Sigue vivo el objetivo según la puntuación (desde el alumno) tras `done` jugadas suyas? */
function alive(goal: PlayGoal, score: number, done: number, maxMoves?: number): boolean {
  if (goal === 'draw') return score > -LOST_DRAW
  if (score < KEEP_WIN) return false
  // Mate en m (le quedan m jugadas): cabe si no se pasa del máximo.
  if (goal === 'mate' && maxMoves !== undefined && score > MATE / 2) return done + (MATE - score) <= maxMoves
  return true
}

/**
 * Jugada crítica de un intento fallido: la primera del alumno tras la cual el motor ya no ve el objetivo.
 * Devuelve el índice de la posición de antes (con el alumno al turno) o null si no se distingue (se
 * reintenta desde el principio).
 */
export function criticalPly(s: PracticeState): number | null {
  let done = 0
  for (let i = 1; i < s.fens.length; i++) {
    if (s.fens[i - 1].split(' ')[1] !== letter(s.side)) continue
    done++
    const score = userScore(s, i)
    if (score !== undefined && !alive(s.goal, score, done, s.maxMoves)) return i - 1
  }
  return null
}
