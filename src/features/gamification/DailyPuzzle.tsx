import { useEffect, useState } from 'react'
import { DAILY_TIERS, dailyPuzzlePick, tierForLevel, type DailyTier } from '../../lib/dailyPuzzle'
import { currentLevel } from '../plan/level'
import { puzzleStart, solutionText, visibleThemes, type Puzzle } from '../../lib/puzzles'
import { XP } from '../../lib/xp'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { loadBand, loadPuzzleIndex, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import { award, useGamiState } from './store'
import Notice from '../../ui/Notice'
import { locale, t } from '../../i18n'

/** Puzzle del día: el mismo para todos los de tu franja de nivel; un intento cuenta para la XP. */
export default function DailyPuzzle() {
  const { data: g, error: gamiError, retry: retryGami } = useGamiState()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [replay, setReplay] = useState(0)
  const [attempt, setAttempt] = useState(0)
  /** Jugada fallada (A-03): se explica por qué no funciona. */
  const [wrong, setWrong] = useState<WrongMove | null>(null)
  const today = g?.today
  /** M-12: franja según tu nivel. */
  const [tier, setTier] = useState<DailyTier | null>(null)
  useEffect(() => {
    currentLevel().then(
      (l) => setTier(tierForLevel(l.level.id)),
      () => setTier('medium'),
    )
  }, [])

  useEffect(() => {
    if (!today || !tier) return
    ;(async () => {
      const idx = await loadPuzzleIndex()
      const pick = dailyPuzzlePick(today, idx.bands, tier)
      if (!pick) return setError(t('No hay puzzles disponibles.'))
      const band = await loadBand(pick.file)
      setPuzzle(band[pick.index % band.length])
    })().catch((e) => {
      console.error('[jaque] Puzzle del día:', e)
      setError(PUZZLES_LOAD_ERROR)
    })
  }, [today, attempt, tier])

  const retry = () => {
    setError('')
    setAttempt((a) => a + 1)
  }
  if (!g && gamiError) return <Notice title={t('No se pudo cargar tu progreso')} actions={[{ label: t('Reintentar'), onClick: retryGami, primary: true }]} />
  if (!g) return <p className="text-gray-400">{t(t('Cargando…'))}</p>
  const earlier = g.events.find((e) => e.source === 'daily' && e.day === g.today)
  const done = result !== null || !!earlier
  const solved = result ?? (earlier ? earlier.amount >= XP.daily : null)

  async function onDone(ok: boolean, _correct?: string, wrong?: WrongMove) {
    setWrong(ok ? null : (wrong ?? null))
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
              <Notice compact title={error} actions={[{ label: t('Reintentar'), primary: true, onClick: retry }]}>
                {t('Comprueba la conexión e inténtalo de nuevo.')}
              </Notice>
            ) : (
              error || t('Cargando…')
            )}
          </div>
        )}
      </div>
      <div className="space-y-3">
        <div className="card">
          <h1 className="page-title">{t('Puzzle del día')}</h1>
          <p className="text-sm text-gray-400">
            {new Date(`${g.today}T12:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })} · {t('el mismo para todos los de tu nivel')}
            {tier ? ` (${t('franja {name}', { name: DAILY_TIERS[tier].name.toLowerCase() })})` : ''}. {t('Solo cuenta el primer intento: {xp} XP si lo resuelves.', { xp: XP.daily })}
          </p>
          {puzzle && <p className="mt-2 font-semibold">{puzzleStart(puzzle).userColor === 'white' ? t('Juegan las blancas') : t('Juegan las negras')}</p>}
        </div>
        {done && puzzle && (
          <div className="card">
            <p className={solved ? 'text-green-400' : 'text-red-300'}>
              {solved ? t('¡Resuelto! Vuelve mañana para el siguiente.') : t('Hoy no salió. Mañana hay otro.')}
            </p>
            {wrong && <div className="mt-2"><WhyWrong move={wrong} /></div>}
            <p className="mt-1 text-sm text-gray-300">
              {t('Solución:')} <span className="font-mono">{solutionText(puzzle)}</span>
            </p>
            <p className="mt-1 text-sm text-gray-400">
              {t('Rating')} {puzzle.rating} · {visibleThemes(puzzle.themes).join(', ')}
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
