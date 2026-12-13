import { useEffect, useState } from 'react'
import { dailyPuzzlePick } from '../../lib/dailyPuzzle'
import { puzzleStart, solutionText, visibleThemes, type Puzzle } from '../../lib/puzzles'
import { XP } from '../../lib/xp'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { loadBand, loadPuzzleIndex, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import { award, useGamiState } from './store'
import Notice from '../../ui/Notice'

/** Puzzle del día: el mismo para todos; un intento cuenta para la XP. */
export default function DailyPuzzle() {
  const { data: g, error: gamiError, retry: retryGami } = useGamiState()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [replay, setReplay] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const today = g?.today

  useEffect(() => {
    if (!today) return
    ;(async () => {
      const idx = await loadPuzzleIndex()
      const pick = dailyPuzzlePick(today, idx.bands)
      if (!pick) return setError('No hay puzzles disponibles.')
      const band = await loadBand(pick.file)
      setPuzzle(band[pick.index % band.length])
    })().catch((e) => {
      console.error('[jaque] Puzzle del día:', e)
      setError(PUZZLES_LOAD_ERROR)
    })
  }, [today, attempt])

  const retry = () => {
    setError('')
    setAttempt((a) => a + 1)
  }
  if (!g && gamiError) return <Notice title="No se pudo cargar tu progreso" actions={[{ label: 'Reintentar', onClick: retryGami, primary: true }]} />
  if (!g) return <p className="text-gray-400">Cargando…</p>
  const earlier = g.events.find((e) => e.source === 'daily' && e.day === g.today)
  const done = result !== null || !!earlier
  const solved = result ?? (earlier ? earlier.amount >= XP.daily : null)

  async function onDone(ok: boolean) {
    if (done) return
    setResult(ok)
    await award('daily', ok ? XP.daily : 5, g!.today)
  }

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <div>
        {puzzle ? (
          <PuzzleSolver key={`${puzzle.id}:${replay}`} puzzle={puzzle} onDone={onDone} />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-[14px] bg-gray-800 text-gray-400">
            {error === PUZZLES_LOAD_ERROR ? (
              <Notice compact title={error} actions={[{ label: 'Reintentar', primary: true, onClick: retry }]}>
                Comprueba la conexión e inténtalo de nuevo.
              </Notice>
            ) : (
              error || 'Cargando…'
            )}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <div className="card">
          <h1 className="page-title">Puzzle del día</h1>
          <p className="text-sm text-gray-400">
            {new Date(`${g.today}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} · el mismo para todos. Solo cuenta el
            primer intento: {XP.daily} XP si lo resuelves.
          </p>
          {puzzle && <p className="mt-2 font-semibold">Juegan las {puzzleStart(puzzle).userColor === 'white' ? 'blancas' : 'negras'}</p>}
        </div>
        {done && puzzle && (
          <div className="card">
            <p className={solved ? 'text-green-400' : 'text-red-300'}>
              {solved ? '¡Resuelto! Vuelve mañana para el siguiente.' : 'Hoy no salió. Mañana hay otro.'}
            </p>
            <p className="mt-1 text-sm text-gray-300">
              Solución: <span className="font-mono">{solutionText(puzzle)}</span>
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Rating {puzzle.rating} · {visibleThemes(puzzle.themes).join(', ')}
            </p>
            <button className="btn mt-2" onClick={() => setReplay((r) => r + 1)}>
              Repetir (sin XP)
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
