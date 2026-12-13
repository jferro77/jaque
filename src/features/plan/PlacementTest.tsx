import { useEffect, useRef, useState } from 'react'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { bandsByDistance, loadBand, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import Notice from '../../ui/Notice'
import { setSetting } from '../../lib/db'
import { answer, isFinished, nextTarget, placementResult, PLACEMENT_QUESTIONS, startPlacement, type PlacementState } from '../../lib/placement'
import { puzzleStart, selectPuzzle, type Puzzle } from '../../lib/puzzles'
import type { PlacementResult } from './level'
import { XP } from '../../lib/xp'
import { readJson } from '../../lib/storage'
import { award } from '../gamification/store'

/** Respuestas a medias: se puede salir y retomar la prueba donde estaba. */
const PROGRESS_KEY = 'jaque:placement'

function savedProgress(): PlacementState | null {
  const s = readJson<PlacementState>(localStorage, PROGRESS_KEY)
  try {
    return s && Array.isArray(s.answers) && s.answers.length > 0 && !isFinished(s) ? s : null
  } catch {
    return null
  }
}

/** Prueba de nivel: 12 puzzles que se adaptan a tus respuestas y estiman tu nivel. */
export default function PlacementTest({ onFinish }: { onFinish: () => void }) {
  const [resume] = useState(savedProgress)
  const [state, setState] = useState<PlacementState>(() => resume ?? startPlacement())
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [feedback, setFeedback] = useState<{ solved: boolean; correct?: string } | null>(null)
  /** El rival ya ha movido: te toca. */
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [attempt, setAttempt] = useState(0)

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
    })().catch((e) => {
      console.error('[jaque] Prueba de nivel:', e)
      if (alive) setLoadError(true)
    })
    return () => {
      alive = false
    }
  }, [state, started, attempt])

  const retry = () => {
    setLoadError(false)
    setAttempt((a) => a + 1)
  }
  const finished = isFinished(state)
  const awarded = useRef(false)
  useEffect(() => {
    if (!finished) return
    localStorage.removeItem(PROGRESS_KEY)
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
        <h1 className="page-title">Prueba de nivel</h1>
        <p className="text-lg text-gray-300">
          {PLACEMENT_QUESTIONS} puzzles que se adaptan a ti. No cuentan para tu rating y puedes dejarla a medias.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary min-h-12 px-6 text-base" onClick={() => setStarted(true)}>
            {resume ? `Continuar (puzzle ${state.answers.length + 1} de ${PLACEMENT_QUESTIONS})` : 'Empezar la prueba'}
          </button>
          {resume && (
            <button
              className="btn min-h-12"
              onClick={() => {
                localStorage.removeItem(PROGRESS_KEY)
                setState(startPlacement())
                setStarted(true)
              }}
            >
              Empezar de nuevo
            </button>
          )}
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

  const next = (solved: boolean) => {
    if (!puzzle) return
    const s = answer(state, puzzle, solved)
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(s))
    setFeedback(null)
    setPuzzle(null)
    setReady(false)
    setState(s)
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,min(520px,calc(100dvh-130px)))_1fr]">
      {puzzle ? (
        <PuzzleSolver
          revealOnFail
          key={puzzle.id}
          puzzle={puzzle}
          onReady={() => setReady(true)}
          onDone={(solved, correct) => {
            setFeedback({ solved, correct })
            // Al acertar pasa solo; al fallar espera para que se vea la jugada correcta.
            if (solved) window.setTimeout(() => next(true), 900)
          }}
        />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-[14px] bg-gray-800 text-gray-400">
          {loadError ? (
            <Notice compact title={PUZZLES_LOAD_ERROR} actions={[{ label: 'Reintentar', primary: true, onClick: retry }]}>
              Comprueba la conexión e inténtalo de nuevo.
            </Notice>
          ) : (
            'Cargando…'
          )}
        </div>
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
          {puzzle && ready
            ? `Juegan las ${puzzleStart(puzzle).userColor === 'white' ? 'blancas' : 'negras'}. Encuentra la mejor jugada.`
            : 'Mira la jugada del rival…'}
        </p>
        {feedback && (
          <p role="status" className={`font-semibold ${feedback.solved ? 'text-ok' : 'text-coral'}`}>
            {feedback.solved ? '¡Correcto!' : `No es la jugada. Era ${feedback.correct}.`}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {feedback && !feedback.solved && (
            <button className="btn btn-primary" onClick={() => next(false)}>
              Continuar
            </button>
          )}
          <button className="btn" onClick={onFinish} title="Puedes retomarla después">
            Salir y seguir luego
          </button>
        </div>
      </div>
    </div>
  )
}
