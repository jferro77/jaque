import { Chess } from 'chess.js'
import type { ImportedGame } from './types.ts'
import { buildReview, countBookPlies, type GameReview, type PositionEval } from './review.ts'

/** Evalúa una posición (FEN) con el motor y devuelve sus mejores líneas desde el bando que mueve. */
export type Analyser = (fen: string) => Promise<PositionEval>

export interface AnalyzeOptions {
  bookEpds: Set<string>
  depth: number
  onProgress?: (done: number, total: number) => void
  signal?: AbortSignal
}

/** Analiza todas las posiciones de una partida (una búsqueda por posición) y construye su revisión. */
export async function analyzeGame(game: ImportedGame, analyse: Analyser, opts: AnalyzeOptions): Promise<GameReview> {
  const chess = new Chess()
  const fens = [chess.fen()]
  const moves: string[] = []
  for (const san of game.moves) {
    try {
      chess.move(san)
    } catch {
      break
    }
    moves.push(san)
    fens.push(chess.fen())
  }
  const evals: PositionEval[] = []
  for (let i = 0; i < fens.length; i++) {
    if (opts.signal?.aborted) throw new DOMException('Análisis cancelado', 'AbortError')
    const c = new Chess(fens[i])
    evals.push(c.isGameOver() ? { lines: [], depth: 0 } : await analyse(fens[i]))
    opts.onProgress?.(i + 1, fens.length)
  }
  return buildReview(
    {
      gameId: game.id,
      moves,
      evals,
      bookPlies: countBookPlies(moves, opts.bookEpds),
      clocks: game.clocks,
      initialTime: game.initialTime,
      openingName: game.opening,
      whiteRating: game.whiteRating,
      blackRating: game.blackRating,
      result: game.result,
    },
    opts.depth,
  )
}
