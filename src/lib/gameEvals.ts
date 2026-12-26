import { Chess } from './chessjs.ts'
import { buildReview, countBookPlies, type EngineLine, type GameReview, type PositionEval } from './review.ts'
import type { ImportedGame } from './types.ts'

/**
 * Lo que dijo el motor en cada posición de una partida, en texto compacto: con ello se vuelve a clasificar con reglas nuevas
 * sin usar Stockfish. Solo se guarda en el dispositivo, como los análisis.
 */
export interface GameEvals {
  gameId: string
  /** Formato del texto. */
  v: 1
  /** Jugadas de la partida: si ha cambiado, las evaluaciones no valen. */
  moves: number
  /** Una por posición: «profundidad;línea;línea;!jugada hecha», y cada línea «30 e2e4 e7e5…» o «#3 …». */
  positions: string[]
}

/** En `localStorage`: con qué reglas (`REVIEW_VERSION`) se pusieron al día las partidas guardadas por última vez. */
export const RULES_KEY = 'jaque:review-rules'

/** Jugadas de cada línea que usa la revisión (las de mate, enteras). */
const PV_KEEP = 12
export const trimLine = (l: EngineLine): EngineLine => ({ ...(l.mate !== undefined ? { mate: l.mate } : { cp: l.cp ?? 0 }), pv: l.pv.slice(0, Math.max(PV_KEEP, l.mate !== undefined ? Math.abs(l.mate) * 2 : 0)) })
/** Lo mismo que se guarda: así reclasificar da justo lo que dio el análisis. */
export const trimEval = (e: PositionEval): PositionEval => ({ lines: e.lines.map(trimLine), depth: e.depth, ...(e.played && { played: trimLine(e.played) }) })

const lineText = (l: EngineLine) => [l.mate !== undefined ? `#${l.mate}` : `${l.cp ?? 0}`, ...l.pv].join(' ')
const parseLine = (s: string): EngineLine => {
  const [score, ...pv] = s.split(' ')
  return { ...(score[0] === '#' ? { mate: Number(score.slice(1)) } : { cp: Number(score) }), pv }
}

export function packEvals(gameId: string, evals: PositionEval[]): GameEvals {
  return {
    gameId,
    v: 1,
    moves: evals.length - 1,
    positions: evals.map((e) => [e.depth, ...e.lines.map(lineText), ...(e.played ? [`!${lineText(e.played)}`] : [])].join(';')),
  }
}

export function unpackEvals(stored: GameEvals): PositionEval[] {
  return stored.positions.map((s) => {
    const [depth, ...parts] = s.split(';')
    const played = parts.find((p) => p[0] === '!')
    return { lines: parts.filter((p) => p[0] !== '!').map(parseLine), depth: Number(depth), ...(played && { played: parseLine(played.slice(1)) }) }
  })
}

/** Aplica las reglas de ahora a una partida ya analizada, sin motor. `null` si las evaluaciones no son de esa partida. */
export function reclassify(game: ImportedGame, stored: GameEvals, old: Pick<GameReview, 'depth' | 'deepDepth' | 'deepPlies' | 'analyzedAt'>, bookEpds: Set<string>): GameReview | null {
  if (stored.v !== 1 || stored.positions.length !== stored.moves + 1 || !sameLength(game, stored.moves)) return null
  const moves = game.moves.slice(0, stored.moves)
  const review = buildReview({ ...reviewInput(game), moves, evals: unpackEvals(stored), bookPlies: bookPliesOf(game, moves, bookEpds) }, old.depth, old.analyzedAt)
  return old.deepDepth === undefined ? review : { ...review, deepDepth: old.deepDepth, deepPlies: old.deepPlies }
}

/** Jugadas de teoría; desde otra posición inicial no hay. */
export const bookPliesOf = (game: ImportedGame, moves: string[], bookEpds: Set<string>): number => (game.startFen ? 0 : countBookPlies(moves, bookEpds))

/** Los datos de la partida que usa la revisión. */
export const reviewInput = (game: ImportedGame) => ({
  gameId: game.id,
  ...(game.startFen && { startFen: game.startFen }),
  clocks: game.clocks,
  initialTime: game.initialTime,
  whiteRating: game.whiteRating,
  blackRating: game.blackRating,
  result: game.result,
})

/** El análisis se para en la primera jugada ilegal, si la hay. */
function sameLength(game: ImportedGame, moves: number): boolean {
  if (game.moves.length === moves) return true
  if (game.moves.length < moves) return false
  const chess = new Chess(game.startFen)
  let n = 0
  try {
    for (const san of game.moves) {
      chess.move(san)
      n++
    }
  } catch {
    return n === moves
  }
  return false
}
