// Lógica pura para filtrar la base de puzzles de Lichess (CC0).
// Formato CSV: PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags

import { Chess } from 'chess.js'
import { positionKey } from '../../src/lib/chess.ts'

export interface Puzzle {
  id: string
  fen: string
  moves: string
  rating: number
  rd: number
  popularity: number
  plays: number
  themes: string[]
}

/** Tupla compacta que se escribe en public/data/puzzles: [id, fen, jugadas UCI, rating, temas]. */
export type PuzzleTuple = [string, string, string, number, string]

export function parsePuzzleRow(line: string): Puzzle | null {
  const c = line.split(',')
  if (c.length < 8 || c[0] === 'PuzzleId') return null
  const rating = Number(c[3])
  const rd = Number(c[4])
  const popularity = Number(c[5])
  const plays = Number(c[6])
  if (![rating, rd, popularity, plays].every(Number.isFinite)) return null
  return {
    id: c[0],
    fen: c[1],
    moves: c[2],
    rating,
    rd,
    popularity,
    plays,
    themes: c[7] ? c[7].split(' ') : [],
  }
}

export const QUALITY = { maxRd: 90, minPopularity: 80, minPlays: 300 }

/** Puzzles con rating fiable, bien valorados y suficientemente jugados. */
export function isQualityPuzzle(p: Puzzle, q = QUALITY): boolean {
  return p.rd <= q.maxRd && p.popularity >= q.minPopularity && p.plays >= q.minPlays
}

export const BAND_WIDTH = 200
export const MIN_BAND = 400
export const MAX_BAND = 2800

/** Franja de rating (límite inferior) en pasos de 200, acotada a [400, 2800]. */
export function ratingBand(rating: number): number {
  const b = Math.floor(rating / BAND_WIDTH) * BAND_WIDTH
  return Math.min(MAX_BAND, Math.max(MIN_BAND, b))
}

/**
 * Temas que no describen un motivo concreto (longitud, fase, resultado, origen):
 * se conservan en el puzzle pero no se usan para repartir la muestra.
 */
export const META_THEMES = new Set([
  'oneMove', 'short', 'long', 'veryLong',
  'opening', 'middlegame', 'endgame',
  'mate', 'crushing', 'advantage', 'equality',
  'master', 'masterVsMaster', 'superGM', 'playerGames',
])

export function stratifyThemes(p: Puzzle): string[] {
  return p.themes.filter((t) => !META_THEMES.has(t))
}

/** Hash FNV-1a de 32 bits: prioridad determinista para que la muestra sea reproducible. */
export function fnv1a(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

interface Slot {
  h: number
  p: Puzzle
}

/**
 * Muestreo estratificado: guarda en cada cubeta los `k` puzzles con menor hash.
 * El resultado no depende del orden de lectura.
 */
export class StratifiedSampler {
  private buckets = new Map<string, { k: number; slots: Slot[]; maxIdx: number }>()

  offer(key: string, k: number, p: Puzzle, h: number): void {
    let b = this.buckets.get(key)
    if (!b) {
      b = { k, slots: [], maxIdx: -1 }
      this.buckets.set(key, b)
    }
    if (b.slots.length < b.k) {
      b.slots.push({ h, p })
      if (b.maxIdx < 0 || h > b.slots[b.maxIdx].h) b.maxIdx = b.slots.length - 1
      return
    }
    if (h >= b.slots[b.maxIdx].h) return
    b.slots[b.maxIdx] = { h, p }
    let m = 0
    for (let i = 1; i < b.slots.length; i++) if (b.slots[i].h > b.slots[m].h) m = i
    b.maxIdx = m
  }

  /** Une todas las cubetas sin duplicados. */
  result(): Puzzle[] {
    const seen = new Map<string, Puzzle>()
    for (const b of this.buckets.values()) for (const s of b.slots) seen.set(s.p.id, s.p)
    return [...seen.values()]
  }
}

export function toTuple(p: Puzzle): PuzzleTuple {
  return [p.id, p.fen, p.moves, p.rating, p.themes.join(' ')]
}

/**
 * Lichess repite a veces la misma posición con otro id (JQ-005). Deja uno por posición de partida (la que ve el
 * usuario tras la jugada del rival, sin relojes): el de id menor, para que sea reproducible.
 */
export function dedupeByPosition(list: Puzzle[]): Puzzle[] {
  const best = new Map<string, Puzzle>()
  for (const p of list) {
    const chess = new Chess(p.fen)
    const u = p.moves.split(' ')[0]
    chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] })
    const key = positionKey(chess.fen())
    const prev = best.get(key)
    if (!prev || p.id < prev.id) best.set(key, p)
  }
  return [...best.values()]
}
