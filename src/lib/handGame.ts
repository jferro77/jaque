import type { Color } from './chess.ts'
import { Chess } from './chessjs.ts'
import { startOf } from './gameKind.ts'
import { speedOfClock, type Clock } from './pace.ts'
import { fingerprint } from './pgnImport.ts'
import type { ImportedGame } from './types.ts'
import { dayKey } from './xp.ts'

/** Partidas jugadas sobre un tablero de verdad y apuntadas a mano, jugada a jugada. Lógica pura. */

export type HandResult = 'win' | 'draw' | 'loss'

export interface HandGame {
  /** SAN inglesa. */
  moves: string[]
  startFen: string
  v960: boolean
  userColor: Color
  /** Nombre del rival; vacío si no se sabe. */
  rival: string
  result: HandResult
  /** `AAAA-MM-DD` */
  day: string
  clock?: Clock
  /** Torneo en el que se jugó. */
  event?: string
}

const other = (c: Color): Color => (c === 'white' ? 'black' : 'white')

/** Posiciones de la partida, con la inicial delante. */
export function positions(start: string, moves: string[]): string[] {
  const c = new Chess(start)
  return [c.fen(), ...moves.map((m) => (c.move(m), c.fen()))]
}

/**
 * Pone la jugada `san` en el lugar `at`. Las que venían detrás se conservan mientras sigan siendo posibles: así se corrige un
 * error al apuntar sin repetir la partida. `lost`: las que ya no encajan y se han quitado.
 */
export function setMove(start: string, moves: string[], at: number, san: string): { moves: string[]; lost: number } {
  const c = new Chess(positions(start, moves.slice(0, at))[at])
  const out = [...moves.slice(0, at), c.move(san).san]
  for (const m of moves.slice(at + 1)) {
    try {
      out.push(c.move(m).san)
    } catch {
      break
    }
  }
  return { moves: out, lost: Math.max(0, moves.length - out.length) }
}

/** Cómo acaba por sí sola (mate, ahogado o sin material); null si el resultado lo tiene que decir quien jugó. */
export function boardResult(fen: string): Color | 'draw' | null {
  const c = new Chess(fen)
  if (c.isCheckmate()) return c.turn() === 'w' ? 'black' : 'white'
  return c.isStalemate() || c.isInsufficientMaterial() ? 'draw' : null
}

/** La partida como una más de «Tus partidas». `old`: la que se está corrigiendo (conserva su id). */
export function handGame(g: HandGame, me: string, old?: ImportedGame, now = Date.now()): ImportedGame {
  const rival = g.rival.trim() || '?'
  const mate = new Chess(positions(g.startFen, g.moves).at(-1)).isCheckmate()
  const winner = g.result === 'draw' ? null : g.result === 'win' ? g.userColor : other(g.userColor)
  return {
    id: old?.id ?? `pgn:${fingerprint([g.startFen, g.day, g.userColor, rival, ...g.moves].join(' '))}`,
    source: 'pgn',
    hand: true,
    // Del mismo día no se sabe la hora: vale la de ahora, y así la última apuntada sale la primera.
    playedAt: old && dayKey(new Date(old.playedAt)) === g.day ? old.playedAt : g.day === dayKey(new Date(now)) ? now : Date.parse(`${g.day}T12:00:00`),
    speed: g.clock ? speedOfClock(g.clock) : '',
    ...(g.clock && { initialTime: g.clock.minutes * 60, increment: g.clock.increment }),
    white: g.userColor === 'white' ? me : rival,
    black: g.userColor === 'white' ? rival : me,
    userColor: g.userColor,
    result: !winner ? '1/2-1/2' : winner === 'white' ? '1-0' : '0-1',
    moves: g.moves,
    ...(mate && { termination: 'mate' }),
    ...startOf(g.startFen, g.v960),
    ...(g.event && { event: g.event }),
  }
}
