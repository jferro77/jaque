import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { playUci, uciLineToSan } from '../../lib/chess'
import { sanToSpanish } from '../../lib/openings'
import { checkPuzzleMove, puzzleStart, type Puzzle } from '../../lib/puzzles'

/**
 * Puzzle de la prueba de nivel. Como el de Puzzles, pero avisa cuando el rival ya ha movido (te toca) y,
 * al fallar, enseña en el tablero la jugada correcta.
 */
export default function PlacementSolver({
  puzzle,
  onReady,
  onDone,
}: {
  puzzle: Puzzle
  onReady: () => void
  /** `correct`: la jugada que había que hacer (en español), si se falló. */
  onDone: (solved: boolean, correct?: string) => void
}) {
  const start = puzzleStart(puzzle)
  const [fen, setFen] = useState(puzzle.fen)
  const [last, setLast] = useState<string>()
  const [ply, setPly] = useState(0)
  const [over, setOver] = useState(false)
  const [arrow, setArrow] = useState<string>()
  const done = useRef(false)

  useEffect(() => {
    const t = window.setTimeout(() => {
      setFen(start.fen)
      setLast(start.lastMove)
      setPly(1)
      onReady()
    }, 500)
    return () => clearTimeout(t)
    // El componente se crea de nuevo para cada puzzle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onMove(uci: string) {
    if (done.current || ply === 0) return
    const v = checkPuzzleMove(puzzle, ply, uci, fen)
    const c = new Chess(fen)
    if (v === 'wrong' || !playUci(c, uci)) {
      done.current = true
      setOver(true)
      setArrow(puzzle.moves[ply])
      onDone(false, sanToSpanish(uciLineToSan(fen, [puzzle.moves[ply]])[0]))
      return
    }
    setFen(c.fen())
    setLast(uci)
    if (v === 'solved') {
      done.current = true
      setOver(true)
      onDone(true)
      return
    }
    const reply = puzzle.moves[ply + 1]
    window.setTimeout(() => {
      playUci(c, reply)
      setFen(c.fen())
      setLast(reply)
      setPly(ply + 2)
    }, 350)
  }

  return (
    <Board
      fen={fen}
      orientation={start.userColor}
      movable={ply > 0 && !over ? start.userColor : 'none'}
      lastMove={arrow ? undefined : last}
      arrows={arrow ? [arrow] : undefined}
      onMove={onMove}
    />
  )
}
