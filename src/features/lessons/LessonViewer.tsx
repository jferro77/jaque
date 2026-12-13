import { useEffect, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { moveToUci, type Color } from '../../lib/chess'
import { db } from '../../lib/db'
import { sanToSpanish } from '../../lib/openings'
import { themeName } from '../../lib/puzzles'
import { LESSONS, loadLesson } from '../../content/lessons'
import { LEVELS } from '../../lib/levels'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { lessonXp, XP } from '../../lib/xp'
import { award } from '../gamification/store'
import type { DemoStep, GuessStep, Lesson, LessonStep, QuizStep } from '../../content/schema'
import { CoachText, Feedback, PillarTile } from './visual'
import { PILLAR_LOOK } from './look'
import { buzz } from '../../lib/haptics'


const PILLAR_NAMES: Record<string, string> = {
  TAC: 'Táctica',
  CAL: 'Cálculo',
  FIN: 'Finales',
  EST: 'Estrategia',
  MED: 'Medio juego',
  ANA: 'Análisis',
  APE: 'Aperturas',
}

export function LessonList({ onOpen, level }: { onOpen: (id: string) => void; level: number }) {
  const [done, setDone] = useState<Set<string>>(new Set())
  const [lv, setLv] = useState(level)
  const [pillar, setPillar] = useState<string | null>(null)
  useEffect(() => {
    db.lessons.toArray().then((ls) => setDone(new Set(ls.filter((l) => l.completedAt).map((l) => l.lessonId))))
  }, [])
  const order = Object.keys(PILLAR_NAMES)
  const ofLevel = LESSONS.filter((l) => l.level === lv).sort((a, b) => order.indexOf(a.pillar) - order.indexOf(b.pillar))
  const pillars = Object.keys(PILLAR_NAMES).filter((p) => ofLevel.some((l) => l.pillar === p))
  const shown = pillar ? ofLevel.filter((l) => l.pillar === pillar) : ofLevel
  const doneCount = ofLevel.filter((l) => done.has(l.id)).length
  const pct = ofLevel.length ? Math.round((doneCount / ofLevel.length) * 100) : 0
  const nextUp = ofLevel.find((l) => !done.has(l.id))
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Lecciones</h1>
        </div>
        <div className="min-w-[220px] flex-1 sm:max-w-xs">
          <div className="flex justify-between text-sm">
            <span className="text-gray-300">Tu avance en el nivel {lv}</span>
            <span className="font-semibold tabular-nums">
              {doneCount} de {ofLevel.length}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-700" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Lecciones completadas del nivel">
            <div className="h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Nivel">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            className="chip"
            aria-pressed={lv === l.id}
            onClick={() => {
              setLv(l.id)
              setPillar(null)
            }}
          >
            <span className="figure">{l.id}</span> {l.name}
          </button>
        ))}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Pilar">
        <button className="chip shrink-0" aria-pressed={pillar === null} onClick={() => setPillar(null)}>
          Todos <span className="text-gray-500">{ofLevel.length}</span>
        </button>
        {pillars.map((p) => (
          <button key={p} className="chip shrink-0" aria-pressed={pillar === p} onClick={() => setPillar(p)}>
            {PILLAR_NAMES[p]} <span className="opacity-60">{ofLevel.filter((l) => l.pillar === p).length}</span>
          </button>
        ))}
      </div>
      {nextUp && !pillar && (
        <button
          className={`relative flex w-full items-center gap-4 overflow-hidden rounded-[20px] bg-gradient-to-br ${(PILLAR_LOOK[nextUp.pillar] ?? PILLAR_LOOK.TAC).grad} p-5 text-left text-white shadow-lg transition-transform active:scale-[0.99]`}
          onClick={() => onOpen(nextUp.id)}
        >
          <span className="pointer-events-none absolute -right-6 -top-8 text-[130px] opacity-20" aria-hidden="true">
            {(PILLAR_LOOK[nextUp.pillar] ?? PILLAR_LOOK.TAC).emoji}
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block text-sm font-bold uppercase tracking-wide text-white/85">Tu siguiente lección</span>
            <span className="mt-0.5 block font-display text-2xl font-extrabold leading-tight">{nextUp.title}</span>
            <span className="mt-1 block text-sm text-white/85">{PILLAR_NAMES[nextUp.pillar]} · +{XP.lesson} XP</span>
          </span>
          <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-gray-900 shadow-lg">
            <Icon name="play" size={26} />
          </span>
        </button>
      )}
      {pillars
        .filter((p) => !pillar || p === pillar)
        .map((p) => {
          const list = shown.filter((l) => l.pillar === p)
          const look = PILLAR_LOOK[p] ?? PILLAR_LOOK.TAC
          return (
            <section key={p} aria-labelledby={`pillar-${p}`} className="space-y-2">
              <div className="flex items-center gap-2.5">
                <PillarTile pillar={p} size={36} />
                <h2 id={`pillar-${p}`} className="text-lg">
                  {PILLAR_NAMES[p]}
                </h2>
                <span className="ml-auto text-sm text-gray-400 tabular-nums">
                  {list.filter((l) => done.has(l.id)).length} de {list.length}
                </span>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((l, k) => {
                  const isDone = done.has(l.id)
                  return (
                    <li key={l.id}>
                      <button
                        className={`card flex h-full w-full items-center gap-3 p-3 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] sm:p-3 ${l.id === nextUp?.id ? 'ring-2 ring-brand' : ''}`}
                        onClick={() => onOpen(l.id)}
                      >
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-black tabular-nums ${isDone ? 'bg-ok text-gray-900' : `bg-gradient-to-br ${look.grad} text-white`}`}
                          aria-label={isDone ? 'Completada' : undefined}
                          role={isDone ? 'img' : undefined}
                        >
                          {isDone ? <Icon name="check" size={18} /> : k + 1}
                        </span>
                        <span className="min-w-0 flex-1 font-semibold leading-snug">{l.title}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
    </div>
  )
}

const sideOf = (fen: string): Color => (fen.split(' ')[1] === 'w' ? 'white' : 'black')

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

function StepView({
  step,
  onDone,
  onQuiz,
  footer,
}: {
  step: LessonStep
  onDone: () => void
  /** Un quiz resuelto: true si fue a la primera. */
  onQuiz: (firstTry: boolean) => void
  footer: React.ReactNode
}) {
  switch (step.type) {
    case 'explain':
      return (
        <Layout
          board={<Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />}
        >
          <ExplainText text={step.text} onDone={onDone} footer={footer} />
        </Layout>
      )
    case 'demo':
      return <Demo step={step} onDone={onDone} footer={footer} />
    case 'guess':
      return <Guess step={step} onDone={onDone} footer={footer} />
    case 'quiz':
      return <Quiz step={step} onDone={onDone} onResult={onQuiz} footer={footer} />
  }
}

/** Explicación a bocadillos: los botones de paso salen cuando ya se ha leído todo (un solo botón cada vez). */
function ExplainText({ text, onDone, footer }: { text: string; onDone: () => void; footer: React.ReactNode }) {
  const [all, setAll] = useState(false)
  return (
    <>
      <CoachText
        text={text}
        onAllShown={() => {
          setAll(true)
          onDone()
        }}
      />
      {all && footer}
    </>
  )
}

function Layout({ board, children }: { board?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,520px)_1fr]">
      {board ?? <div />}
      <div className="space-y-4 md:pt-1">{children}</div>
    </div>
  )
}

function Demo({ step, onDone, footer }: { step: DemoStep; onDone: () => void; footer: React.ReactNode }) {
  const [n, setN] = useState(0)
  const positions = (() => {
    const c = new Chess(step.fen)
    const out = [{ fen: c.fen(), uci: undefined as string | undefined, san: '' }]
    for (const san of step.moves) {
      const m = c.move(san)
      out.push({ fen: c.fen(), uci: moveToUci(m), san: m.san })
    }
    return out
  })()
  useEffect(() => {
    if (n === step.moves.length) onDone()
  }, [n, step.moves.length, onDone])
  const cur = positions[n]
  const note = n > 0 ? step.notes?.[n - 1] : ''
  return (
    <Layout
      board={
        <Board
          fen={cur.fen}
          orientation={step.orientation}
          lastMove={cur.uci}
          arrows={n === 0 ? step.arrows : undefined}
          highlights={n === 0 ? step.highlights : undefined}
        />
      }
    >
      <CoachText text={step.text} />
      <p className="rounded-[12px] bg-gray-900 px-3 py-2 font-mono text-gray-300">
        {positions
          .slice(1, n + 1)
          .map((p, k) => (k % 2 === 0 ? `${k / 2 + 1}. ` : '') + sanToSpanish(p.san))
          .join(' ') || '—'}
      </p>
      {note && <p key={n} className="animate-rise rounded-[16px] border-l-4 border-[#ffd25c] bg-gray-800 p-3 text-gray-100">💡 {note}</p>}
      <div className="flex gap-2">
        <button className="btn min-h-11" disabled={n === 0} onClick={() => setN(n - 1)} aria-label="Jugada anterior">
          <Icon name="back" size={18} />
        </button>
        <button className={`btn min-h-11 flex-1 ${n < step.moves.length ? 'btn-primary' : ''}`} disabled={n === step.moves.length} onClick={() => setN(n + 1)}>
          <Icon name="play" size={16} /> {n === 0 ? 'Ver la primera jugada' : n < step.moves.length ? 'Siguiente jugada' : 'Fin de la secuencia'}
        </button>
      </div>
      {footer}
    </Layout>
  )
}

function Guess({ step, onDone, footer }: { step: GuessStep; onDone: () => void; footer: React.ReactNode }) {
  const [ply, setPly] = useState(0)
  const [fen, setFen] = useState(step.fen)
  const [lastMove, setLastMove] = useState<string>()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [hint, setHint] = useState(false)
  const [tick, setTick] = useState(0)
  /** Fallos en este paso: al 2.º sale la pista y al 3.º la solución (con flecha en el tablero). */
  const [wrong, setWrong] = useState(0)
  const solved = ply >= step.solution.length
  const revealed = wrong >= 3
  const success = (wrong > 0 ? 'Ahora sí. ' : '') + step.success
  const user = sideOf(step.fen)

  function onMove(uci: string) {
    if (solved) return
    const c = new Chess(fen)
    const exp = new Chess(fen)
    const expected = moveToUci(exp.move(step.solution[ply]))
    // También valen otro mate (si la solución acaba en mate) y las alternativas de `alsoAccept`.
    let alt: string | null = null
    if (uci !== expected && ply === step.solution.length - 1) {
      try {
        const t = new Chess(fen)
        const m = t.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
        const listed = (step.alsoAccept ?? []).some((a) => moveToUci(new Chess(fen).move(a)) === uci)
        if ((exp.isCheckmate() && t.isCheckmate()) || (listed && m)) alt = t.fen()
      } catch {
        alt = null
      }
    }
    if (alt) {
      setFen(alt)
      setLastMove(uci)
      setPly(step.solution.length)
      setMsg({ ok: true, text: success })
      onDone()
      return
    }
    if (uci !== expected) {
      const n = wrong + 1
      setWrong(n)
      if (n === 2 && step.hint) setHint(true)
      setMsg({
        ok: false,
        text:
          n >= 3
            ? (step.failure ?? 'Mira la flecha: esa es la jugada. Hazla en el tablero.')
            : n === 2 && step.hint
              ? 'Tampoco. Te dejo una pista.'
              : 'No es la jugada que buscamos aquí. Piensa en la idea de la lección e inténtalo otra vez.',
      })
      setTick((t) => t + 1)
      return
    }
    c.move(step.solution[ply])
    let p = ply + 1
    let last = uci
    if (p < step.solution.length) {
      const r = c.move(step.solution[p])
      last = moveToUci(r)
      p++
    }
    setFen(c.fen())
    setLastMove(last)
    setPly(p)
    if (p >= step.solution.length) {
      setMsg({ ok: true, text: success })
      buzz()
      onDone()
    } else setMsg({ ok: true, text: '¡Bien! Sigue.' })
  }

  const expectedUci = !solved ? moveToUci(new Chess(fen).move(step.solution[ply])) : undefined
  const hintSquare = hint && expectedUci ? [expectedUci.slice(0, 2)] : undefined
  return (
    <Layout
      board={
        <Board
          fen={fen}
          orientation={step.orientation ?? user}
          movable={solved ? 'none' : user}
          lastMove={lastMove}
          arrows={revealed && expectedUci ? [expectedUci] : ply === 0 ? step.arrows : undefined}
          highlights={hintSquare ?? (ply === 0 ? step.highlights : undefined)}
          onMove={onMove}
        />
      }
    >
      <CoachText text={step.text} tone="question" />
      {!msg && !solved && <p className="text-center text-sm font-semibold text-gray-400">👆 Haz tu jugada en el tablero</p>}
      {msg && <Feedback key={`${ply}:${tick}:${msg.ok}`} ok={msg.ok} text={msg.text} />}
      {!solved && step.hint && (
        <div>
          {hint ? (
            <p className="animate-rise rounded-[16px] bg-[#ffd25c]/15 p-3 text-gray-100">💡 {step.hint}</p>
          ) : (
            <button className="btn btn-ghost" onClick={() => setHint(true)}>
              💡 Pista
            </button>
          )}
        </div>
      )}
      {footer}
    </Layout>
  )
}

function Quiz({
  step,
  onDone,
  onResult,
  footer,
}: {
  step: QuizStep
  onDone: () => void
  onResult: (firstTry: boolean) => void
  footer: React.ReactNode
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const [missed, setMissed] = useState(false)
  const right = picked === step.answer
  return (
    <Layout
      board={
        step.fen ? (
          <Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />
        ) : undefined
      }
    >
      <CoachText text={step.text} tone="question" />
      <div className="space-y-2">
        {step.options.map((o, k) => {
          const state = picked === k ? (right ? 'ok' : 'bad') : right && k === step.answer ? 'ok' : 'idle'
          return (
            <button
              key={k}
              disabled={right}
              className={`flex w-full items-center gap-3 rounded-[16px] border-2 p-3 text-left font-medium transition-[background-color,border-color,transform] active:scale-[0.98] ${
                state === 'ok'
                  ? 'animate-pop border-ok bg-ok-soft'
                  : state === 'bad'
                    ? 'shake border-coral bg-coral-soft'
                    : 'border-gray-700 bg-gray-800 hover:border-brand'
              }`}
              onClick={() => {
                setPicked(k)
                if (k === step.answer) {
                  buzz()
                  onResult(!missed)
                  onDone()
                } else setMissed(true)
              }}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] text-sm font-black ${
                  state === 'ok' ? 'bg-ok text-gray-900' : state === 'bad' ? 'bg-coral text-gray-900' : 'bg-gray-900 text-gray-300'
                }`}
              >
                {state === 'ok' ? '✓' : state === 'bad' ? '✕' : 'ABCDEF'[k]}
              </span>
              {o}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <Feedback key={picked} ok={right} text={right ? step.explanation : step.why?.[picked]?.trim() || 'No es correcto. Piénsalo otra vez.'} />
      )}
      {footer}
    </Layout>
  )
}
