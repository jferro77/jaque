import { useEffect, useState } from 'react'
import { DAILY_TIERS, dailyPuzzlePick, tierForLevel, type DailyTier } from '../../lib/dailyPuzzle'
import { currentLevel } from '../plan/level'
import { puzzleStart, solutionText, visibleThemes, type Puzzle } from '../../lib/puzzles'
import { XP } from '../../lib/xp'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { loadBand, loadPuzzleIndex, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import { award, useGamiState } from './store'
import SessionEnd from './SessionEnd'
import { newSessionId, type SessionResult } from '../../lib/session'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import KingChip from '../../ui/KingChip'
import { CoachSays, HeroCard } from '../../ui/kit'
import { locale, t } from '../../i18n'

/** Puzzle del día: el mismo para todos los de tu franja de nivel; un intento cuenta para la XP. */
export default function DailyPuzzle({ onMore }: { onMore?: () => void } = {}) {
  const { data: g, error: gamiError, retry: retryGami } = useGamiState()
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState<boolean | null>(null)
  const [replay, setReplay] = useState(0)
  /** Diversión F8: el intento de hoy acaba en la pantalla de fin común. */
  const [session, setSession] = useState<SessionResult | null>(null)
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
  if (!g) return <p className="text-gray-400">{t('Cargando…')}</p>
  const earlier = g.events.find((e) => e.source === 'daily' && e.day === g.today)
  const done = result !== null || !!earlier
  const solved = result ?? (earlier ? earlier.amount >= XP.daily : null)

  async function onDone(ok: boolean, _correct?: string, wrong?: WrongMove) {
    setWrong(ok ? null : (wrong ?? null))
    if (done) return
    setResult(ok)
    const xp = ok ? XP.daily : 5
    await award('daily', xp, g!.today)
    setSession({ kind: 'daily', total: 1, firstTry: ok ? 1 : 0, bestCombo: ok ? 1 : 0, xp, id: newSessionId() })
  }

  if (session && puzzle && replay === 0)
    return (
      <SessionEnd
        result={session}
        primary={{ label: onMore ? t('Más puzzles') : t('Repetir (sin XP)'), onClick: () => (onMore ? onMore() : setReplay((r) => r + 1)) }}
        actions={onMore ? [{ label: t('Repetir (sin XP)'), onClick: () => setReplay((r) => r + 1) }] : []}
      >
        <div className="space-y-2 text-left">
          {wrong && <WhyWrong move={wrong} />}
          <p className="text-sm">
            {t('Solución:')} <span className="font-mono font-bold">{solutionText(puzzle)}</span>
          </p>
          <p className="text-sm font-semibold text-gray-400">{t('Vuelve mañana para el siguiente.')}</p>
        </div>
      </SessionEnd>
    )

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <div>
        {puzzle ? (
          <PuzzleSolver key={`${puzzle.id}:${replay}`} puzzle={puzzle} onDone={onDone} />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800 text-gray-400">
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
      <div className="space-y-4">
        <HeroCard color="var(--color-tactics)" icon="calendar">
          <h1 className="font-display text-[28px] font-bold leading-tight">{t('Puzzle del día')}</h1>
          <p className="mt-1 text-sm font-semibold text-white/75 first-letter:uppercase">
            {new Date(`${g.today}T12:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold">
            {tier && <span className="rounded-full bg-white/15 px-2.5 py-0.5">{DAILY_TIERS[tier].name}</span>}
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[#c6f432]">+{XP.daily} XP</span>
            <span className="text-white/70">{t('Solo cuenta el primer intento')}</span>
          </p>
        </HeroCard>
        {puzzle && !done && (
          <CoachSays
            mood="piensa"
            title={
              <span className="flex items-center gap-2">
                <KingChip color={puzzleStart(puzzle).userColor} />
                {puzzleStart(puzzle).userColor === 'white' ? t('Juegan las blancas') : t('Juegan las negras')}
              </span>
            }
          />
        )}
        {done && puzzle && (
          <CoachSays
            mood={solved ? 'celebra' : 'anima'}
            tone={solved ? 'ok' : 'bad'}
            title={solved ? t('¡Resuelto! Vuelve mañana para el siguiente.') : t('Hoy no salió. Mañana hay otro.')}
          >
            {wrong && <WhyWrong move={wrong} />}
            <p className="text-sm">
              {t('Solución:')} <span className="font-mono font-bold">{solutionText(puzzle)}</span>
            </p>
            <p className="flex flex-wrap gap-1.5 text-sm">
              <span className="rounded-full bg-tactics px-2.5 py-0.5 font-bold text-gray-900">{puzzle.rating}</span>
              {visibleThemes(puzzle.themes).map((th) => (
                <span key={th} className="rounded-full bg-gray-700 px-2.5 py-0.5 font-semibold">
                  {th}
                </span>
              ))}
            </p>
            <button className="btn" onClick={() => setReplay((r) => r + 1)}>
              <Icon name="refresh" size={18} />
              {t('Repetir (sin XP)')}
            </button>
          </CoachSays>
        )}
      </div>
    </div>
  )
}
