import { useEffect, useState } from 'react'
import { Chess } from 'chess.js'
import { dailyPuzzlePick } from '../../lib/dailyPuzzle'
import { sanToSpanish } from '../../lib/openings'
import { puzzleStart, themeName, type Puzzle } from '../../lib/puzzles'
import { XP } from '../../lib/xp'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { loadBand, loadPuzzleIndex } from '../puzzles/data'
import { award, useGami } from './store'

function solutionSan(p: Puzzle): string {
  const c = new Chess(p.fen)
  const out: string[] = []
  p.moves.forEach((m, i) => {
    const mv = c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] })
    if (i > 0) out.push(sanToSpanish(mv.san))
  })
  return out.join(' ')
}

/** Puzzle del día: el mismo para todos; un intento cuenta para la XP. */
export default function DailyPuzzle() {
  const g = useGami()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [replay, setReplay] = useState(0)
  const today = g?.today

  useEffect(() => {
    if (!today) return
    ;(async () => {
      const idx = await loadPuzzleIndex()
      const pick = dailyPuzzlePick(today, idx.bands)
      if (!pick) return setError('No hay puzzles disponibles.')
      const band = await loadBand(pick.file)
      setPuzzle(band[pick.index % band.length])
    })().catch(() => setError('No se pudo cargar el puzzle (¿sin conexión?).'))
  }, [today])

  if (!g) return null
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
          <div className="flex aspect-square w-full items-center justify-center rounded bg-gray-800 text-gray-400">{error || 'Cargando…'}</div>
        )}
      </div>
      <div className="space-y-3">
        <div className="rounded bg-gray-800 p-3">
          <h2 className="text-xl font-semibold">🧩 Puzzle del día</h2>
          <p className="text-sm text-gray-400">
            {new Date(`${g.today}T12:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} · el mismo para todos. Solo cuenta el
            primer intento: {XP.daily} XP si lo resuelves.
          </p>
          {puzzle && <p className="mt-2 font-semibold">Juegan las {puzzleStart(puzzle).userColor === 'white' ? 'blancas' : 'negras'}</p>}
        </div>
        {done && puzzle && (
          <div className="rounded bg-gray-800 p-3">
            <p className={solved ? 'text-green-400' : 'text-red-300'}>
              {solved ? '¡Resuelto! Vuelve mañana para el siguiente.' : 'Hoy no salió. Mañana hay otro.'}
            </p>
            <p className="mt-1 text-sm text-gray-300">
              Solución: <span className="font-mono">{solutionSan(puzzle)}</span>
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Rating {puzzle.rating} · {puzzle.themes.map(themeName).join(', ')}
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
