import Icon from '../../ui/Icon'
import { useCallback, useEffect, useRef, useState } from 'react'
import { selectPuzzle, type Puzzle } from '../../lib/puzzles'
import { answer, currentIndex, end, isOver, RUN_MODES, skip, startRating, startRun, targetRating, timeLeft, type RunMode, type RunState } from '../../lib/rush'
import { getProfile } from '../../lib/db'
import { isProvisional } from '../../lib/glicko'
import { PUZZLE_OFFSET } from '../../lib/placement'
import { loadStrength } from '../plan/level'
import { runXp } from '../../lib/xp'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { bandsByDistance, loadBand, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import Notice from '../../ui/Notice'
import Coach from '../../ui/Coach'
import { GlyphTile, HeroCard } from '../../ui/kit'
import { pillarSoft as soft } from '../lessons/look'
import type { IconName } from '../../ui/Icon'
import { saveRun, useGami } from './store'
import SessionEnd from './SessionEnd'
import RichIcon from '../../ui/RichIcon'
import { bestComboOf, newSessionId } from '../../lib/session'
import { t } from '../../i18n'

const TACTICS = 'var(--color-tactics)'
/** Nivel desde el que se ve «A ciegas» (NEW-007). */
const BLIND_FROM = 3
const RUN_ICON: Record<RunMode, IconName> = { rush3: 'bolt', rush5: 'clock', survival: 'heart', streak: 'diamond' }

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Tu rating de puzzles para ajustar los retos (M-12): el de puzzles si ya es fiable (o se sembró con la prueba),
 * si no el de tus partidas (+200, como los puzzles de Lichess); sin datos, nada (se empieza en el mínimo del modo).
 */
async function runBaseRating(): Promise<number | undefined> {
  const p = await getProfile()
  if (!isProvisional(p.puzzle) || p.seed) return p.puzzle.rating
  const s = await loadStrength()
  return s ? s.rating + PUZZLE_OFFSET : undefined
}

async function pickPuzzle(target: number, used: Set<string>): Promise<Puzzle | undefined> {
  for (const b of await bandsByDistance(target)) {
    const p = selectPuzzle(await loadBand(b.file), { rating: target, exclude: used, window: 60 })
    if (p) return p
  }
  return undefined
}

/** Contrarreloj (3/5 min), Supervivencia y Sin fallos. No cambian el rating de puzzles. */
export default function PuzzleRun({ initialMode, level = 1, onBlind }: { initialMode?: RunMode; level?: number; onBlind?: () => void }) {
  const g = useGami()
  const [mode, setMode] = useState<RunMode | null>(initialMode ?? null)
  const [run, setRun] = useState<RunState | null>(null)
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [played, setPlayed] = useState<{ p: Puzzle; ok: boolean | null }[]>([])
  const [now, setNow] = useState(0)
  const [record, setRecord] = useState<{ best: number; xp: number; id: string } | null>(null)
  const used = useRef(new Set<string>())
  /** Rating desde el que empiezan los retos (M-12). */
  const base = useRef<number | undefined>(undefined)
  const [baseShown, setBaseShown] = useState<number | undefined>(undefined)
  useEffect(() => {
    runBaseRating().then(
      (r) => {
        base.current = r
        setBaseShown(r)
      },
      () => {},
    )
  }, [])
  const saved = useRef(false)
  const runRef = useRef<RunState | null>(null)
  useEffect(() => {
    runRef.current = run
  }, [run])

  const [loadError, setLoadError] = useState(false)
  const loadNext = useCallback(async (s: RunState) => {
    setPuzzle(null)
    setLoadError(false)
    let p: Puzzle | undefined
    try {
      p = await pickPuzzle(targetRating(s.mode, currentIndex(s), base.current), used.current)
    } catch (e) {
      console.error('[jaque] Retos:', e)
      setLoadError(true)
      return
    }
    if (!p) {
      setRun((r) => r && end(r, Date.now()))
      return
    }
    used.current.add(p.id)
    setPuzzle(p)
  }, [])

  const start = useCallback(
    (m: RunMode) => {
      const s = startRun(m, Date.now())
      used.current = new Set()
      saved.current = false
      setMode(m)
      setRecord(null)
      setPlayed([])
      setRun(s)
      loadNext(s)
    },
    [loadNext],
  )

  // Reloj
  useEffect(() => {
    if (!run || run.endedAt !== undefined) return
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      const r = runRef.current
      if (r && r.endedAt === undefined && isOver(r, n)) setRun(end(r, n))
    }, 200)
    return () => clearInterval(t)
  }, [run])

  // Fin: se guarda una vez
  useEffect(() => {
    if (!run || run.endedAt === undefined || saved.current || !g) return
    saved.current = true
    const prevBest = g.best[run.mode]
    const xp = runXp(run.mode === 'streak' ? 'streak' : 'rush', run.score)
    saveRun(run, xp).then(() => setRecord({ best: prevBest, xp, id: newSessionId() }))
  }, [run, g])

  function onDone(ok: boolean) {
    const r = runRef.current
    if (!r || !puzzle || r.endedAt !== undefined) return
    const n = Date.now()
    const next = answer(r, ok, n)
    if (next.results.length > r.results.length) setPlayed((p) => [...p, { p: puzzle, ok }])
    setRun(next)
    if (next.endedAt === undefined) window.setTimeout(() => loadNext(next), ok ? 250 : 700)
  }

  function onSkip() {
    if (!run || !puzzle) return
    const next = skip(run, Date.now())
    if (next === run) return
    setPlayed((p) => [...p, { p: puzzle, ok: null }])
    setRun(next)
    loadNext(next)
  }

  if (!run) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Coach mood="anima" size={64} />
          <div>
            <h1 className="page-title">{t('Retos')}</h1>
            <p className="text-sm font-semibold text-gray-400">{t('Sube la dificultad. Bate tu récord.')}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2" data-tour="run-modes">
          {(Object.keys(RUN_MODES) as RunMode[]).map((m, i) => (
            <button
              key={m}
              className="relative flex animate-rise items-center gap-4 overflow-hidden rounded-[var(--radius-card)] border-2 border-gray-700 bg-gray-800 p-4 text-left shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
              style={{ animationDelay: `${i * 60}ms`, ...(m === mode ? { borderColor: TACTICS } : {}) }}
              onClick={() => start(m)}
            >
              <GlyphTile icon={RUN_ICON[m]} color={TACTICS} size={52} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold">{RUN_MODES[m].name}</span>
                <span className="block text-sm text-gray-400">{RUN_MODES[m].description}</span>
                <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-bold" style={{ background: soft(TACTICS, 14) }}>
                  {t('Desde {rating}', { rating: startRating(m, baseShown) })}
                </span>
              </span>
              <span className="text-center">
                <Icon name="trophy" size={18} className="mx-auto text-flame" />
                <span className="figure block text-2xl leading-none">{g?.best[m] ?? 0}</span>
              </span>
            </button>
          ))}
          {/* NEW-007: cuarto modo, desde N3. */}
          {level >= BLIND_FROM && onBlind && (
            <button
              className="relative flex animate-rise items-center gap-4 overflow-hidden rounded-[var(--radius-card)] border-2 border-gray-700 bg-gray-800 p-4 text-left shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
              style={{ animationDelay: '240ms' }}
              onClick={onBlind}
            >
              <GlyphTile icon="eye" color="var(--color-calc)" size={52} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold">{t('A ciegas')}</span>
                <span className="block text-sm text-gray-400">{t('Calcula sin mover las piezas. Rating propio.')}</span>
              </span>
              <Icon name="next" size={22} className="text-gray-400" />
            </button>
          )}
        </div>
      </div>
    )
  }

  // Diversión F8: el final del reto es la pantalla de fin común (récord dentro).
  if (run.endedAt !== undefined && record && played.some((x) => x.ok !== null)) {
    const answered = played.filter((x) => x.ok !== null).map((x) => !!x.ok)
    const newRecord = run.score > record.best
    return (
      <SessionEnd
        result={{ kind: 'rush', total: answered.length, firstTry: answered.filter(Boolean).length, bestCombo: bestComboOf(answered), xp: record.xp, id: record.id }}
        primary={{ label: t('Otra vez'), onClick: () => start(run.mode) }}
        actions={[{ label: t('Elegir modo'), onClick: () => setRun(null) }]}
      >
        <div className={`flex items-center justify-center gap-3 rounded-[14px] p-3 ${newRecord ? 'bg-gold/20' : 'bg-gray-900'}`} data-testid="run-record">
          <RichIcon name="trophy" color="var(--color-gold)" size={34} />
          <span className="text-left">
            <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{RUN_MODES[run.mode].name}</span>
            <span className="figure block text-xl leading-tight">
              {newRecord ? t('¡Nuevo récord! (antes {n})', { n: record.best }) : t('{n} puzzles · récord {best}', { n: run.score, best: record.best })}
            </span>
          </span>
        </div>
      </SessionEnd>
    )
  }

  const info = RUN_MODES[run.mode]
  const left = timeLeft(run, Math.max(now, run.startedAt))
  const over = run.endedAt !== undefined
  const lives = info.lives - run.mistakes

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <div>
        {puzzle && !over ? (
          <PuzzleSolver key={puzzle.id} puzzle={puzzle} onDone={onDone} />
        ) : loadError && !over ? (
          <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800">
            <Notice
              compact
              title={PUZZLES_LOAD_ERROR}
              actions={[{ label: t('Reintentar'), primary: true, onClick: () => runRef.current && loadNext(runRef.current) }]}
            >
              {t('Comprueba la conexión e inténtalo de nuevo.')}
            </Notice>
          </div>
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800 text-gray-400">
            {over ? t('Fin: {n} puzzles', { n: run.score }) : t('Cargando…')}
          </div>
        )}
      </div>
      <div className="space-y-4">
        <HeroCard color={TACTICS} icon={RUN_ICON[run.mode]}>
          <p className="eyebrow !text-white/75">{info.name}</p>
          <div className="flex items-end justify-between gap-3">
            <p className="figure text-6xl leading-none text-[#c6f432]">{run.score}</p>
            {left !== null && (
              <p className={`figure flex items-center gap-1.5 text-3xl ${left < 20_000 ? 'animate-pulse text-[#ff8fbd]' : ''}`}>
                <Icon name="clock" size={24} />
                {fmt(left)}
              </p>
            )}
          </div>
          <div className="mt-3 flex items-center gap-1" aria-label={info.lives > 1 ? t('Vidas: {n}', { n: Math.max(0, lives) }) : t('Un fallo y se acaba')}>
            {info.lives > 1 ? (
              Array.from({ length: info.lives }, (_, i) => (
                <span key={i} className={i < lives ? 'text-[#ff4d94]' : 'text-white/25'}>
                  <Icon name="heart" size={22} />
                </span>
              ))
            ) : (
              <span className="text-sm font-semibold text-white/80">{t('Un fallo y se acaba')}</span>
            )}
            {puzzle && !over && <span className="ml-auto rounded-full bg-white/15 px-2.5 py-0.5 text-sm font-bold">{puzzle.rating}</span>}
          </div>
        </HeroCard>
        {played.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {played.map((x, i) => (
              <span
                key={i}
                title={`${x.p.rating}`}
                className={`grid h-7 w-7 place-items-center rounded-full text-gray-900 ${x.ok === null ? 'bg-gray-600' : x.ok ? 'bg-ok' : 'bg-coral'}`}
              >
                <Icon name={x.ok === null ? 'next' : x.ok ? 'check' : 'close'} size={15} />
              </span>
            ))}
          </div>
        )}
        {over && (
          // Reto sin ningún puzzle respondido: sin pantalla de fin (no hay nada que premiar).
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => start(run.mode)}>
              <Icon name="refresh" size={18} />
              {t('Otra vez')}
            </button>
            <button className="btn" onClick={() => setRun(null)}>
              {t('Elegir modo')}
            </button>
          </div>
        )}
        {!over && (
          <div className="flex flex-wrap gap-2">
            {run.skipsLeft > 0 && (
              <button className="btn" onClick={onSkip} disabled={!puzzle}>
                <Icon name="next" size={18} />
                {t('Saltar ({n})', { n: run.skipsLeft })}
              </button>
            )}
            <button className="btn" onClick={() => setRun(end(run, Date.now()))}>
              {t('Terminar')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
