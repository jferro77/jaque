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
import { XP } from '../../lib/xp'
import { award } from '../gamification/store'
import type { DemoStep, GuessStep, Lesson, LessonStep, QuizStep } from '../../content/schema'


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
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">Lecciones</h1>
          <p className="mt-1 text-gray-400">Explicaciones paso a paso, «adivina la jugada» y ejercicios sobre el tablero.</p>
        </div>
        <div className="min-w-[220px] flex-1 sm:max-w-xs">
          <div className="flex justify-between text-sm">
            <span className="text-gray-300">Nivel {lv} completado</span>
            <span className="font-semibold tabular-nums">
              {doneCount}/{ofLevel.length}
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
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((l, i) => {
          const isDone = done.has(l.id)
          return (
            <li key={l.id}>
              <button className="card group flex h-full w-full gap-3 text-left transition-colors hover:bg-gray-700" onClick={() => onOpen(l.id)}>
                <span
                  className={`figure mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm ${isDone ? 'bg-ok text-gray-900' : 'bg-brand-soft text-brand-strong'}`}
                  aria-label={isDone ? 'Completada' : undefined}
                >
                  {isDone ? <Icon name="check" size={16} /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-gray-400">{PILLAR_NAMES[l.pillar]}</span>
                  <span className="block font-semibold leading-snug">{l.title}</span>
                  <span className="mt-1 block text-sm text-gray-300">{l.summary}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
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
  const [state, setState] = useState<{ id: string; lesson: Lesson | null } | null>(null)
  useEffect(() => {
    let live = true
    loadLesson(lessonId).then(
      (lesson) => live && setState({ id: lessonId, lesson }),
      () => live && setState({ id: lessonId, lesson: null }),
    )
    return () => {
      live = false
    }
  }, [lessonId])
  if (!state || state.id !== lessonId) return <p className="text-gray-400">Cargando lección…</p>
  if (!state.lesson) return <p>Lección no encontrada.</p>
  return <LessonPlayer key={lessonId} lesson={state.lesson} {...props} />
}

function LessonPlayer({ lesson, onExit, onPractice }: ViewerProps & { lesson: Lesson }) {
  const [i, setI] = useState(0)
  const [stepDone, setStepDone] = useState(false)
  const finished = lesson ? i >= lesson.steps.length : false
  const awarded = useRef(new Set<string>())

  useEffect(() => {
    if (!lesson) return
    db.lessons.get(lesson.id).then((p) => {
      if (p && !p.completedAt && p.step < lesson.steps.length) setI(p.step)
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
        award('lesson', XP.lesson, lesson.id)
      }
    })
  }, [i, finished, lesson])

  if (!lesson) return <p>Lección no encontrada.</p>
  const step = lesson.steps[i]

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label="Volver a Lecciones">
          <Icon name="back" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-400">
            Nivel {lesson.level} · {PILLAR_NAMES[lesson.pillar]}
          </p>
          <h1 className="text-2xl sm:text-[28px]">{lesson.title}</h1>
        </div>
        <span className="mt-1 whitespace-nowrap text-sm font-semibold text-gray-400 tabular-nums">
          {Math.min(i + 1, lesson.steps.length)}/{lesson.steps.length}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-gray-700"
        role="progressbar"
        aria-label="Progreso de la lección"
        aria-valuemin={0}
        aria-valuemax={lesson.steps.length}
        aria-valuenow={Math.min(i, lesson.steps.length)}
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-500"
          style={{ width: `${(Math.min(i, lesson.steps.length) / lesson.steps.length) * 100}%` }}
        />
      </div>

      {finished ? (
        <div className="card animate-pop space-y-3">
          <p className="flex items-center gap-3 font-display text-2xl font-extrabold">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-ok text-gray-900">
              <Icon name="check" size={24} />
            </span>
            ¡Lección completada!
          </p>
          <p className="text-gray-400">Lo que te llevas:</p>
          <ul className="list-inside list-disc text-gray-300">
            {lesson.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {lesson.puzzleThemes?.[0] && (
              <button className="btn btn-primary" onClick={() => onPractice(lesson.puzzleThemes![0])}>
                Practicar: {themeName(lesson.puzzleThemes[0])}
              </button>
            )}
            <button className="btn" onClick={() => setI(0)}>
              Repetir
            </button>
          </div>
        </div>
      ) : (
        <StepView
          key={i}
          step={step}
          onDone={() => setStepDone(true)}
          footer={
            <div className="flex gap-2 pt-1">
              <button className="btn" disabled={i === 0} onClick={() => (setI(i - 1), setStepDone(false))}>
                Atrás
              </button>
              <button
                className="btn btn-primary"
                disabled={!stepDone && step.type !== 'explain'}
                onClick={() => (setI(i + 1), setStepDone(false))}
              >
                Continuar
              </button>
            </div>
          }
        />
      )}
    </div>
  )
}

function StepView({ step, onDone, footer }: { step: LessonStep; onDone: () => void; footer: React.ReactNode }) {
  switch (step.type) {
    case 'explain':
      return (
        <Layout
          board={<Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />}
        >
          <p className="whitespace-pre-line text-[17px] leading-relaxed">{step.text}</p>
          {footer}
        </Layout>
      )
    case 'demo':
      return <Demo step={step} onDone={onDone} footer={footer} />
    case 'guess':
      return <Guess step={step} onDone={onDone} footer={footer} />
    case 'quiz':
      return <Quiz step={step} onDone={onDone} footer={footer} />
  }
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
      <p className="whitespace-pre-line">{step.text}</p>
      <p className="font-mono text-gray-300">
        {positions
          .slice(1, n + 1)
          .map((p, k) => (k % 2 === 0 ? `${k / 2 + 1}. ` : '') + sanToSpanish(p.san))
          .join(' ') || '—'}
      </p>
      {note && <p className="card text-gray-200">{note}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={n === 0} onClick={() => setN(n - 1)}>
          ◀
        </button>
        <button className="btn" disabled={n === step.moves.length} onClick={() => setN(n + 1)}>
          ▶ Siguiente jugada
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
  const [, setTick] = useState(0)
  const solved = ply >= step.solution.length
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
      setMsg({ ok: true, text: step.success })
      onDone()
      return
    }
    if (uci !== expected) {
      setMsg({ ok: false, text: step.failure ?? 'No es la jugada. Vuelve a intentarlo.' })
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
      setMsg({ ok: true, text: step.success })
      onDone()
    } else setMsg({ ok: true, text: '¡Bien! Sigue.' })
  }

  const hintSquare = hint && !solved ? [moveToUci(new Chess(fen).move(step.solution[ply])).slice(0, 2)] : undefined
  return (
    <Layout
      board={
        <Board
          fen={fen}
          orientation={step.orientation ?? user}
          movable={solved ? 'none' : user}
          lastMove={lastMove}
          arrows={ply === 0 ? step.arrows : undefined}
          highlights={hintSquare ?? (ply === 0 ? step.highlights : undefined)}
          onMove={onMove}
        />
      }
    >
      <p className="whitespace-pre-line">{step.text}</p>
      {msg && <p className={msg.ok ? 'text-green-400' : 'text-red-300'}>{msg.text}</p>}
      {!solved && step.hint && (
        <div>
          {hint ? (
            <p className="text-yellow-200">{step.hint}</p>
          ) : (
            <button className="btn" onClick={() => setHint(true)}>
              Pista
            </button>
          )}
        </div>
      )}
      {footer}
    </Layout>
  )
}

function Quiz({ step, onDone, footer }: { step: QuizStep; onDone: () => void; footer: React.ReactNode }) {
  const [picked, setPicked] = useState<number | null>(null)
  const right = picked === step.answer
  return (
    <Layout
      board={
        step.fen ? (
          <Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />
        ) : undefined
      }
    >
      <p className="whitespace-pre-line font-medium">{step.text}</p>
      <div className="space-y-2">
        {step.options.map((o, k) => (
          <button
            key={k}
            disabled={right}
            className={`w-full rounded-lg p-3 text-left ${
              picked === k ? (right ? 'bg-green-700' : 'bg-red-800') : 'bg-gray-800 hover:bg-gray-700'
            }`}
            onClick={() => {
              setPicked(k)
              if (k === step.answer) onDone()
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <p className={right ? 'text-green-400' : 'text-red-300'}>
          {right ? step.explanation : 'No es correcto. Piénsalo otra vez.'}
        </p>
      )}
      {footer}
    </Layout>
  )
}
