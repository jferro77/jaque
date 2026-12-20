import { useEffect, useState } from 'react'
import { dueCards, gradeCard } from '../../lib/db'
import { lessonCardId, parseLessonCardId, Rating } from '../../lib/srs'
import { XP } from '../../lib/xp'
import { loadLesson } from '../../content/lessons'
import type { GuessStep, Lesson, PlayStep } from '../../content/schema'
import Notice from '../../ui/Notice'
import { award } from '../gamification/store'
import Guess from './steps/GuessStep'
import SessionEnd from '../gamification/SessionEnd'
import { ComboBadge } from '../../ui/game'
import { juice } from '../../ui/juice'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import Play from './steps/PlayStep'
import { t } from '../../i18n'

/** Ejercicios por sesión de repaso. */
export const LESSON_REVIEW_MAX = 8

interface Item {
  lesson: Lesson
  step: number
  /** Ejercicio de tablero o práctica jugable (NEW-002). */
  guess: GuessStep | PlayStep
}

/** Ejercicios de lección que tocan hoy (FSRS), los más atrasados primero. */
async function loadDue(only?: string): Promise<Item[]> {
  const cards = (await dueCards('lesson'))
    .filter((c) => !only || c.ref === only)
    .sort((a, b) => a.due - b.due)
    .slice(0, LESSON_REVIEW_MAX)
  const out: Item[] = []
  const cache = new Map<string, Lesson | null>()
  for (const c of cards) {
    const ref = parseLessonCardId(c.id)
    if (!ref) continue
    if (!cache.has(ref.lessonId)) cache.set(ref.lessonId, await loadLesson(ref.lessonId).catch(() => null))
    const lesson = cache.get(ref.lessonId)
    const s = lesson?.steps[ref.step]
    if (lesson && (s?.type === 'guess' || s?.type === 'play')) out.push({ lesson, step: ref.step, guess: s })
  }
  return out
}

/**
 * Repaso de lecciones (M-05): los ejercicios de tablero de lecciones ya hechas vuelven con repetición espaciada,
 * fuera de su lección. Fallo → vuelve pronto; a la primera → se espacia.
 */
export default function LessonReview({ onExit, onLesson, only }: { onExit: () => void; onLesson: (id: string) => void; /** Solo esta lección (reparar una lección agrietada del mapa). */ only?: string }) {
  const [items, setItems] = useState<Item[] | null>(null)
  const [error, setError] = useState(false)
  const [k, setK] = useState(0)
  const [done, setDone] = useState(false)
  const [ok, setOk] = useState(0)
  /** Diversión F5: combo (aciertos seguidos a la primera), XP de la tanda e id de la sesión para la pantalla de fin. */
  const [combo, setCombo] = useState(0)
  const [best, setBest] = useState(0)
  const [xp, setXp] = useState(0)
  const [sessionId] = useState(() => newSessionId())
  const [result, setResult] = useState<SessionResult | null>(null)

  useEffect(() => {
    loadDue(only).then(setItems, () => setError(true))
  }, [only])

  if (error)
    return <Notice title={t('No se pudo cargar el repaso')} actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>{t('Comprueba la conexión e inténtalo de nuevo.')}</Notice>
  if (!items) return <p className="text-gray-400">{t('Preparando tu repaso…')}</p>
  if (k >= items.length) {
    if (!items.length)
      return (
        <div className="card animate-pop mx-auto max-w-md space-y-4 text-center">
          <p className="text-5xl" aria-hidden="true">🧠</p>
          <h1 className="page-title">{t('Nada que repasar hoy')}</h1>
          <p className="text-gray-300">{t('Los ejercicios de tus lecciones volverán aquí cuando toque repasarlos.')}</p>
          <button className="btn btn-primary min-h-12 w-full rounded-full" onClick={onExit}>
            {t('Volver')}
          </button>
        </div>
      )
    const r = result ?? { kind: 'review' as const, total: items.length, firstTry: ok, bestCombo: best, xp, id: sessionId }
    return (
      <SessionEnd result={r} primary={{ label: t('Volver'), onClick: onExit }}>
        <p className="text-sm text-gray-300">{t('Lo que fallaste volverá pronto; lo demás, más adelante.')}</p>
      </SessionEnd>
    )
  }

  const it = items[k]
  const onResult = (first: boolean) => {
    if (first) setOk((n) => n + 1)
    const c = nextCombo(combo, first)
    setCombo(c)
    setBest((b) => Math.max(b, c))
    setXp((x) => x + (first ? XP.review : XP.puzzleFailed))
    // El ejercicio ya avisó de sus fallos; aquí solo suena el acierto (con el tono del combo).
    if (first) juice(c >= 2 ? 'combo' : 'correct', { combo: c })
    void gradeCard('lesson', lessonCardId(it.lesson.id, it.step), it.lesson.id, first ? Rating.Good : Rating.Again)
    award('review', first ? XP.review : XP.puzzleFailed, lessonCardId(it.lesson.id, it.step))
  }
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">
            {t('Repaso de lecciones')} · {t('{done} de {total}', { done: k + 1, total: items.length })}
          </p>
          <ComboBadge combo={combo} />
          <h1 className="text-2xl">
            <button className="text-left hover:underline" onClick={() => onLesson(it.lesson.id)} title={t('Abrir la lección')}>
              {it.lesson.title}
            </button>
          </h1>
        </div>
        <button className="btn btn-ghost" onClick={onExit}>
          {t('Salir')}
        </button>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {items.map((_, i) => (
          <span key={i} className={`h-2.5 flex-1 rounded-full ${i < k ? 'bg-ok' : i === k ? 'bg-brand' : 'bg-gray-700'}`} />
        ))}
      </div>
      <Exercise
        key={`${it.lesson.id}#${it.step}`}
        step={it.guess}
        onDone={() => setDone(true)}
        onResult={onResult}
        footer={
          <button
            className={`btn btn-primary min-h-12 w-full rounded-full text-base ${done ? 'animate-pop' : ''}`}
            disabled={!done}
            onClick={() => {
              setDone(false)
              if (k + 1 >= items.length) setResult({ kind: 'review', total: items.length, firstTry: ok, bestCombo: best, xp, id: sessionId })
              setK(k + 1)
            }}
          >
            {k === items.length - 1 ? t('Terminar') : t('Siguiente')}
          </button>
        }
      />
    </div>
  )
}

/** Un ejercicio del repaso: «guess» o práctica jugable (que en el repaso no se puede saltar). */
function Exercise({ step, ...p }: { step: GuessStep | PlayStep; onDone: () => void; onResult: (first: boolean) => void; footer: React.ReactNode }) {
  return step.type === 'play' ? <Play step={step} allowSkip={false} {...p} /> : <Guess step={step} {...p} />
}
