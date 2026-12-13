import { useEffect, useRef, useState } from 'react'
import { db } from '../../lib/db'
import { themeName } from '../../lib/puzzles'
import { loadLesson } from '../../content/lessons'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { lessonXp } from '../../lib/xp'
import { award } from '../gamification/store'
import type { Lesson } from '../../content/schema'
import { PillarTile } from './visual'
import StepView from './steps/StepView'
import { PILLAR_NAMES } from './look'

interface ViewerProps {
  onExit: () => void
  onPractice: (theme: string) => void
}

/** Carga la lección (cada una es un fichero aparte) y la muestra. */
export default function LessonViewer({ lessonId, ...props }: ViewerProps & { lessonId: string }) {
  /** `lesson`: null si no existe; `error`: no se pudo descargar (sin conexión o versión nueva publicada). */
  const [state, setState] = useState<{ id: string; lesson: Lesson | null; error?: boolean } | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    loadLesson(lessonId).then(
      (lesson) => live && setState({ id: lessonId, lesson }),
      (e) => {
        console.error('[jaque] Lección:', e)
        if (live) setState({ id: lessonId, lesson: null, error: true })
      },
    )
    return () => {
      live = false
    }
  }, [lessonId, attempt])
  const retry = () => {
    setState(null)
    setAttempt((a) => a + 1)
  }
  if (!state || state.id !== lessonId) return <p className="text-gray-400">Cargando lección…</p>
  const back = { label: 'Volver a Lecciones', onClick: props.onExit }
  if (state.error)
    return (
      <Notice title="No se pudo cargar la lección" actions={[{ label: 'Reintentar', primary: true, onClick: retry }, back]}>
        Comprueba la conexión e inténtalo de nuevo.
      </Notice>
    )
  if (!state.lesson)
    return (
      <Notice title="Lección no encontrada" icon="lessons" actions={[{ ...back, primary: true }]}>
        Puede que el enlace sea antiguo o esté mal escrito.
      </Notice>
    )
  return <LessonPlayer key={lessonId} lesson={state.lesson} {...props} />
}

function LessonPlayer({ lesson, onExit, onPractice }: ViewerProps & { lesson: Lesson }) {
  const [i, setI] = useState(0)
  const [started, setStarted] = useState(false)
  const [stepDone, setStepDone] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const finished = lesson ? i >= lesson.steps.length : false
  const awarded = useRef(new Set<string>())
  // Quiz de esta lección: ¿acertado a la primera? (solo cuenta el primer intento de cada uno).
  const [quizFirst, setQuizFirst] = useState<Record<number, boolean>>({})
  const quizIdx = lesson.steps.flatMap((s, k) => (s.type === 'quiz' ? [k] : []))
  // Los quiz anteriores a una lección retomada a medias cuentan como acertados.
  const earned = lessonXp(quizIdx.map((k) => quizFirst[k] ?? true))
  const maxXp = lessonXp(quizIdx.map(() => true))

  useEffect(() => {
    if (!lesson) return
    db.lessons.get(lesson.id).then((p) => {
      if (p && !p.completedAt && p.step < lesson.steps.length) setI(p.step)
      if (p && !p.completedAt && p.step > 0) setStarted(true)
    })
  }, [lesson])

  useEffect(() => {
    if (!lesson) return
    db.lessons.get(lesson.id).then(async (p) => {
      await db.lessons.put({
        lessonId: lesson.id,
        step: Math.min(i, lesson.steps.length - 1),
        completedAt: p?.completedAt ?? (finished ? Date.now() : undefined),
        updatedAt: Date.now(),
      })
      // XP solo la primera vez que se completa.
      if (finished && !p?.completedAt && !awarded.current.has(lesson.id)) {
        awarded.current.add(lesson.id)
        award('lesson', earned, lesson.id)
      }
    })
  }, [i, finished, lesson, earned])

  if (!lesson) return <p>Lección no encontrada.</p>
  const step = lesson.steps[i]

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <button
          className="btn btn-ghost -ml-2 px-2"
          onClick={() => (started && !finished && (i > 0 || stepDone) ? setLeaving(true) : onExit())}
          aria-label="Volver a Lecciones"
        >
          <Icon name="back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">
            Nivel {lesson.level} · {PILLAR_NAMES[lesson.pillar]}
          </p>
          <h1 className="text-2xl sm:text-[28px]">{lesson.title}</h1>
        </div>
        {started && !finished && (
          <span className="mt-1 whitespace-nowrap text-sm font-semibold text-gray-400 tabular-nums">
            {i + 1}/{lesson.steps.length}
          </span>
        )}
      </div>
      {leaving && (
        <div className="card animate-pop flex flex-wrap items-center gap-3" role="alertdialog" aria-labelledby="leave-text">
          <p id="leave-text" className="mr-auto font-semibold">
            ¿Lo dejas aquí? Guardamos por qué paso vas.
          </p>
          <button className="btn" onClick={onExit}>
            Salir
          </button>
          <button className="btn btn-primary" autoFocus onClick={() => setLeaving(false)}>
            Seguir con la lección
          </button>
        </div>
      )}
      <div className="flex gap-1" role="progressbar" aria-label="Progreso de la lección" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={Math.min(i, lesson.steps.length)}>
        {lesson.steps.map((_, k) => (
          <span key={k} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${k < i ? 'bg-ok' : k === i && started ? 'bg-brand' : 'bg-gray-700'}`} />
        ))}
      </div>

      {!started && !finished ? (
        <div className="card animate-pop space-y-5 text-center">
          <div className="mx-auto w-fit">
            <PillarTile pillar={lesson.pillar} size={76} />
          </div>
          <div>
            <p className="text-gray-300">{lesson.summary}</p>
          </div>
          <div className="flex justify-center gap-3 text-sm font-semibold">
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5"><Icon name="lessons" size={16} /> {lesson.steps.length} pasos</span>
            <span className="rounded-full bg-gray-900 px-3 py-1.5">⭐ +{maxXp} XP</span>
          </div>
          <button className="btn btn-primary min-h-13 w-full max-w-md rounded-full text-lg" onClick={() => setStarted(true)}>
            Empezar
          </button>
          <p className="pt-1 text-sm font-bold uppercase tracking-wide text-gray-400">Lo que aprenderás</p>
          <ul className="mx-auto grid max-w-md gap-2 text-left">
            {lesson.objectives.map((o) => (
              <li key={o} className="flex items-start gap-3 rounded-[14px] bg-gray-900 p-2.5 text-sm">
                <span className="mt-0.5 text-brand">
                  <Icon name="target" size={18} />
                </span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : finished ? (
        <div className="card animate-pop space-y-5 text-center">
          <div className="relative mx-auto grid h-24 w-24 place-items-center">
            <span className="success-burst !top-2" aria-hidden="true" />
            <span className="success-check grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-[#ffe17a] to-[#d99a12] text-5xl shadow-lg">🏆</span>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold">¡Lección completada!</p>
            <p className="mt-1 inline-block rounded-full bg-[#ffd25c]/20 px-3 py-1 font-bold text-[#ffd25c]">+{earned} XP</p>
          </div>
          <ul className="mx-auto grid max-w-md gap-2 text-left">
            {lesson.objectives.map((o, k) => (
              <li key={o} className="flex animate-rise items-start gap-3 rounded-[14px] bg-ok-soft p-3" style={{ animationDelay: `${300 + k * 120}ms` }}>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ok text-gray-900">
                  <Icon name="check" size={14} />
                </span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col items-center gap-2">
            {lesson.puzzleThemes?.[0] && (
              <button className="btn btn-primary min-h-12 w-full max-w-md rounded-full text-base" onClick={() => onPractice(lesson.puzzleThemes![0])}>
                Practicar: {themeName(lesson.puzzleThemes[0])}
              </button>
            )}
            <button className="btn btn-ghost" onClick={() => (setI(0), setStarted(true))}>
              Repetir la lección
            </button>
          </div>
        </div>
      ) : (
        <StepView
          key={i}
          step={step}
          onDone={() => setStepDone(true)}
          onQuiz={(first) => setQuizFirst((q) => (i in q ? q : { ...q, [i]: first }))}
          footer={
            <div className="flex gap-2 pt-1">
              <button className="btn min-h-12 px-4" disabled={i === 0} onClick={() => (setI(i - 1), setStepDone(false))} aria-label="Paso anterior">
                <Icon name="back" size={18} />
              </button>
              <button
                className={`btn btn-primary min-h-12 flex-1 rounded-full text-base ${stepDone ? 'animate-pop' : ''}`}
                disabled={!stepDone}
                onClick={() => (setI(i + 1), setStepDone(false))}
              >
                {i === lesson.steps.length - 1 ? 'Terminar' : 'Continuar'}
              </button>
            </div>
          }
        />
      )}
    </div>
  )
}
