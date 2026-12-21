import { useEffect, useRef, useState } from 'react'
import { db, dueCards, getProfile, gradeCard } from '../../lib/db'
import { gradeFromResult, lessonCardId, parseLessonCardId, Rating, type SrsCard } from '../../lib/srs'
import { failXp, XP } from '../../lib/xp'
import { isRescue, recallOrder, tandaSize } from '../../lib/memory'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import type { Puzzle } from '../../lib/puzzles'
import { loadLesson } from '../../content/lessons'
import type { GuessStep, Lesson, PlayStep } from '../../content/schema'
import Notice from '../../ui/Notice'
import Icon from '../../ui/Icon'
import Coach from '../../ui/Coach'
import { ComboBadge, GameButton, RescueTag } from '../../ui/game'
import { juice } from '../../ui/juice'
import { award } from '../gamification/store'
import SessionEnd from '../gamification/SessionEnd'
import Guess from '../lessons/steps/GuessStep'
import Play from '../lessons/steps/PlayStep'
import PuzzleSolver from '../puzzles/PuzzleSolver'
import { findPuzzle } from '../puzzles/data'
import { t } from '../../i18n'

/*
 * Diversión F6 · Repaso como mini-juego: tandas cortas (5–10) de lo que toca recordar hoy, lo que antes se olvida
 * primero. Combo por aciertos seguidos a la primera, reloj opcional (solo informa: nunca da XP) y bonus de «rescate»
 * por acertar lo que estaba a punto de olvidarse. Acaba en la pantalla de fin común.
 * Sustituye al repaso de lecciones (M-05): con `only`, solo los ejercicios de esa lección (reparar una grieta).
 */

export type RecallKind = 'lesson' | 'puzzle'

type Item =
  | { kind: 'lesson'; card: SrsCard; rescue: boolean; lesson: Lesson; step: number; guess: GuessStep | PlayStep }
  | { kind: 'puzzle'; card: SrsCard; rescue: boolean; puzzle: Puzzle }

/** Reloj opcional de la tanda (ajuste local del dispositivo). */
const CLOCK_KEY = 'jaque:recallClock'

async function loadTanda(kinds: RecallKind[], only?: string): Promise<{ items: Item[]; left: number }> {
  const now = Date.now()
  const due = (await Promise.all(kinds.map((k) => dueCards(k)))).flat().filter((c) => !only || c.ref === only)
  const ordered = recallOrder(due, now)
  const size = tandaSize(ordered.length)
  const out: Item[] = []
  const lessons = new Map<string, Lesson | null>()
  let rating: number | undefined
  for (const c of ordered) {
    if (out.length >= size) break
    const rescue = isRescue(c, now)
    if (c.kind === 'lesson') {
      const ref = parseLessonCardId(c.id)
      if (!ref) continue
      if (!lessons.has(ref.lessonId)) lessons.set(ref.lessonId, await loadLesson(ref.lessonId).catch(() => null))
      const lesson = lessons.get(ref.lessonId)
      const s = lesson?.steps[ref.step]
      if (lesson && (s?.type === 'guess' || s?.type === 'play')) out.push({ kind: 'lesson', card: c, rescue, lesson, step: ref.step, guess: s })
    } else if (c.kind === 'puzzle') {
      rating ??= (await getProfile()).puzzle.rating
      const att = await db.puzzleAttempts.where('puzzleId').equals(c.ref).first()
      // Si un puzzle ya no está en los datos (p. ej. tras regenerarlos), se salta.
      const puzzle = await findPuzzle(c.ref, att?.puzzleRating ?? rating).catch(() => undefined)
      if (puzzle) out.push({ kind: 'puzzle', card: c, rescue, puzzle })
    }
  }
  return { items: out, left: Math.max(0, ordered.length - out.length) }
}

const mmss = (ms: number) => {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function RecallRun({
  onExit,
  onLesson,
  only,
  kinds = ['lesson', 'puzzle'],
}: {
  onExit: () => void
  onLesson: (id: string) => void
  /** Solo esta lección (reparar una lección agrietada del mapa). */
  only?: string
  kinds?: RecallKind[]
}) {
  const [round, setRound] = useState(0)
  const [data, setData] = useState<{ items: Item[]; left: number } | null>(null)
  const [error, setError] = useState(false)
  const [k, setK] = useState(0)
  const [done, setDone] = useState(false)
  const [ok, setOk] = useState(0)
  const [combo, setCombo] = useState(0)
  const [best, setBest] = useState(0)
  const [xp, setXp] = useState(0)
  const [rescues, setRescues] = useState(0)
  const [sessionId, setSessionId] = useState(() => newSessionId())
  const [result, setResult] = useState<SessionResult | null>(null)
  const [clock, setClock] = useState(() => localStorage.getItem(CLOCK_KEY) === '1')
  const [elapsed, setElapsed] = useState(0)
  const startedAt = useRef(0)
  const itemStart = useRef(0)
  const kindsKey = kinds.join(',')

  useEffect(() => {
    let alive = true
    loadTanda(kindsKey.split(',') as RecallKind[], only).then(
      (d) => {
        if (!alive) return
        setData(d)
        startedAt.current = Date.now()
        itemStart.current = Date.now()
      },
      () => alive && setError(true),
    )
    return () => {
      alive = false
    }
  }, [only, kindsKey, round])

  // Reloj de la tanda (solo se ve si está activado; nunca cuenta para el XP).
  const running = !!data && data.items.length > 0 && !result
  useEffect(() => {
    if (!running || !clock) return
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt.current), 500)
    return () => window.clearInterval(id)
  }, [running, clock])

  if (error)
    return <Notice title={t('No se pudo cargar el repaso')} actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>{t('Comprueba la conexión e inténtalo de nuevo.')}</Notice>
  if (!data) return <p className="text-gray-400">{t('Preparando tu repaso…')}</p>
  const { items } = data

  if (!items.length)
    return (
      <div className="card animate-pop mx-auto max-w-md space-y-4 text-center" data-testid="recall-empty">
        <div className="flex justify-center">
          <Coach mood="celebra" size={72} />
        </div>
        <h1 className="page-title">{t('Nada que repasar hoy')}</h1>
        <p className="text-gray-300">{t('Lo que aprendes volverá aquí justo cuando empiece a olvidarse.')}</p>
        <GameButton icon="home" onClick={onExit}>
          {t('Volver')}
        </GameButton>
      </div>
    )

  if (result)
    return (
      <SessionEnd
        result={result}
        primary={{ label: t('Volver'), onClick: onExit }}
        actions={
          data.left > 0
            ? [
                {
                  label: t('Otra tanda ({n} más)', { n: data.left }),
                  testId: 'recall-again',
                  onClick: () => {
                    setResult(null)
                    setData(null)
                    setK(0)
                    setDone(false)
                    setOk(0)
                    setCombo(0)
                    setBest(0)
                    setXp(0)
                    setRescues(0)
                    setElapsed(0)
                    setSessionId(newSessionId())
                    setRound((r) => r + 1)
                  },
                },
              ]
            : []
        }
      >
        {clock && <p className="figure text-sm text-gray-300" data-testid="recall-time">{t('Tiempo: {time}', { time: mmss(elapsed) })}</p>}
        <p className="text-sm text-gray-300">{t('Lo que fallaste volverá pronto; lo demás, más adelante.')}</p>
      </SessionEnd>
    )

  const it = items[k]
  const onResult = (first: boolean) => {
    const ms = Date.now() - itemStart.current
    if (first) setOk((n) => n + 1)
    if (first && it.rescue) setRescues((n) => n + 1)
    const c = nextCombo(combo, first)
    setCombo(c)
    setBest((b) => Math.max(b, c))
    if (first) juice(c >= 2 ? 'combo' : 'correct', { combo: c })
    // Diversión F9: un fallo al azar (< 3 s) no da XP, y volver a fallar el mismo ejercicio hoy tampoco.
    const amount = first ? XP.review : failXp(XP.puzzleFailed, ms)
    setXp((x) => x + amount)
    const pay = (ref: string) =>
      void award('review', amount, ref, { oncePerDay: !first }).then((a) => {
        if (a.amount < amount) setXp((x) => x - amount + a.amount)
      })
    if (it.kind === 'lesson') {
      const id = lessonCardId(it.lesson.id, it.step)
      void gradeCard('lesson', id, it.lesson.id, first ? Rating.Good : Rating.Again)
      pay(id)
    } else {
      void gradeCard('puzzle', it.card.id, it.puzzle.id, first ? gradeFromResult({ correct: true, ms }) : Rating.Again)
      pay(it.puzzle.id)
    }
  }
  const next = () => {
    setDone(false)
    itemStart.current = Date.now()
    if (k + 1 >= items.length) {
      if (clock) setElapsed(Date.now() - startedAt.current)
      setResult({ kind: 'review', total: items.length, firstTry: ok, bestCombo: best, xp, id: sessionId, rescues })
    }
    setK(k + 1)
  }
  const footer = (
    <button className={`btn btn-primary min-h-12 w-full rounded-full text-base ${done ? 'animate-pop' : ''}`} disabled={!done} onClick={next} data-testid="recall-next">
      {k === items.length - 1 ? t('Terminar') : t('Siguiente')}
    </button>
  )

  return (
    <div className="space-y-4" data-testid="recall-run">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-400">
            {only ? t('Reparar lección') : t('Tanda de repaso')} · {t('{done} de {total}', { done: k + 1, total: items.length })}
          </p>
          <div className="flex min-h-8 flex-wrap items-center gap-2">
            <ComboBadge combo={combo} />
            {it.rescue && <RescueTag />}
          </div>
          {it.kind === 'lesson' ? (
            <h1 className="text-2xl">
              <button className="text-left hover:underline" onClick={() => onLesson(it.lesson.id)} title={t('Abrir la lección')}>
                {it.lesson.title}
              </button>
            </h1>
          ) : (
            <h1 className="text-2xl">{t('Un puzzle que fallaste')}</h1>
          )}
        </div>
        <button
          className={`btn shrink-0 px-3 ${clock ? 'btn-active' : 'btn-ghost'}`}
          aria-pressed={clock}
          aria-label={t('Reloj')}
          title={t('Reloj (solo informa, no da XP)')}
          onClick={() => {
            localStorage.setItem(CLOCK_KEY, clock ? '0' : '1')
            if (!clock) setElapsed(Date.now() - startedAt.current)
            setClock(!clock)
          }}
          data-testid="recall-clock"
        >
          <Icon name="clock" size={18} />
          {clock && <span className="figure tabular-nums">{mmss(elapsed)}</span>}
        </button>
        <button className="btn btn-ghost shrink-0" onClick={onExit}>
          {t('Salir')}
        </button>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {items.map((x, i) => (
          <span key={i} className={`h-2.5 flex-1 rounded-full ${i < k ? 'bg-ok' : i === k ? 'bg-brand' : x.rescue ? 'bg-ok/30' : 'bg-gray-700'}`} />
        ))}
      </div>
      {it.kind === 'lesson' ? (
        <Exercise key={it.card.id} step={it.guess} onDone={() => setDone(true)} onResult={onResult} footer={footer} />
      ) : (
        <div className="space-y-3">
          <PuzzleSolver
            key={it.card.id}
            puzzle={it.puzzle}
            revealOnFail
            onReady={() => (itemStart.current = Date.now())}
            onDone={(solved) => {
              if (!solved) juice('wrong')
              onResult(solved)
              setDone(true)
            }}
          />
          {footer}
        </div>
      )}
    </div>
  )
}

/** Un ejercicio de lección: «guess» o práctica jugable (que en el repaso no se puede saltar). */
function Exercise({ step, ...p }: { step: GuessStep | PlayStep; onDone: () => void; onResult: (first: boolean) => void; footer: React.ReactNode }) {
  return step.type === 'play' ? <Play step={step} allowSkip={false} {...p} /> : <Guess step={step} {...p} />
}
