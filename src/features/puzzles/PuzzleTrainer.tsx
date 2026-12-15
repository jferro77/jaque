import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import KingChip from '../../ui/KingChip'
import Icon from '../../ui/Icon'
import Coach from '../../ui/Coach'
import { CoachSays, HeroCard, IconTabs } from '../../ui/kit'
import { pillarSoft as soft } from '../lessons/look'
import EvalPanel from '../engine/EvalPanel'
import { playUci } from '../../lib/chess'
import { db, dueCards, getProfile, gradeCard, recordPuzzleAttempt, seenPuzzleIds } from '../../lib/db'
import { checkPuzzleMove, META_THEMES, themeMenu, puzzleStart, selectPuzzle, solutionText, themeName, visibleThemes, type Puzzle } from '../../lib/puzzles'
import { isProvisional } from '../../lib/glicko'
import { gradeFromResult, Rating } from '../../lib/srs'
import { bandsByDistance, findPuzzle, loadBand, loadPuzzleIndex, PUZZLES_LOAD_ERROR } from './data'
import Notice from '../../ui/Notice'
import { award } from '../gamification/store'
import { failXp, XP } from '../../lib/xp'
import { seedPuzzleRatingIfNew } from '../plan/level'
import { t } from '../../i18n'

type Status = 'loading' | 'play' | 'solved' | 'failed' | 'empty' | 'error'
type Mode = 'rated' | 'review'
const TACTICS = 'var(--color-tactics)'

interface Run {
  puzzle: Puzzle
  fen: string
  ply: number
  lastMove?: string
  userColor: 'white' | 'black'
}

type Pick = { kind: 'puzzle'; puzzle: Puzzle } | { kind: 'empty' } | { kind: 'error' } | { kind: 'unknownTheme' }

async function loadStats() {
  await seedPuzzleRatingIfNew()
  const p = await getProfile()
  return { rating: { rating: p.puzzle.rating, rd: p.puzzle.rd }, due: (await dueCards('puzzle')).length }
}

/** Elige el siguiente puzzle: uno de repaso vencido o uno nuevo cerca de tu rating (y del tema, si hay). */
async function pickPuzzle(mode: Mode, theme: string): Promise<Pick> {
  let puzzle: Puzzle | undefined
  try {
    await seedPuzzleRatingIfNew()
    const prof = await getProfile()
    if (mode === 'review') {
      // En orden aleatorio; si un puzzle ya no está en los datos (p. ej. tras regenerarlos), se prueba el siguiente.
      const due = [...(await dueCards('puzzle'))].sort(() => Math.random() - 0.5)
      for (const c of due) {
        const att = await db.puzzleAttempts.where('puzzleId').equals(c.ref).first()
        puzzle = await findPuzzle(c.ref, att?.puzzleRating ?? prof.puzzle.rating)
        if (puzzle) break
      }
    } else {
      if (theme && !(await loadPuzzleIndex()).themes[theme]) return { kind: 'unknownTheme' }
      const seen = await seenPuzzleIds()
      for (const b of await bandsByDistance(prof.puzzle.rating)) {
        puzzle = selectPuzzle(await loadBand(b.file), { rating: prof.puzzle.rating, theme: theme || undefined, exclude: seen })
        if (puzzle) break
      }
    }
  } catch (e) {
    console.error('[jaque] Puzzles:', e)
    return { kind: 'error' }
  }
  return puzzle ? { kind: 'puzzle', puzzle } : { kind: 'empty' }
}

export default function PuzzleTrainer({ initialTheme = '', initialMode = 'rated' }: { initialTheme?: string; initialMode?: Mode }) {
  const [themes, setThemes] = useState<[string, number][]>([])
  const [theme, setTheme] = useState(initialTheme)
  const [mode, setMode] = useState<Mode>(initialMode)
  const [rating, setRating] = useState<{ rating: number; rd: number } | null>(null)
  const [delta, setDelta] = useState<number | null>(null)
  const [dueCount, setDueCount] = useState(0)
  const [run, setRun] = useState<Run | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [failed, setFailed] = useState(false)
  const [hint, setHint] = useState(false)
  const [message, setMessage] = useState('')
  /** Último fallo (A-03): por qué no funciona esa jugada. La idea buena solo se cuenta al terminar. */
  const [wrongMove, setWrongMove] = useState<WrongMove | null>(null)
  const [, setTick] = useState(0)
  const [analyse, setAnalyse] = useState(false)
  /** Tema pedido por un enlace que no existe: se avisa y se entrena con Mezcla. */
  const [unknownTheme, setUnknownTheme] = useState<string | null>(null)
  const startedAt = useRef(0)
  const usedHint = useRef(false)
  /** Resuelto con pista en «Con rating»: cuenta como fallo, así que el mensaje no sale en verde. */
  const [hintCost, setHintCost] = useState(false)
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const refreshStats = useCallback(() => {
    void loadStats().then((s) => {
      setRating(s.rating)
      setDueCount(s.due)
    })
  }, [])

  /** Puzzle que toca: cambia con el modo, el tema o al pedir el siguiente (`round`). */
  const [round, setRound] = useState(0)

  /** Deja el tablero listo para cargar otro puzzle. Se llama desde los botones, no desde un efecto. */
  function resetRound() {
    clearTimers()
    setStatus('loading')
    setFailed(false)
    usedHint.current = false
    setHintCost(false)
    setHint(false)
    setMessage('')
    setWrongMove(null)
    setDelta(null)
    setAnalyse(false)
  }
  function next() {
    resetRound()
    setRound((r) => r + 1)
  }
  function changeMode(m: Mode) {
    if (m === mode) return
    resetRound()
    setMode(m)
  }
  function changeTheme(t: string) {
    if (t === theme) return
    resetRound()
    setTheme(t)
  }

  const loadThemes = useCallback(() => {
    loadPuzzleIndex().then(
      (i) => setThemes(Object.entries(i.themes).filter(([t]) => !META_THEMES.has(t)).sort((a, b) => b[1] - a[1])),
      () => {}, // el aviso con «Reintentar» ya sale en el tablero
    )
  }, [])
  useEffect(() => {
    loadThemes()
    refreshStats()
  }, [loadThemes, refreshStats])

  useEffect(() => {
    let live = true
    void pickPuzzle(mode, theme).then((r) => {
      if (!live) return
      if (r.kind === 'unknownTheme') {
        // Un tema que no existe (enlace viejo o mal escrito) vuelve a Mezcla en vez de decir que no quedan.
        setUnknownTheme(theme)
        setTheme('')
        return
      }
      if (r.kind !== 'puzzle') {
        setRun(null)
        setStatus(r.kind)
        return
      }
      const { puzzle } = r
      const s = puzzleStart(puzzle)
      // Se muestra la posición previa y se anima la jugada del rival.
      setRun({ puzzle, fen: puzzle.fen, ply: 0, userColor: s.userColor })
      later(() => {
        setRun({ puzzle, fen: s.fen, ply: 1, lastMove: s.lastMove, userColor: s.userColor })
        setStatus('play')
        startedAt.current = Date.now()
      }, 500)
    })
    return () => {
      live = false
      clearTimers()
    }
  }, [mode, theme, round])

  /** `gaveUp`: ver la solución sin haber jugado nada; cuenta como fallo pero no da XP ni racha. */
  async function finish(solved: boolean, gaveUp = false) {
    if (!run) return
    const xp = gaveUp ? 0 : undefined
    const failAmount = failXp(XP.puzzleFailed, Date.now() - startedAt.current)
    if (mode === 'rated') {
      // Con pista no cuenta como acierto (como en Lichess): baja el rating y el puzzle va al repaso.
      const counts = solved && !usedHint.current
      const before = rating?.rating ?? 0
      const p = await recordPuzzleAttempt(run.puzzle, counts)
      setDelta(Math.round(p.puzzle.rating - before))
      award('puzzle', xp ?? (counts ? XP.puzzleSolved : failAmount), run.puzzle.id)
    } else {
      const grade = solved
        ? gradeFromResult({ correct: true, hinted: usedHint.current, ms: Date.now() - startedAt.current })
        : Rating.Again
      await gradeCard('puzzle', `puzzle:${run.puzzle.id}`, run.puzzle.id, grade)
      award('review', xp ?? (solved ? XP.review : failAmount), run.puzzle.id)
    }
    refreshStats()
  }

  function onMove(uci: string) {
    if (!run || status !== 'play') return
    const verdict = checkPuzzleMove(run.puzzle, run.ply, uci, run.fen)
    if (verdict === 'wrong') {
      setMessage(t('No es la jugada. Inténtalo otra vez.'))
      setWrongMove({ fen: run.fen, wrong: uci, correct: run.puzzle.moves.slice(run.ply) })
      if (!failed) {
        setFailed(true)
        finish(false)
      }
      setTick((t) => t + 1) // re-render: la pieza vuelve a su sitio
      return
    }
    const chess = new Chess(run.fen)
    playUci(chess, uci)
    const afterUser = { ...run, fen: chess.fen(), lastMove: uci }
    setHint(false)
    if (verdict === 'solved') {
      setRun(afterUser)
      setStatus(failed ? 'failed' : 'solved')
      setMessage(
        failed
          ? t('Resuelto, pero con un error: irá a tu repaso.')
          : usedHint.current && mode === 'rated'
            ? t('Resuelto con pista: cuenta como fallo e irá a tu repaso.')
            : t('¡Correcto!'),
      )
      if (!failed) finish(true)
      return
    }
    setMessage(t('¡Bien! Sigue…'))
    setWrongMove(null)
    setRun(afterUser)
    const reply = run.puzzle.moves[run.ply + 1]
    later(() => {
      playUci(chess, reply)
      setRun({ ...afterUser, fen: chess.fen(), lastMove: reply, ply: run.ply + 2 })
    }, 400)
  }

  function showSolution() {
    if (!run || status !== 'play') return
    if (!failed) finish(false, true)
    setFailed(true)
    setStatus('failed')
    setMessage(t('Solución: {moves}', { moves: solutionText(run.puzzle, run.ply) }))
    const chess = new Chess(run.fen)
    const rest = run.puzzle.moves.slice(run.ply)
    rest.forEach((m, i) =>
      later(() => {
        playUci(chess, m)
        setRun((r) => r && { ...r, fen: chess.fen(), lastMove: m, ply: r.ply + 1 })
      }, 600 * (i + 1)),
    )
  }

  const expected = run && status === 'play' ? run.puzzle.moves[run.ply] : undefined
  const finished = status === 'solved' || status === 'failed'

  const mood = !run || status === 'loading' ? 'piensa' : status === 'solved' ? (hintCost ? 'corrige' : 'acierto') : status === 'failed' ? 'corrige' : hint ? 'pista' : wrongMove ? 'corrige' : 'piensa'
  const tone = status === 'solved' && !hintCost ? 'ok' : failed || hintCost ? 'bad' : undefined

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
      <div>
        {run ? (
          <Board
            fen={run.fen}
            orientation={run.userColor}
            movable={status === 'play' ? run.userColor : 'none'}
            lastMove={run.lastMove}
            highlights={hint && expected ? [expected.slice(0, 2)] : undefined}
            onMove={onMove}
          />
        ) : status === 'error' ? (
          <div className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-card)] bg-gray-800">
            <Notice
              compact
              title={PUZZLES_LOAD_ERROR}
              actions={[
                {
                  label: t('Reintentar'),
                  primary: true,
                  onClick: () => {
                    loadThemes()
                    next()
                  },
                },
              ]}
            >
              {t('Comprueba la conexión e inténtalo de nuevo.')}
            </Notice>
          </div>
        ) : (
          <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] bg-gray-800 p-6 text-center font-semibold text-gray-300">
            <Coach mood={status === 'empty' ? 'celebra' : 'piensa'} size={88} />
            {status === 'empty'
              ? mode === 'review'
                ? t('No tienes puzzles pendientes de repaso.')
                : t('No quedan puzzles de este tema.')
              : t('Cargando…')}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {unknownTheme && (
          <p role="status" className="rounded-[14px] bg-coral-soft p-3 text-sm font-semibold text-gray-100">
            {t('No hay ningún tema «{theme}». Te enseñamos puzzles de', { theme: unknownTheme })} <strong>{t('Mezcla')}</strong>{t('; elige otro tema abajo.')}
          </p>
        )}
        {run && (
          <CoachSays
            mood={mood}
            tone={tone}
            title={
              status === 'play' || status === 'loading' ? (
                <span className="flex items-center gap-2">
                  <KingChip color={run.userColor} />
                  {run.userColor === 'white' ? t('Juegan las blancas') : t('Juegan las negras')}
                </span>
              ) : (
                message
              )
            }
          >
            {hint && status === 'play' && (
              <p className="font-semibold text-brand">
                {t('Pista: mueve la pieza marcada.')}{mode === 'rated' && ' ' + t('Este puzzle ya no suma rating.')}
              </p>
            )}
            {message && (status === 'play' || status === 'loading') && (
              <p className={`font-semibold ${wrongMove ? 'text-coral' : 'text-ok'}`}>{message}</p>
            )}
            {wrongMove && <WhyWrong move={wrongMove} showIdea={finished} />}
            {finished && (
              <p className="flex flex-wrap items-center gap-1.5 text-sm">
                <span className="rounded-full px-2.5 py-0.5 font-bold text-gray-900" style={{ background: TACTICS }}>
                  {run.puzzle.rating}
                </span>
                {visibleThemes(run.puzzle.themes).map((th) => (
                  <span key={th} className="rounded-full px-2.5 py-0.5 font-semibold" style={{ background: soft(TACTICS, 14) }}>
                    {th}
                  </span>
                ))}
              </p>
            )}
          </CoachSays>
        )}

        <div className="flex flex-wrap gap-2">
          {status === 'play' && (
            <>
              <button
                className="btn"
                disabled={hint}
                onClick={() => {
                  usedHint.current = true
                  setHint(true)
                  if (mode === 'rated') setHintCost(true)
                }}
              >
                <Icon name="bulb" size={18} />
                {t('Pista')}
              </button>
              <button className="btn" onClick={showSolution}>
                <Icon name="eye" size={18} />
                {t('Ver solución')}
              </button>
            </>
          )}
          {finished && (
            <>
              <button className="btn btn-primary min-h-12 flex-1 text-base sm:flex-none sm:px-8" onClick={next}>
                {t('Siguiente')}
                <Icon name="arrow" size={18} />
              </button>
              <button className="btn" aria-pressed={analyse} onClick={() => setAnalyse(!analyse)}>
                <Icon name="analysis" size={18} />
                {analyse ? t('Ocultar análisis') : t('Analizar')}
              </button>
            </>
          )}
          {status === 'empty' && mode === 'review' && (
            <button className="btn btn-primary" onClick={() => changeMode('rated')}>
              {t('Volver a entrenar')}
            </button>
          )}
        </div>

        {analyse && run && <EvalPanel fen={run.fen} />}

        <HeroCard color={TACTICS} icon="swords">
          <p className="eyebrow !text-white/75">{t('Tu rating de puzzles')}</p>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="figure text-5xl leading-none text-[#c6f432]">{rating ? Math.round(rating.rating) : '…'}</span>
            {delta !== null && (
              <span className={`figure animate-pop text-2xl ${delta >= 0 ? 'text-[#c6f432]' : 'text-[#ff8fbd]'}`}>{delta >= 0 ? `+${delta}` : delta}</span>
            )}
            {rating && isProvisional(rating) && (
              <span className="rounded-full border-2 border-dashed border-white/40 px-2.5 py-0.5 text-xs font-bold text-white/80">{t('provisional')}</span>
            )}
          </p>
          <p className="mt-2 max-w-[30ch] text-xs text-white/70">{t('Escala de puzzles, distinta de tu nivel en partidas.')}</p>
        </HeroCard>

        <IconTabs
          items={[
            { id: 'rated', label: t('Con rating'), icon: 'star' },
            { id: 'review', label: t('Repaso'), icon: 'refresh', badge: dueCount },
          ]}
          active={mode}
          onPick={changeMode}
          color={TACTICS}
          label={t('Modo')}
        />

        {mode === 'rated' && (
          <label className="block">
            <span className="eyebrow">{t('Tema')}</span>
            <select className="input mt-1 w-full" value={theme} onChange={(e) => changeTheme(e.target.value)}>
              <option value="">{t('Mezcla')}</option>
              {themeMenu(themes).map((g) => (
                <optgroup key={g.name} label={g.name}>
                  {g.themes.map(([t]) => (
                    <option key={t} value={t}>
                      {themeName(t)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  )
}
