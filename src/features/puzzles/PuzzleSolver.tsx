import Icon from '../../ui/Icon'
import { useEffect, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import { playUci, uciLineToSan } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { checkPuzzleMove, puzzleStart, type Puzzle } from '../../lib/puzzles'
import type { WrongMove } from '../engine/WhyWrong'
import { t } from '../../i18n'
import { coachLine } from '../../lib/coachLines'

/**
 * Resuelve un único puzzle de Lichess y avisa del resultado (sin rating ni repaso: lo decide el padre).
 * Lo usan el puzzle del día, la racha de puzzles y la prueba de nivel (`revealOnFail` + `onReady`).
 */
type Props = {
  puzzle: Puzzle
  /**
   * `correct`: la jugada que había que hacer (en español), si se falló; `wrong`: la jugada fallada con la línea
   * buena, para explicar por qué falla (A-03).
   */
  onDone: (solved: boolean, correct?: string, wrong?: WrongMove) => void
  /** El rival ya ha movido: te toca. */
  onReady?: () => void
  /** Al fallar, enseña en el tablero la jugada correcta. */
  revealOnFail?: boolean
}

export default function PuzzleSolver(props: Props) {
  return <Solver key={props.puzzle.id} {...props} />
}

function Solver({
  puzzle,
  onDone,
  onReady,
  revealOnFail = false,
}: Props) {
  const start = puzzleStart(puzzle)
  const [fen, setFen] = useState(puzzle.fen)
  const [last, setLast] = useState<string>()
  const [ply, setPly] = useState(0)
  const [over, setOver] = useState(false)
  const [arrow, setArrow] = useState<string>()
  const [announce, setAnnounce] = useState('')
  /** B-06: «¡Bien, sigue!» visible (no solo para el lector de pantalla) en puzzles de varias jugadas. */
  const [goOn, setGoOn] = useState(0)
  const [goOnText, setGoOnText] = useState('')
  const done = useRef(false)
  const onReadyRef = useRef(onReady)
  useEffect(() => {
    onReadyRef.current = onReady
  })

  // El estado empieza limpio con cada puzzle: el envoltorio de abajo le da `key={puzzle.id}`.
  useEffect(() => {
    const t = window.setTimeout(() => {
      setFen(start.fen)
      setLast(start.lastMove)
      setPly(1)
      onReadyRef.current?.()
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
      const correct = localSan(uciLineToSan(fen, [puzzle.moves[ply]])[0])
      setAnnounce(t('Incorrecto. La jugada era {move}.', { move: correct }))
      const why: WrongMove = { fen, wrong: uci, correct: puzzle.moves.slice(ply) }
      if (revealOnFail) {
        setArrow(puzzle.moves[ply])
        onDone(false, correct, why)
      } else onDone(false, undefined, why)
      return
    }
    setFen(c.fen())
    setLast(uci)
    if (v === 'solved') {
      done.current = true
      setOver(true)
      setAnnounce(t('¡Correcto! Puzzle resuelto.'))
      onDone(true)
      return
    }
    setAnnounce('Bien, sigue.')
    setGoOnText(coachLine('goOn'))
    setGoOn((n) => n + 1)
    const reply = puzzle.moves[ply + 1]
    window.setTimeout(() => {
      playUci(c, reply)
      setFen(c.fen())
      setLast(reply)
      setPly(ply + 2)
    }, 350)
  }

  useEffect(() => {
    if (!goOn) return
    const t = window.setTimeout(() => setGoOn(0), 1600)
    return () => clearTimeout(t)
  }, [goOn])

  return (
    <div className="relative">
      {goOn > 0 && !over && (
        <span
          key={goOn}
          className="pointer-events-none absolute left-1/2 top-3 z-40 -translate-x-1/2 animate-pop whitespace-nowrap rounded-full bg-ok px-4 py-1.5 font-display text-base font-extrabold text-gray-900 shadow-lg"
          aria-hidden="true"
          data-testid="puzzle-go-on"
        >
          <Icon name="check" size={18} className="-mt-0.5 mr-1 inline" />
          {goOnText}
        </span>
      )}
      <Board
      fen={fen}
      orientation={start.userColor}
      movable={ply > 0 && !over ? start.userColor : 'none'}
      lastMove={arrow ? undefined : last}
      arrows={arrow ? [arrow] : undefined}
      onMove={onMove}
      announce={announce}
    />
    </div>
  )
}
