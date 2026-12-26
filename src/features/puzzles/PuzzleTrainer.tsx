import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import KingChip from '../../ui/KingChip'
import Icon from '../../ui/Icon'
import Coach from '../../ui/Coach'
import { CoachSays, HeroCard, IconTabs } from '../../ui/kit'
import { pillarSoft as soft } from '../lessons/look'
import EvalPanel from '../engine/EvalPanel'
import { playUci } from '../../lib/chess'
import { db, dueCards, getProfile, gradeCard, recordPuzzleAttempt, seenPuzzleIds, type PuzzleAttempt } from '../../lib/db'
import { lessonForTheme, weakestTheme, type ThemeStat } from '../../lib/learning'
import { LESSONS } from '../../content/lessons'
import ThemePicker from './ThemePicker'
import { checkPuzzleMove, META_THEMES, puzzleStart, selectPuzzle, solutionText, themeName, type Puzzle } from '../../lib/puzzles'
import { isProvisional } from '../../lib/glicko'
import { gradeFromResult, Rating } from '../../lib/srs'
import { bandsByDistance, findPuzzle, loadBand, loadPuzzleIndex, PUZZLES_LOAD_ERROR } from './data'
import Notice from '../../ui/Notice'
import { award } from '../gamification/store'
import { failXp, XP } from '../../lib/xp'
import { seedPuzzleRatingIfNew } from '../plan/level'
import { t } from '../../i18n'
import { coachLine } from '../../lib/coachLines'
import { useHotkeys } from '../../ui/hotkeys'
import { useConfirmMove } from '../../ui/movePrefs'
import { ComboBadge } from '../../ui/game'
import { juice } from '../../ui/juice'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import SessionEnd from '../gamification/SessionEnd'

/** Diversión F5: puzzles por bloque (con contador y pantalla de fin); el plan puede pedir otro número. */
const PUZZLE_BLOCK = 5
const blockSize = (n?: number) => Math.min(10, Math.max(3, Math.round(n ?? PUZZLE_BLOCK)))

/** Bloque en curso: resultados a la primera, combo y XP. */
interface Block {
  id: string
  size: number
  results: boolean[]
  combo: number
  best: number
  xp: number
}
const newBlock = (size: number): Block => ({ id: newSessionId(), size, results: [], combo: 0, best: 0, xp: 0 })

type Status = 'loading' | 'play' | 'solved' | 'failed' | 'empty' | 'error' | 'pick'
/** `history` (MEJ-001): los últimos puzzles; «Repetir» carga uno sin tocar el rating. */
type Mode = 'rated' | 'review' | 'history'
const HISTORY = 50
const PHASES = new Set(['opening', 'middlegame', 'endgame'])
/** Puzzle a repetir desde el historial. */
interface Replay {
  id: string
  rating: number
}
const TACTICS = 'var(--color-tactics)'

interface Run {
  puzzle: Puzzle
  fen: string
  ply: number
  lastMove?: string
  userColor: 'white' | 'black'
}

type Pick = { kind: 'puzzle'; puzzle: Puzzle } | { kind: 'empty' } | { kind: 'error' } | { kind: 'unknownTheme' } | { kind: 'pick' }

async function loadStats() {
  await seedPuzzleRatingIfNew()
  const p = await getProfile()
  return { rating: { rating: p.puzzle.rating, rd: p.puzzle.rd }, due: (await dueCards('puzzle')).length }
}

/** Elige el siguiente puzzle: uno de repaso vencido o uno nuevo cerca de tu rating (y del tema, si hay). */
async function pickPuzzle(mode: Mode, theme: string, replay: Replay | null): Promise<Pick> {
  let puzzle: Puzzle | undefined
  try {
    if (mode === 'history') {
      if (!replay) return { kind: 'pick' }
      puzzle = await findPuzzle(replay.id, replay.rating)
      return puzzle ? { kind: 'puzzle', puzzle } : { kind: 'error' }
    }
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

export default function PuzzleTrainer({
  initialTheme = '',
  initialMode = 'rated',
  onLesson,
  count,
}: {
  initialTheme?: string
  initialMode?: 'rated' | 'review'
  /** Puzzles del bloque (tarea del plan); por defecto `PUZZLE_BLOCK`. */
  count?: number
  /** MEJ-005: abre la lección que enseña el tema del puzzle. */
  onLesson?: (lessonId: string) => void
}) {
  const [themes, setThemes] = useState<[string, number][]>([])
  const [theme, setTheme] = useState(initialTheme)
  const [mode, setMode] = useState<Mode>(initialMode)
  const [rating, setRating] = useState<{ rating: number; rd: number } | null>(null)
  const [delta, setDelta] = useState<number | null>(null)
  const [dueCount, setDueCount] = useState(0)
  const [replay, setReplay] = useState<Replay | null>(null)
  /** MEJ-001 y MEJ-002: últimos intentos y tema más flojo (se recargan al terminar cada puzzle). */
  const [history, setHistory] = useState<PuzzleAttempt[] | null>(null)
  const [weakest, setWeakest] = useState<ThemeStat | null>(null)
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
  const [block, setBlock] = useState<Block>(() => newBlock(blockSize(count)))
  /** Bloque terminado: se enseña la pantalla de fin. */
  const [ended, setEnded] = useState<SessionResult | null>(null)
  const blockDone = block.results.length >= block.size

  /** Apunta el resultado de un puzzle en el bloque (una vez por puzzle). */
  function track(firstTry: boolean, xp: number) {
    setBlock((b) => {
      const combo = nextCombo(b.combo, firstTry)
      return { ...b, results: [...b.results, firstTry], combo, best: Math.max(b.best, combo), xp: b.xp + xp }
    })
  }
  function endBlock() {
    clearTimers()
    setEnded({ kind: mode === 'review' ? 'review' : 'puzzles', total: block.results.length, firstTry: block.results.filter(Boolean).length, bestCombo: block.best, xp: block.xp, id: block.id })
  }
  function newBlockAndNext() {
    setEnded(null)
    setBlock(newBlock(blockSize(count)))
    next()
  }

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
    void db.puzzleAttempts.toArray().then((all) => {
      setWeakest(weakestTheme(all))
      setHistory(all.sort((a, b) => b.at - a.at).slice(0, HISTORY))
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
    if (m === mode && !replay) return
    resetRound()
    if (m !== mode) setBlock(newBlock(blockSize(count)))
    setReplay(null)
    setMode(m)
  }
  function repeat(a: PuzzleAttempt) {
    resetRound()
    setReplay({ id: a.puzzleId, rating: a.puzzleRating })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function changeTheme(t: string) {
    if (mode !== 'rated') {
      resetRound()
      setMode('rated')
      setTheme(t)
      return
    }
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
    void pickPuzzle(mode, theme, replay).then((r) => {
      if (!live) return
      if (r.kind === 'unknownTheme') {
        // Un tema que no existe (enlace viejo o mal escrito) vuelve a Mezcla en vez de decir que no quedan.
        setUnknownTheme(theme)
        setTheme('')
        return
      }
      if (r.kind === 'pick') {
        setRun(null)
        setStatus('pick')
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
  }, [mode, theme, round, replay])

  /** `gaveUp`: ver la solución sin haber jugado nada; cuenta como fallo pero no da XP ni racha. */
  async function finish(solved: boolean, gaveUp = false) {
    if (!run) return
    const xp = gaveUp ? 0 : undefined
    const failAmount = failXp(XP.puzzleFailed, Date.now() - startedAt.current)
    // Repetir desde el historial es práctica libre: ni rating, ni repaso, ni XP.
    if (mode === 'history') return
    // Diversión F5: cuenta para el bloque (a la primera = sin fallo ni pista), con combo y sonido.
    const firstTry = solved && !usedHint.current
    if (firstTry) {
      const c = nextCombo(block.combo, true)
      juice(c >= 2 ? 'combo' : 'correct', { combo: c })
    } else if (!gaveUp) juice('wrong')
    if (mode === 'rated') {
      // Con pista no cuenta como acierto (como en Lichess): baja el rating y el puzzle va al repaso.
      const counts = solved && !usedHint.current
      const before = rating?.rating ?? 0
      const amount = xp ?? (counts ? XP.puzzleSolved : failAmount)
      track(firstTry, amount)
      const p = await recordPuzzleAttempt(run.puzzle, counts)
      setDelta(Math.round(p.puzzle.rating - before))
      award('puzzle', amount, run.puzzle.id)
    } else {
      track(firstTry, xp ?? (solved ? XP.review : failAmount))
      const grade = solved
        ? gradeFromResult({ correct: true, hinted: usedHint.current, ms: Date.now() - startedAt.current })
        : Rating.Again
      await gradeCard('puzzle', `puzzle:${run.puzzle.id}`, run.puzzle.id, grade)
      // Diversión F9: volver a fallar el mismo puzzle hoy no da XP.
      award('review', xp ?? (solved ? XP.review : failAmount), run.puzzle.id, { oncePerDay: !solved })
    }
    refreshStats()
  }

  function onMove(uci: string) {
    if (!run || status !== 'play') return
    const verdict = checkPuzzleMove(run.puzzle, run.ply, uci, run.fen)
    if (verdict === 'wrong') {
      setMessage(coachLine('wrong'))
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
          ? mode === 'history'
            ? t('Resuelto, pero con un error.')
            : t('Resuelto, pero con un error: irá a tu repaso.')
          : usedHint.current && mode === 'rated'
            ? t('Resuelto con pista: cuenta como fallo e irá a tu repaso.')
            : coachLine('correct'),
      )
      if (!failed) finish(true)
      return
    }
    setMessage(coachLine('goOn'))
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
  const confirmMove = useConfirmMove()
  function askHint() {
    usedHint.current = true
    setHint(true)
    if (mode === 'rated') setHintCost(true)
  }
  // MEJ-008: P pista, S solución, Enter siguiente.
  useHotkeys({
    p: status === 'play' && !hint && askHint,
    s: status === 'play' && showSolution,
    enter: finished && (mode === 'history' ? () => changeMode('history') : blockDone ? endBlock : next),
  })

  const mood = !run || status === 'loading' ? 'piensa' : status === 'solved' ? (hintCost ? 'corrige' : 'acierto') : status === 'failed' ? 'corrige' : hint ? 'pista' : wrongMove ? 'corrige' : 'piensa'
  const tone = status === 'solved' && !hintCost ? 'ok' : failed || hintCost ? 'bad' : undefined

  if (ended)
    return (
      <SessionEnd result={ended} primary={{ label: t('Otro bloque'), onClick: newBlockAndNext, testId: 'puzzle-new-block' }} />
    )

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
            confirm={confirmMove && mode === 'rated'}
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
        ) : status === 'pick' ? (
          <div className="hidden aspect-square w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] bg-gray-800 p-6 text-center font-semibold text-gray-300 md:flex">
            <Coach mood="explica" size={88} />
            {t('Elige un puzzle para repetirlo.')}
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
        {mode !== 'history' && (
          <div className="flex items-center gap-2" data-testid="puzzle-block">
            <div className="flex flex-1 gap-1" role="progressbar" aria-label={t('Bloque de puzzles')} aria-valuemin={0} aria-valuemax={block.size} aria-valuenow={block.results.length}>
              {Array.from({ length: block.size }, (_, k) => (
                <span
                  key={k}
                  className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${k < block.results.length ? (block.results[k] ? 'bg-ok' : 'bg-coral') : k === block.results.length ? 'bg-brand' : 'bg-gray-700'}`}
                />
              ))}
            </div>
            <span className="figure text-sm tabular-nums text-gray-300">
              {Math.min(block.results.length + (failed || finished ? 0 : 1), block.size)}/{block.size}
            </span>
            <ComboBadge combo={block.combo} />
          </div>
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
                {run.puzzle.themes
                  .filter((th) => !META_THEMES.has(th))
                  .map((th) => {
                    // MEJ-005: el tema enlaza con la lección que lo enseña (la fase de la partida es demasiado general).
                    const lesson = onLesson && !PHASES.has(th) ? lessonForTheme(LESSONS, th) : null
                    return lesson ? (
                      <button
                        key={th}
                        className="flex min-h-8 items-center gap-1 rounded-full py-0.5 pl-2 pr-2.5 font-semibold transition-transform active:scale-[0.96]"
                        style={{ background: soft(TACTICS, 14), boxShadow: `inset 0 0 0 1.5px ${soft(TACTICS, 45)}` }}
                        onClick={() => onLesson?.(lesson.id)}
                        title={lesson.title}
                        aria-label={t('{theme}: abrir la lección «{lesson}»', { theme: themeName(th), lesson: lesson.title })}
                      >
                        <span style={{ color: TACTICS }} aria-hidden="true">
                          <Icon name="lessons" size={15} />
                        </span>
                        {themeName(th)}
                      </button>
                    ) : (
                      <span key={th} className="rounded-full px-2.5 py-0.5 font-semibold" style={{ background: soft(TACTICS, 14) }}>
                        {themeName(th)}
                      </span>
                    )
                  })}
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
                onClick={askHint}
                aria-keyshortcuts="P"
              >
                <Icon name="bulb" size={18} />
                {t('Pista')}
              </button>
              <button className="btn" onClick={showSolution} aria-keyshortcuts="S">
                <Icon name="eye" size={18} />
                {t('Ver solución')}
              </button>
            </>
          )}
          {finished && (
            <>
              {mode === 'history' ? (
                <button className="btn btn-primary min-h-12 flex-1 text-base sm:flex-none sm:px-8" onClick={() => changeMode('history')}>
                  <Icon name="back" size={18} />
                  {t('Últimos puzzles')}
                </button>
              ) : (
                <button className="btn btn-primary min-h-12 flex-1 text-base sm:flex-none sm:px-8" onClick={blockDone ? endBlock : next} data-testid="puzzle-next">
                  {blockDone ? t('Ver resultado') : t('Siguiente')}
                  <Icon name="arrow" size={18} />
                </button>
              )}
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
            { id: 'history', label: t('Últimos'), icon: 'clock' },
          ]}
          active={mode}
          onPick={changeMode}
          color={TACTICS}
          label={t('Modo')}
        />

        {mode === 'rated' && weakest && weakest.theme !== theme && (
          <WeakestTile stat={weakest} onPick={() => changeTheme(weakest.theme)} />
        )}
        {mode === 'rated' && (
          <div data-tour="puzzle-themes">
            <ThemePicker themes={themes} value={theme} onPick={changeTheme} />
          </div>
        )}
        {mode === 'history' && <HistoryList list={history} current={replay?.id} onRepeat={repeat} />}
      </div>
    </div>
  )
}

/** MEJ-002: botón «Entrenar mi tema más flojo» con su acierto. */
function WeakestTile({ stat, onPick }: { stat: ThemeStat; onPick: () => void }) {
  const pct = Math.round((stat.solved / stat.total) * 100)
  return (
    <button
      className="flex w-full items-center gap-3 rounded-[18px] p-3 text-left transition-transform active:scale-[0.98]"
      style={{ background: soft(TACTICS, 14), boxShadow: `inset 0 0 0 1.5px ${soft(TACTICS, 40)}` }}
      onClick={onPick}
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-gray-900" style={{ background: TACTICS }} aria-hidden="true">
        <Icon name="target" size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">{t('Entrena tu tema más flojo')}</span>
        <span className="block truncate font-display text-lg font-bold">{themeName(stat.theme)}</span>
      </span>
      <span className="figure text-2xl tabular-nums" style={{ color: TACTICS }} aria-label={t('{pct} % de acierto', { pct })}>
        {pct}%
      </span>
    </button>
  )
}

/** MEJ-001: los últimos puzzles (acierto o fallo, rating y tema) con «Repetir». */
function HistoryList({ list, current, onRepeat }: { list: PuzzleAttempt[] | null; current?: string; onRepeat: (a: PuzzleAttempt) => void }) {
  if (!list) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (!list.length)
    return (
      <div className="flex items-center gap-3 rounded-[18px] bg-gray-800 p-4">
        <Coach mood="anima" size={56} />
        <p className="font-semibold text-gray-300">{t('Aún no has hecho puzzles.')}</p>
      </div>
    )
  return (
    <ul className="space-y-1.5" aria-label={t('Últimos puzzles')}>
      {list.map((a) => {
        // El motivo táctico dice más que la fase de la partida («Final»): va primero si lo hay.
        const shown = (a.themes ?? []).filter((th) => !META_THEMES.has(th))
        const theme = shown.find((th) => !PHASES.has(th)) ?? shown[0]
        const on = a.puzzleId === current
        return (
          <li
            key={a.id ?? `${a.puzzleId}:${a.at}`}
            className="flex items-center gap-2.5 rounded-[14px] bg-gray-800 p-2 pl-2.5"
            style={on ? { boxShadow: `inset 0 0 0 2px ${TACTICS}` } : undefined}
          >
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-gray-900 ${a.solved ? 'bg-ok' : 'bg-coral'}`}
              role="img"
              aria-label={a.solved ? t('Resuelto') : t('Fallado')}
            >
              <Icon name={a.solved ? 'check' : 'close'} size={16} />
            </span>
            <span className="figure w-12 shrink-0 tabular-nums">{a.puzzleRating}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-300">{theme ? themeName(theme) : ''}</span>
            <button className="btn min-h-10 shrink-0 px-3 text-sm" onClick={() => onRepeat(a)} aria-label={t('Repetir el puzzle de {rating}', { rating: a.puzzleRating })}>
              <Icon name="refresh" size={16} />
              <span className="hidden min-[400px]:inline">{t('Repetir')}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
