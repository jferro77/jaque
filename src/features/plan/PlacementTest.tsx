import { useEffect, useRef, useState } from 'react'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { bandsByDistance, loadBand } from '../puzzles/data'
import { setSetting } from '../../lib/db'
import { answer, isFinished, nextTarget, placementResult, PLACEMENT_QUESTIONS, startPlacement, type PlacementState } from '../../lib/placement'
import { puzzleStart, selectPuzzle, type Puzzle } from '../../lib/puzzles'
import type { PlacementResult } from './level'
import { XP } from '../../lib/xp'
import { award } from '../gamification/store'

/** Test de colocación: 12 puzzles que se adaptan a tus respuestas y estiman tu nivel. */
export default function PlacementTest({ onFinish }: { onFinish: () => void }) {
  const [state, setState] = useState<PlacementState>(startPlacement)
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [feedback, setFeedback] = useState<boolean | null>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (!started || isFinished(state)) return
    let alive = true
    ;(async () => {
      const target = nextTarget(state)
      const seen = new Set(state.answers.map((a) => a.puzzleId))
      for (const b of await bandsByDistance(target)) {
        // Puzzles cortos y claros: se evitan los muy largos.
        const pool = (await loadBand(b.file)).filter((p) => p.moves.length <= 6)
        const p = selectPuzzle(pool, { rating: target, exclude: seen, window: 75 })
        if (p) {
          if (alive) setPuzzle(p)
          return
        }
      }
    })()
    return () => {
      alive = false
    }
  }, [state, started])

  const finished = isFinished(state)
  const awarded = useRef(false)
  useEffect(() => {
    if (!finished) return
    const r = placementResult(state)
    const res: PlacementResult = { rating: r.rating, level: r.level.id, at: Date.now() }
    setSetting('placement', res)
    if (!awarded.current) {
      awarded.current = true
      award('placement', XP.placement)
    }
  }, [finished, state])

  if (!started)
    return (
      <div className="max-w-2xl space-y-4">
        <h1 className="page-title">Test de colocación</h1>
        <p className="text-lg text-gray-300">
          Resuelve {PLACEMENT_QUESTIONS} puzzles. Cada respuesta ajusta la dificultad del siguiente; al final te proponemos un nivel.
          No cuenta para tu rating de puzzles. Si fallas una jugada, pasamos al siguiente.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary min-h-12 px-6 text-base" onClick={() => setStarted(true)}>
            Empezar el test
          </button>
          <button className="btn min-h-12" onClick={onFinish}>
            Ahora no
          </button>
        </div>
      </div>
    )

  if (finished) {
    const r = placementResult(state)
    const ok = state.answers.filter((a) => a.solved).length
    return (
      <div className="card animate-pop max-w-xl space-y-3">
        <p className="text-gray-400">
          Has resuelto {ok} de {state.answers.length}
        </p>
        <h1 className="page-title">Tu nivel: {r.level.name}</h1>
        <p className="figure text-2xl text-brand">≈ {r.rating}</p>
        <p className="text-sm text-gray-400">Puedes cambiarlo cuando quieras en los ajustes del plan.</p>
        <button className="btn btn-primary" onClick={onFinish}>
          Ver mi plan
        </button>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      {puzzle ? (
        <PuzzleSolver
          key={puzzle.id}
          puzzle={puzzle}
          onDone={(solved) => {
            setFeedback(solved)
            window.setTimeout(() => {
              setFeedback(null)
              setPuzzle(null)
              setState((s) => answer(s, puzzle, solved))
            }, 900)
          }}
        />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-[14px] bg-gray-800 text-gray-400">Cargando…</div>
      )}
      <div className="space-y-3">
        <p className="font-display text-xl font-bold">
          Puzzle {state.answers.length + 1} de {PLACEMENT_QUESTIONS}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: PLACEMENT_QUESTIONS }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i < state.answers.length ? (state.answers[i].solved ? 'bg-ok' : 'bg-coral') : 'bg-gray-700'}`}
            />
          ))}
        </div>
        <p className="text-gray-300">
          {puzzle ? `Juegan las ${puzzleStart(puzzle).userColor === 'white' ? 'blancas' : 'negras'}. ` : ''}Encuentra la mejor jugada.
        </p>
        {feedback !== null && <p role="status" className={`font-semibold ${feedback ? 'text-ok' : 'text-coral'}`}>{feedback ? '¡Correcto!' : 'No era esa.'}</p>}
        <button className="btn" onClick={onFinish}>
          Salir
        </button>
      </div>
    </div>
  )
}
