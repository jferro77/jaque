import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { playUci } from '../../lib/chess'
import { checkPuzzleMove, puzzleStart, type Puzzle } from '../../lib/puzzles'

/** Resuelve un único puzzle de Lichess y avisa del resultado (sin rating ni repaso: lo decide el padre). */
export default function PuzzleSolver({ puzzle, onDone }: { puzzle: Puzzle; onDone: (solved: boolean) => void }) {
  const start = puzzleStart(puzzle)
  const [fen, setFen] = useState(puzzle.fen)
  const [last, setLast] = useState<string>()
  const [ply, setPly] = useState(0)
  const [over, setOver] = useState(false)
  const done = useRef(false)

  useEffect(() => {
    done.current = false
    setFen(puzzle.fen)
    setPly(0)
    setLast(undefined)
    const t = window.setTimeout(() => {
      setFen(start.fen)
      setLast(start.lastMove)
      setPly(1)
    }, 500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle.id])

  function onMove(uci: string) {
    if (done.current || ply === 0) return
    const v = checkPuzzleMove(puzzle, ply, uci, fen)
    const c = new Chess(fen)
    if (v === 'wrong' || !playUci(c, uci)) {
      done.current = true
      setOver(true)
      onDone(false)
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

  return <Board fen={fen} orientation={start.userColor} movable={ply > 0 && !over ? start.userColor : 'none'} lastMove={last} onMove={onMove} />
}
