import { Chess } from 'chess.js'
import { playUci, type Color } from './chess.ts'
import { openingNameEs } from './openingNames.ts'

/** Tupla tal como está en public/data/openings.json */
export type OpeningTuple = [eco: string, name: string, pgn: string, uci: string, epd: string]

export interface Opening {
  eco: string
  name: string
  pgn: string
  uci: string[]
}

export function parseOpening([eco, name, pgn, uci]: OpeningTuple): Opening {
  return { eco, name, pgn, uci: uci.split(' ') }
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/**
 * Busca por nombre (en español o en inglés) o ECO; todas las palabras deben aparecer.
 * Primero las aperturas cuyo nombre empieza por lo buscado (la familia), luego las líneas más cortas.
 */
export function searchOpenings(list: Opening[], query: string, limit = 30): Opening[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const q = words.join(' ')
  return list
    .map((o) => {
      const es = norm(openingNameEs(o.name))
      const en = norm(o.name)
      const hay = `${norm(o.eco)} ${en} ${es}`
      if (!words.every((w) => hay.includes(w))) return null
      const starts = es.startsWith(q) || en.startsWith(q) || norm(o.eco).startsWith(q) || es.split(': ')[0].includes(q) || en.split(':')[0].includes(q)
      return { o, rank: starts ? 0 : 1 }
    })
    .filter((x): x is { o: Opening; rank: number } => x !== null)
    .sort((a, b) => a.rank - b.rank || a.o.uci.length - b.o.uci.length)
    .slice(0, limit)
    .map((x) => x.o)
}

/** Apertura cuyo prefijo UCI es el más largo contenido en `played`. */
export function identifyOpening(list: Opening[], played: string[]): Opening | undefined {
  let best: Opening | undefined
  for (const o of list) {
    if (o.uci.length > played.length) continue
    if (best && o.uci.length <= best.uci.length) continue
    if (o.uci.every((m, i) => played[i] === m)) best = o
  }
  return best
}

export interface LineStep {
  ply: number
  /** Posición antes de la jugada. */
  fen: string
  uci: string
  san: string
  byUser: boolean
}

export function lineSteps(uci: string[], userColor: Color): LineStep[] {
  const chess = new Chess()
  return uci.map((u, ply) => {
    const fen = chess.fen()
    const byUser = (ply % 2 === 0) === (userColor === 'white')
    const m = playUci(chess, u)
    if (!m) throw new Error(`Jugada ilegal ${u} en ${fen}`)
    return { ply, fen, uci: u, san: m.san, byUser }
  })
}

/** Identificador estable de una línea de repertorio. */
export const lineId = (color: Color, uci: string[]) => `${color[0]}:${uci.join(' ')}`

export const openingCardId = (line: string, ply: number) => `opening:${line}#${ply}`

/** Texto tipo "1. e4 e5 2. Cf3" (con letras de piezas en español). */
export function formatLine(steps: Pick<LineStep, 'san'>[], upTo = steps.length): string {
  return steps
    .slice(0, upTo)
    .map((s, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + sanToSpanish(s.san))
    .join(' ')
}

const PIECE_ES: Record<string, string> = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' }

/** Notación algebraica en español: N→C, B→A, R→T, Q→D, K→R. */
export function sanToSpanish(san: string): string {
  return san.replace(/[NBRQK]/g, (c) => PIECE_ES[c])
}
