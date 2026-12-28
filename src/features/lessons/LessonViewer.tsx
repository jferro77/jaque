import { useEffect, useRef, useState } from 'react'
import { db, gradeCard } from '../../lib/db'
import { lessonCardId, Rating } from '../../lib/srs'
import { themeName } from '../../lib/puzzles'
import { loadLesson } from '../../content/lessons'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { lessonXp } from '../../lib/xp'
import { lessonOutcome, type ObjectiveState } from '../../lib/lessonObjectives'
import { award } from '../gamification/store'
import { Chess } from '../../lib/chessjs'
import { gameStatus, isValidFen, turnColor, type Color } from '../../lib/chess'
import type { Lesson, LessonStep } from '../../content/schema'
import { PillarTile } from './visual'
import StepView from './steps/StepView'
import { GlossaryScope } from '../glossary/Glossary'
import { PILLAR_NAMES } from './look'
import type { PlanTask } from '../../lib/plan'
import { nextPlanTask } from '../plan/todayPlan'
import { recoverPart } from '../../lib/staleApp'
import { t } from '../../i18n'
import { useHotkeys } from '../../ui/hotkeys'
import { lessonStars } from '../../lib/lessonPath'
import { ComboBadge } from '../../ui/game'
import { juice } from '../../ui/juice'
import SessionEnd, { type SessionEndAction } from '../gamification/SessionEnd'
import { bestComboOf, newSessionId, nextCombo } from '../../lib/session'
import RichIcon from '../../ui/RichIcon'

interface ViewerProps {
  onExit: () => void
  onPractice: (theme: string) => void
  /** Abre una tarea del plan de hoy (B-10: «Siguiente: …» al terminar). */
  onTask?: (t: PlanTask) => void
  /** MEJ-003: juega la posición del paso contra el rival de tu nivel. */
  onPlay?: (fen: string, color: Color) => void
  /** NEW-011: abre otra lección desde la hoja de un término del glosario. */
  onLesson?: (id: string) => void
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
        if (live && recoverPart(e)) return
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
  if (!state || state.id !== lessonId) return <p className="text-gray-400">{t('Cargando lección…')}</p>
  const back = { label: t('Volver a Lecciones'), onClick: props.onExit }
  if (state.error)
    return (
      <Notice title={t('No se pudo cargar la lección')} actions={[{ label: t('Reintentar'), primary: true, onClick: retry }, back]}>
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    )
  if (!state.lesson)
    return (
      <Notice title={t('Lección no encontrada')} icon="lessons" actions={[{ ...back, primary: true }]}>
        {t('Puede que el enlace sea antiguo o esté mal escrito.')}
      </Notice>
    )
  return <LessonPlayer key={lessonId} lesson={state.lesson} {...props} />
}

function LessonPlayer({ lesson, onExit, onPractice, onTask, onPlay, onLesson }: ViewerProps & { lesson: Lesson }) {
  const [i, setI] = useState(0)
  const [started, setStarted] = useState(false)
  const [stepDone, setStepDone] = useState(false)
  const [leaving, setLeaving] = useState(false)
  /** Repaso de lo fallado: índices de los pasos que se repiten (null = recorrido normal). */
  const [queue, setQueue] = useState<number[] | null>(null)
  const [qi, setQi] = useState(0)
  const finished = queue ? qi >= queue.length : i >= lesson.steps.length
  const cur = queue ? (queue[qi] ?? lesson.steps.length) : i
  const awarded = useRef(new Set<string>())
  /** Siguiente tarea pendiente del plan de hoy (B-10). */
  const [next, setNext] = useState<PlanTask>()
  // Ejercicios (quiz y guess) de esta lección: ¿resueltos a la primera? (solo cuenta el primer intento de cada uno).
  const [first, setFirst] = useState<Record<number, boolean>>({})
  // Al repetir la lección o repasar lo fallado, el nuevo resultado sustituye al anterior (solo para los objetivos).
  const [redo, setRedo] = useState<Record<number, boolean>>({})
  const replaySeen = useRef<Set<number> | null>(null)
  /** Diversión F5: combo en directo, vueltas (repetir / repasar lo fallado) y si la lección ya estaba hecha (sin XP). */
  const [combo, setCombo] = useState(0)
  const [rounds, setRounds] = useState(0)
  const [prevDone, setPrevDone] = useState<boolean | null>(null)
  const [mountId] = useState(() => newSessionId())
  const [saved, setSaved] = useState(false)
  const outcome = lessonOutcome(lesson, { ...first, ...redo })
  const quizIdx = lesson.steps.flatMap((s, k) => (s.type === 'quiz' ? [k] : []))
  // Los quiz anteriores a una lección retomada a medias cuentan como acertados.
  const earned = lessonXp(quizIdx.map((k) => first[k] ?? true))
  const maxXp = lessonXp(quizIdx.map(() => true))
  // Diversión F4: 1–3 estrellas por los ejercicios a la primera (en el mapa se guarda la mejor).
  const stars = lessonStars(outcome.firstTry, outcome.played)

  // M-13: cada paso empieza arriba, con el tablero entero a la vista (no a media página bajo la cabecera).
  const firstStep = useRef(true)
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    if (window.scrollY > 0) window.scrollTo(0, 0)
  }, [cur, finished, started])

  useEffect(() => {
    if (!finished || !onTask) return
    let alive = true
    nextPlanTask(lesson.id).then(
      (t) => alive && setNext(t),
      () => {},
    )
    return () => {
      alive = false
    }
  }, [finished, lesson.id, onTask])

  useEffect(() => {
    if (!lesson) return
    db.lessons.get(lesson.id).then((p) => {
      setPrevDone(!!p?.completedAt)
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
        stars: finished ? Math.max(p?.stars ?? 0, stars) : p?.stars,
        updatedAt: Date.now(),
      })
      // XP solo la primera vez que se completa.
      if (finished && !p?.completedAt && !awarded.current.has(lesson.id)) {
        awarded.current.add(lesson.id)
        await award('lesson', earned, lesson.id).catch(() => undefined)
      }
      // La pantalla de fin espera a que la lección esté guardada y su XP dado (lee el objetivo y las misiones).
      if (finished) setSaved(true)
    })
  }, [i, finished, lesson, earned, stars])

  // MEJ-008: Enter = Continuar.
  useHotkeys({ enter: stepDone && !finished && (() => (queue ? setQi(qi + 1) : setI(i + 1), setStepDone(false))) })
  if (!lesson) return <p>{t('Lección no encontrada.')}</p>
  const step = lesson.steps[cur]
  const pos = queue ? qi : i
  const total = queue ? queue.length : lesson.steps.length
  const onResult = (ok: boolean) => {
    const seen = replaySeen.current
    // M-05: cada ejercicio de tablero entra en el repaso espaciado con su primer intento (lo fallado vuelve antes).
    if (!seen && !(cur in first) && step?.type === 'guess')
      void gradeCard('lesson', lessonCardId(lesson.id, cur), lesson.id, ok ? Rating.Good : Rating.Again).catch(() => {})
    // NEW-002: una práctica jugable entra en el repaso cuando se supera (con reintentos o pista, «difícil»).
    if (step?.type === 'play') void gradeCard('lesson', lessonCardId(lesson.id, cur), lesson.id, ok ? Rating.Good : Rating.Hard).catch(() => {})
    const counts = seen ? !seen.has(cur) : !(cur in first)
    if (counts) {
      const c = nextCombo(combo, ok)
      setCombo(c)
      if (ok) juice(c >= 2 ? 'combo' : 'correct', { combo: c })
    }
    if (!seen) setFirst((q) => (cur in q ? q : { ...q, [cur]: ok }))
    else if (!seen.has(cur)) {
      seen.add(cur)
      setRedo((q) => ({ ...q, [cur]: ok }))
    }
  }
  const replay = (steps: number[] | null) => {
    replaySeen.current = new Set()
    setQueue(steps)
    setQi(0)
    setI(steps ? lesson.steps.length : 0)
    setStepDone(false)
    setStarted(true)
    setCombo(0)
    setSaved(false)
    setRounds((r) => r + 1)
  }
  const merged = { ...first, ...redo }
  const sessionResult = {
    kind: 'lesson' as const,
    total: outcome.played,
    firstTry: outcome.firstTry,
    bestCombo: bestComboOf(Object.keys(merged).map(Number).sort((a, b) => a - b).map((k) => merged[k])),
    // El XP de la lección solo se da la primera vez que se termina (ver el efecto que llama a `award`).
    xp: rounds === 0 && prevDone === false ? earned : 0,
    id: `${mountId}-${rounds}`,
  }
  const failedAction: SessionEndAction[] = outcome.failed.length ? [{ label: t('Repasar lo fallado ({n})', { n: outcome.failed.length }), onClick: () => replay(outcome.failed) }] : []
  const nextAction: SessionEndAction | null =
    next && onTask ? { label: t('Siguiente: {title}', { title: next.title.replace(t('Lección: {title}', { title: '' }), '') }), onClick: () => onTask(next), testId: 'lesson-next-task' } : null
  const practiceAction: SessionEndAction[] = lesson.puzzleThemes?.[0]
    ? [{ label: t('Practicar: {theme}', { theme: themeName(lesson.puzzleThemes[0]) }), onClick: () => onPractice(lesson.puzzleThemes![0]) }]
    : []

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <button
          className="btn btn-ghost -ml-2 px-2"
          onClick={() => (started && !finished && (pos > 0 || stepDone) ? setLeaving(true) : onExit())}
          aria-label={t('Volver a Lecciones')}
        >
          <Icon name="back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">
            {t('Nivel {id}', { id: lesson.level })} · {PILLAR_NAMES[lesson.pillar]}
          </p>
          <h1 className="text-2xl sm:text-[28px]">{lesson.title}</h1>
        </div>
        {started && !finished && (
          <span className="mt-1 flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-gray-400 tabular-nums">
            <ComboBadge combo={combo} />
            {pos + 1}/{total}
          </span>
        )}
      </div>
      {leaving && (
        <div className="card animate-pop flex flex-wrap items-center gap-3" role="alertdialog" aria-labelledby="leave-text">
          <p id="leave-text" className="mr-auto font-semibold">
            {t('¿Lo dejas aquí? Guardamos por qué paso vas.')}
          </p>
          <button className="btn" onClick={onExit}>
            {t('Salir')}
          </button>
          <button className="btn btn-primary" autoFocus onClick={() => setLeaving(false)}>
            {t('Seguir con la lección')}
          </button>
        </div>
      )}
      <div className="flex gap-1" role="progressbar" aria-label={t('Progreso de la lección')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(pos, total)}>
        {Array.from({ length: total }, (_, k) => (
          <span key={k} className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${k < pos ? 'bg-ok' : k === pos && started ? 'bg-brand' : 'bg-gray-700'}`} />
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
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5"><Icon name="lessons" size={16} /> {t('{n} pasos', { n: lesson.steps.length })}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5"><RichIcon name="star" color="var(--color-gold)" size={18} /> +{maxXp} XP</span>
          </div>
          <button className="btn btn-primary min-h-13 w-full max-w-md rounded-full text-lg" onClick={() => setStarted(true)}>
            {t('Empezar')}
          </button>
          <p className="pt-1 text-sm font-bold uppercase tracking-wide text-gray-400">{t('Lo que aprenderás')}</p>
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
        // Diversión F5: pantalla de fin común (estrellas, XP, combo, racha, objetivo, misiones y cofre).
        prevDone === null || !saved ? null : (
          <SessionEnd
            result={sessionResult}
            primary={nextAction ?? { label: t('Volver a Lecciones'), onClick: onExit }}
            actions={[...failedAction, ...practiceAction, { label: t('Repetir la lección'), onClick: () => replay(null) }]}
          >
            <ul className="grid gap-2 text-left">
              {lesson.objectives.map((o, k) => (
                <ObjectiveItem key={o} text={o} state={outcome.states[k]} delay={300 + k * 120} />
              ))}
            </ul>
          </SessionEnd>
        )
      ) : (
        <GlossaryScope key={`${queue ? 'r' : 'n'}${cur}`} onLesson={onLesson} currentLesson={lesson.id}>
          <StepView
            step={step}
            onDone={() => setStepDone(true)}
            onResult={onResult}
            footer={
              <div className="flex gap-2 pt-1">
                <button className="btn min-h-12 px-4" disabled={pos === 0} onClick={() => (queue ? setQi(qi - 1) : setI(i - 1), setStepDone(false))} aria-label={t('Paso anterior')}>
                  <Icon name="back" size={18} />
                </button>
                {onPlay && stepDone && step?.type !== 'play' && playable(step) && (
                  <button
                    className="btn min-h-12 px-4"
                    onClick={() => onPlay(step.fen!, step.orientation ?? turnColor(new Chess(step.fen!)))}
                    aria-label={t('Juega esta posición')}
                    title={t('Juega esta posición')}
                  >
                    <Icon name="play" size={18} />
                  </button>
                )}
                <button
                  className={`btn btn-primary min-h-12 flex-1 rounded-full text-base ${stepDone ? 'animate-pop' : ''}`}
                  disabled={!stepDone}
                  onClick={() => (queue ? setQi(qi + 1) : setI(i + 1), setStepDone(false))}
                >
                  {pos === total - 1 ? t('Terminar') : t('Continuar')}
                </button>
              </div>
            }
          />
        </GlossaryScope>
      )}
    </div>
  )
}

/** Paso con una posición jugable (legal y sin terminar) para «Juega esta posición». */
function playable(step: LessonStep | undefined): step is LessonStep & { fen: string } {
  const board = step?.fen?.split(' ')[0] ?? ''
  return !!step?.fen && board.includes('K') && board.includes('k') && isValidFen(step.fen) && !gameStatus(step.fen).over
}

/** Objetivo en la pantalla final: logrado (verde), por repasar (ámbar) o sin datos (neutro). */
function ObjectiveItem({ text, state, delay }: { text: string; state: ObjectiveState; delay: number }) {
  const look = {
    ok: { box: 'bg-ok-soft', dot: 'bg-ok text-gray-900', icon: <Icon name="check" size={14} />, label: t('Logrado') },
    review: { box: 'bg-[#ffd25c]/15', dot: 'bg-[#ffd25c] text-gray-900', icon: <span className="text-sm font-black">↻</span>, label: t('Por repasar') },
    pending: { box: 'bg-gray-900', dot: 'text-brand', icon: <Icon name="target" size={18} />, label: t('Sin comprobar') },
    mixed: { box: 'bg-gray-900', dot: 'text-brand', icon: <Icon name="target" size={18} />, label: t('Sin comprobar') },
  }[state]
  return (
    <li className={`flex animate-rise items-start gap-3 rounded-[14px] p-3 ${look.box}`} style={{ animationDelay: `${delay}ms` }} data-state={state}>
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${look.dot}`} role="img" aria-label={look.label}>
        {look.icon}
      </span>
      <span>{text}</span>
    </li>
  )
}
