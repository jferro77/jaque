import { useEffect, useRef, useState } from 'react'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { bandsByDistance, loadBand, PUZZLES_LOAD_ERROR } from '../puzzles/data'
import Notice from '../../ui/Notice'
import { setSetting } from '../../lib/db'
import { answer, isFinished, nextTarget, placementReport, placementResult, PLACEMENT_QUESTIONS, startPlacement, type PlacementState } from '../../lib/placement'
import curriculum from '../../content/curriculum.json'
import { LESSONS } from '../../content/lessons'
import { EXPRESS_REVIEW } from '../../lib/plan'
import { puzzleStart, selectPuzzle, type Puzzle } from '../../lib/puzzles'
import type { PlacementResult } from './level'
import { XP } from '../../lib/xp'
import { readJson } from '../../lib/storage'
import { award } from '../gamification/store'
import { t } from '../../i18n'
import Icon from '../../ui/Icon'
import { CoachSays, GlyphTile, HeroCard } from '../../ui/kit'
import { LEVEL_LOOK } from './levelLook'

/** Respuestas a medias: se puede salir y retomar la prueba donde estaba. */
const PROGRESS_KEY = 'jaque:placement'
/** Se viene de la introducción, que ya explicó la prueba: se empieza sin la pantalla previa (M-09). */
export const PLACEMENT_NOW_KEY = 'jaque:placement-now'

const available = new Set(LESSONS.map((l) => l.id))
/** Primera lección recomendada: la de tu nivel que trata lo que más fallaste; si no, la primera del nivel. */
function firstLesson(level: number, weakIds: string[]) {
  const ofLevel = curriculum.filter((c) => c.level === level && available.has(c.id))
  return ofLevel.find((c) => c.themes.some((t) => weakIds.includes(t))) ?? ofLevel[0]
}

function savedProgress(): PlacementState | null {
  const s = readJson<PlacementState>(localStorage, PROGRESS_KEY)
  try {
    return s && Array.isArray(s.answers) && s.answers.length > 0 && !isFinished(s) ? s : null
  } catch {
    return null
  }
}

/** Prueba de nivel: 12 puzzles que se adaptan a tus respuestas y estiman tu nivel. */
export default function PlacementTest({ onFinish, onLesson }: { onFinish: () => void; onLesson?: (id: string) => void }) {
  const [resume] = useState(savedProgress)
  const [state, setState] = useState<PlacementState>(() => resume ?? startPlacement())
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const [feedback, setFeedback] = useState<{ solved: boolean; correct?: string; wrong?: WrongMove } | null>(null)
  /** El rival ya ha movido: te toca. */
  const [ready, setReady] = useState(false)
  const [started, setStarted] = useState(() => {
    const now = sessionStorage.getItem(PLACEMENT_NOW_KEY) === '1'
    sessionStorage.removeItem(PLACEMENT_NOW_KEY)
    return now
  })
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
        <div className="flex items-center gap-3">
          <GlyphTile icon="target" color="var(--color-brand)" size={48} />
          <h1 className="page-title">{t('Prueba de nivel')}</h1>
        </div>
        <CoachSays mood="piensa" size={64} title={t('{n} puzzles que se adaptan a ti', { n: PLACEMENT_QUESTIONS })}>
          <p>{t('Mide tu táctica. Puedes dejarla a medias.')}</p>
        </CoachSays>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary min-h-12 px-6 text-base" onClick={() => setStarted(true)}>
            {resume ? t('Continuar (puzzle {n} de {total})', { n: state.answers.length + 1, total: PLACEMENT_QUESTIONS }) : t('Empezar la prueba')}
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
              {t('Empezar de nuevo')}
            </button>
          )}
          <button className="btn min-h-12" onClick={onFinish}>
            {t('Ahora no')}
          </button>
        </div>
      </div>
    )

  if (finished) {
    const r = placementReport(state)
    const lesson = firstLesson(r.level.id, r.weakIds)
    const express = EXPRESS_REVIEW[r.level.id]?.length ?? 0
    return (
      <div className="max-w-xl animate-pop space-y-4" data-testid="placement-result">
        <HeroCard color={(LEVEL_LOOK[r.level.id] ?? LEVEL_LOOK[1]).color} icon={(LEVEL_LOOK[r.level.id] ?? LEVEL_LOOK[1]).icon}>
          <p className="text-sm font-semibold text-white/75">{t('Has resuelto {n} de {total}', { n: r.solved, total: state.answers.length })}</p>
          <h1 className="mt-1 font-display text-[28px] font-bold leading-tight">{t('Tu nivel: {name}', { name: r.level.name })}</h1>
          <p className="figure mt-2 text-5xl leading-none text-[#c6f432]">
            ≈ {r.rating} <span className="text-lg font-semibold text-white/70">± {r.margin}</span>
          </p>
        </HeroCard>
        <CoachSays mood={r.solved * 2 >= state.answers.length ? 'celebra' : 'anima'} size={52}>
          <p>
            {r.low.id === r.high.id
              ? t('Con {n} puzzles el margen es de unos {margin} puntos, y aun así sigues en {level}.', { n: PLACEMENT_QUESTIONS, margin: r.margin, level: r.level.name })
              : t('Estás cerca de una frontera: tu nivel está entre {low} y {high}. Te ponemos en {level}; tus partidas y puzzles lo irán afinando.', { low: r.low.name, high: r.high.name, level: r.level.name })}
          </p>
        </CoachSays>
        {(r.strong.length > 0 || r.weak.length > 0) && (
          <div className="grid gap-2 sm:grid-cols-2">
            {r.strong.length > 0 && (
              <div className="flex items-start gap-3 rounded-[var(--radius-card)] bg-ok-soft p-3 text-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ok text-gray-900" aria-hidden="true"><Icon name="check" size={20} /></span>
                <span>
                  <span className="block font-bold text-ok">{t('Fuerte en')}</span>
                  <span className="text-gray-200">{r.strong.join(', ')}</span>
                </span>
              </div>
            )}
            {r.weak.length > 0 && (
              <div className="flex items-start gap-3 rounded-[var(--radius-card)] bg-coral-soft p-3 text-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral text-white" aria-hidden="true"><Icon name="target" size={20} /></span>
                <span>
                  <span className="block font-bold text-coral">{t('A mejorar')}</span>
                  <span className="text-gray-200">{r.weak.join(', ')}</span>
                </span>
              </div>
            )}
          </div>
        )}
        <p className="text-xs text-gray-400">
          {t('La prueba solo mide táctica. Sirve también como punto de partida de tu rating de puzzles. Puedes cambiar el nivel en los ajustes del plan.')}
        </p>
        {express > 0 && (
          <p className="text-sm text-gray-300">
            {t('Como empiezas en el nivel {level}, tu plan incluirá un repaso exprés de {n} lecciones clave del nivel {prev}, una al día.', { level: r.level.id, n: express, prev: r.level.id - 1 })}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {lesson && onLesson && (
            <button className="btn btn-primary" onClick={() => onLesson(lesson.id)}>
              {t('Empezar: {title}', { title: lesson.title })}
            </button>
          )}
          <button className={`btn ${lesson && onLesson ? '' : 'btn-primary'}`} onClick={onFinish}>
            {t('Ver mi plan')}
          </button>
        </div>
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
          onDone={(solved, correct, wrong) => {
            setFeedback({ solved, correct, wrong })
            // Al acertar pasa solo; al fallar espera para que se vea la jugada correcta.
            if (solved) window.setTimeout(() => next(true), 900)
          }}
        />
      ) : (
        <div className="flex aspect-square items-center justify-center rounded-[14px] bg-gray-800 text-gray-400">
          {loadError ? (
            <Notice compact title={PUZZLES_LOAD_ERROR} actions={[{ label: t('Reintentar'), primary: true, onClick: retry }]}>
              {t('Comprueba la conexión e inténtalo de nuevo.')}
            </Notice>
          ) : (
            t('Cargando…')
          )}
        </div>
      )}
      <div className="space-y-3">
        <p className="font-display text-xl font-bold">
          {t('Puzzle {n} de {total}', { n: state.answers.length + 1, total: PLACEMENT_QUESTIONS })}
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
            ? (puzzleStart(puzzle).userColor === 'white' ? t('Juegan las blancas. Encuentra la mejor jugada.') : t('Juegan las negras. Encuentra la mejor jugada.'))
            : t('Mira la jugada del rival…')}
        </p>
        {feedback && (
          <CoachSays mood={feedback.solved ? 'acierto' : 'corrige'} tone={feedback.solved ? 'ok' : 'bad'} size={48}>
            <p className="font-semibold">{feedback.solved ? t('¡Correcto!') : t('No es la jugada. Era {move}.', { move: feedback.correct ?? '' })}</p>
          </CoachSays>
        )}
        {feedback && !feedback.solved && <WhyWrong move={feedback.wrong ?? null} />}
        <div className="flex flex-wrap gap-2">
          {feedback && !feedback.solved && (
            <button className="btn btn-primary" onClick={() => next(false)}>
              {t('Continuar')}
            </button>
          )}
          <button className="btn" onClick={onFinish} title={t('Puedes retomarla después')}>
            {t('Salir y seguir luego')}
          </button>
        </div>
      </div>
    </div>
  )
}
