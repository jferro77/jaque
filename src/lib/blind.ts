import { Chess } from './chessjs.ts'
import { playUci } from './chess'
import { localSan } from './notation'
import { checkPuzzleMove, type Puzzle } from './puzzles'
import { DEFAULT_GLICKO, updateGlicko, type Glicko } from './glicko'

/**
 * Tácticas a ciegas (NEW-007). Lógica pura de los dos modos:
 * - «Ver lejos»: el tablero se queda en la posición inicial del puzzle; la jugada del rival y las primeras jugadas
 *   forzadas de la solución se escriben como texto, y hay que jugar la siguiente sobre la posición imaginada.
 *   Profundidad k = 1…3: k jugadas tuyas (la última la juegas tú), es decir, 2k−1 jugadas en texto.
 * - «Memoria de posición»: una posición se ve unos segundos, se oculta y se contestan preguntas cortas.
 * Rating propio (Glicko-2, el mismo de los puzzles).
 */

export const MAX_K = 3
/** Aciertos seguidos con la misma k para subir. */
export const K_UP_AFTER = 2
/** Segundos que se ve la posición en «Memoria». */
export const MEMORY_SECONDS = 5
/** Puntos de dificultad que añade cada nivel de k al rating del puzzle. */
export const K_BONUS = 150

export interface BlindProgress {
  rating: Glicko
  k: number
  /** Aciertos seguidos con la k actual. */
  streak: number
  solved: number
  played: number
  best: number
}

export const DEFAULT_BLIND: BlindProgress = { rating: DEFAULT_GLICKO, k: 1, streak: 0, solved: 0, played: 0, best: 0 }

/** ¿Sirve el puzzle para profundidad k? (hace falta que la k-ésima jugada tuya exista). */
export const fitsDepth = (p: Puzzle, k: number) => p.moves.length >= 2 * k

/** Rating del puzzle que se busca para tu rating y k (más profundidad, puzzles algo más fáciles). */
export const blindTarget = (rating: number, k: number) => Math.max(400, Math.round(rating - K_BONUS * (k - 1)))

/** Dificultad efectiva (rival de Glicko) de un puzzle a profundidad k. */
export const blindDifficulty = (p: Puzzle, k: number) => p.rating + K_BONUS * (k - 1)

export interface FarSetup {
  /** Posición que se ve (la del puzzle, antes de la jugada del rival). */
  shownFen: string
  /** Posición imaginada, donde se juega. */
  fen: string
  /** Jugadas en texto (SAN local con número), de la del rival a la anterior a la tuya. */
  line: string[]
  /** Índice de la jugada que hay que encontrar en `p.moves`. */
  ply: number
  userColor: 'white' | 'black'
  /** Lo que cambia respecto a la posición vista: piezas que se fueron y piezas que llegaron (tablero fantasma). */
  gone: string[]
  arrived: { square: string; piece: string }[]
}

/** Prepara «Ver lejos» con profundidad k (lanza si el puzzle no llega a esa profundidad). */
export function farSetup(p: Puzzle, k: number): FarSetup {
  if (!fitsDepth(p, k)) throw new Error(`Puzzle ${p.id}: corto para k=${k}`)
  const ply = 2 * k - 1
  const c = new Chess(p.fen)
  const line: string[] = []
  for (let i = 0; i < ply; i++) {
    const n = c.moveNumber()
    const white = c.turn() === 'w'
    const mv = playUci(c, p.moves[i])
    if (!mv) throw new Error(`Puzzle ${p.id}: jugada ilegal`)
    line.push(white ? `${n}.${localSan(mv.san)}` : i === 0 ? `${n}…${localSan(mv.san)}` : localSan(mv.san))
  }
  const before = boardMap(p.fen)
  const after = boardMap(c.fen())
  const gone: string[] = []
  const arrived: { square: string; piece: string }[] = []
  for (const [sq, pc] of before) if (after.get(sq) !== pc) gone.push(sq)
  for (const [sq, pc] of after) if (before.get(sq) !== pc) arrived.push({ square: sq, piece: pc })
  return { shownFen: p.fen, fen: c.fen(), line, ply, userColor: c.turn() === 'w' ? 'white' : 'black', gone, arrived }
}

/** Comprueba tu jugada en la posición imaginada. */
export function checkFar(p: Puzzle, s: FarSetup, uci: string): boolean {
  return checkPuzzleMove(p, s.ply, uci, s.fen) !== 'wrong'
}

/** ¿Es legal la jugada en la posición imaginada? (las ilegales no cuentan como fallo: se avisa). */
export function isLegalIn(fen: string, uci: string): boolean {
  try {
    return !!playUci(new Chess(fen), uci)
  } catch {
    return false
  }
}

/** Nueva k tras un resultado: sube con K_UP_AFTER aciertos seguidos, baja con un fallo. */
export function nextDepth(k: number, streak: number, ok: boolean): { k: number; streak: number } {
  if (!ok) return { k: Math.max(1, k - 1), streak: 0 }
  if (streak + 1 >= K_UP_AFTER && k < MAX_K) return { k: k + 1, streak: 0 }
  return { k, streak: streak + 1 }
}

/** Aplica un resultado (cualquier modo) al progreso «a ciegas». `depthMode`: false en Memoria (no toca k). */
export function applyBlind(b: BlindProgress, difficulty: number, ok: boolean, depthMode = true): BlindProgress {
  const d = depthMode ? nextDepth(b.k, b.streak, ok) : { k: b.k, streak: b.streak }
  const rating = updateGlicko(b.rating, difficulty, ok ? 1 : 0)
  return { ...b, ...d, rating, solved: b.solved + (ok ? 1 : 0), played: b.played + 1, best: Math.max(b.best, Math.round(rating.rating)) }
}

/** Casilla → pieza (`wN`, `bp`…) de una FEN. */
export function boardMap(fen: string): Map<string, string> {
  const out = new Map<string, string>()
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let f = 0
      for (const ch of row) {
        if (/\d/.test(ch)) f += Number(ch)
        else {
          out.set(`${'abcdefgh'[f]}${8 - r}`, `${ch === ch.toUpperCase() ? 'w' : 'b'}${ch.toUpperCase() === 'P' ? 'p' : ch.toUpperCase()}`)
          f++
        }
      }
    })
  return out
}

export type MemoryQuestion =
  | { kind: 'where'; piece: string }
  | { kind: 'what'; square: string; answer: string; options: string[] }

/** Dificultad de una posición de Memoria: más piezas, más difícil. */
export const memoryDifficulty = (fen: string) => 300 + 60 * boardMap(fen).size

/**
 * Tres preguntas: «¿dónde está…?» (piezas únicas, sin peones) y «¿qué hay en…?» (con 4 opciones).
 * Las respuestas de «dónde» se comprueban con `checkWhere` (una pieza única: una sola casilla).
 */
export function memoryQuestions(fen: string, rand: () => number, n = 3): MemoryQuestion[] {
  const board = boardMap(fen)
  const count = new Map<string, number>()
  for (const pc of board.values()) count.set(pc, (count.get(pc) ?? 0) + 1)
  const unique = [...board.entries()].filter(([, pc]) => count.get(pc) === 1 && pc[1] !== 'p' && pc[1] !== 'K')
  const occupied = [...board.entries()].filter(([, pc]) => pc[1] !== 'K')
  const all = ['wQ', 'wR', 'wB', 'wN', 'wp', 'bQ', 'bR', 'bB', 'bN', 'bp']
  const shuffle = <T>(xs: T[]) => xs.map((x) => [rand(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
  const qs: MemoryQuestion[] = []
  const usedSq = new Set<string>()
  for (const [sq, pc] of shuffle(unique)) {
    if (qs.length >= Math.ceil(n / 2)) break
    qs.push({ kind: 'where', piece: pc })
    usedSq.add(sq)
  }
  for (const [sq, pc] of shuffle(occupied)) {
    if (qs.length >= n) break
    if (usedSq.has(sq)) continue
    const wrong = shuffle(all.filter((x) => x !== pc)).slice(0, 3)
    qs.push({ kind: 'what', square: sq, answer: pc, options: shuffle([pc, ...wrong]) })
    usedSq.add(sq)
  }
  return qs
}

export function checkWhere(fen: string, piece: string, square: string): boolean {
  return boardMap(fen).get(square) === piece
}
