import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { playUci } from '../../lib/chess'
import { Chess } from '../../lib/chessjs'
import { baitOf, fenAfterSans, passTurn, prefix, sansOf, type Guide, type GuideAvoid, type GuideLine, type GuideNote, type GuidePlan } from '../../lib/guide'
import { lineSteps, localSan, type LineStep } from '../../lib/openings'
import type { CoachMood } from '../../ui/coachPrefs'
import { GameButton, GlowBar } from '../../ui/game'
import { useHotkeys } from '../../ui/hotkeys'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import { locale, t } from '../../i18n'
import Board from '../board/Board'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import { plyLabel } from './explorerData'
import { repLine } from './guideStore'

/*
 * Lo que se juega en una guía de apertura: una línea (guiada o de memoria), un plan y un fallo que evitar.
 * Siempre la misma pantalla: tablero, el entrenador con una sola frase, una flecha y un botón.
 */

const OPENINGS = 'var(--color-openings)'
/** Pausa antes de que mueva el rival: da tiempo a ver tu jugada. */
const RIVAL_MS = 600

const pawns = (cp: number) => (cp / 100).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
/** Lo que pierde una jugada tuya, en peones. */
export const costText = (cp: number) => (cp < 100 ? t('Según el ordenador, te cuesta {n} de peón.', { n: pawns(cp) }) : t('Según el ordenador, te cuesta {n} peones.', { n: pawns(cp) }))

export function RunFrame({
  title,
  chip,
  progress,
  board,
  onExit,
  children,
}: {
  title: string
  chip?: ReactNode
  progress: number
  board: ReactNode
  onExit: () => void
  children: ReactNode
}) {
  return (
    <div className="space-y-3" data-testid="guide-run">
      <div className="flex items-center gap-2 md:max-w-[560px]">
        <button className="btn btn-ghost -ml-2 min-h-11 shrink-0 px-2.5" aria-label={t('Volver a la guía')} onClick={onExit}>
          <Icon name="back" size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg leading-tight">{title}</h1>
          {chip}
        </div>
      </div>
      <GlowBar value={progress} color={OPENINGS} label={t('Progreso de la línea')} className="md:max-w-[560px]" />
      <div className="grid gap-4 md:grid-cols-[minmax(0,560px)_1fr]">
        {board}
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  )
}

export const HintButton = ({ onClick }: { onClick: () => void }) => (
  <button className="btn" onClick={onClick}>
    <Icon name="bulb" size={18} /> {t('Pista')}
  </button>
)

/**
 * Una línea jugada por el alumno. `learn`: el entrenador dice qué jugar y, al jugarla, qué busca. `recall`: solo el
 * tablero. En los dos, el castigo de un error del rival se busca sin ayuda (con pista si se pide).
 */
export function LineRun({
  guide,
  line,
  mode,
  start,
  chip,
  title,
  onExit,
  onDone,
}: {
  guide: Guide
  line: GuideLine
  mode: 'learn' | 'recall'
  /** Media jugada del rival desde la que se juega (0 = desde el principio). */
  start: number
  chip?: ReactNode
  title: string
  onExit: () => void
  onDone: (errors: Set<number>) => void
}) {
  const steps = useMemo<LineStep[]>(() => lineSteps(repLine(guide, line).uci, guide.color), [guide, line])
  const noteAt = (i: number): GuideNote | undefined => guide.notes[prefix(line.san, i + 1)]
  const [ply, setPly] = useState(start)
  /** Guiada: tu última jugada se está explicando y espera a «Seguir». */
  const [told, setTold] = useState(false)
  const [errors, setErrors] = useState<Set<number>>(new Set())
  const [hint, setHint] = useState(false)
  const [msg, setMsg] = useState('')
  const [wrong, setWrong] = useState<WrongMove | null>(null)
  const done = useRef(false)

  const step = steps[ply]
  const last = steps[ply - 1] as LineStep | undefined
  const over = ply >= steps.length
  const yours = !over && step.byUser && !told
  /** El rival acaba de equivocarse. */
  const punish = yours && line.mistake === ply - 1
  const showMove = yours && (hint || (mode === 'learn' && !punish))

  const finish = useRef(onDone)
  useEffect(() => {
    finish.current = onDone
  })
  // Mueve el rival (o, de memoria, se acaba la línea).
  useEffect(() => {
    if (told) return
    if (ply < steps.length && steps[ply].byUser) return
    const id = window.setTimeout(() => {
      if (ply < steps.length) setPly(ply + 1)
      else if (!done.current) {
        done.current = true
        finish.current(errors)
      }
    }, RIVAL_MS)
    return () => window.clearTimeout(id)
  }, [ply, told, steps, errors])

  function onMove(uci: string) {
    if (!yours) return
    if (uci === step.uci) {
      if (!errors.has(ply)) juice('correct')
      setHint(false)
      setMsg('')
      setWrong(null)
      setPly(ply + 1)
      if (mode === 'learn') setTold(true)
      return
    }
    const c = new Chess(step.fen)
    const san = playUci(c, uci)?.san ?? uci
    setHint(true)
    if (line.also?.[prefix(line.san, ply)]?.includes(san)) {
      // Otra buena: no es un fallo, pero la línea sigue por la suya.
      setMsg(t('{move} también es buena. Aquí seguimos con {best}.', { move: localSan(san), best: localSan(step.san) }))
      setWrong(null)
      return
    }
    if (line.trap && ply === line.from + 1) {
      // En una trampa, la jugada buena de siempre no es un fallo: es que aquí toca el cebo.
      setMsg(t('Aquí el cebo es {move}. Juégalo para seguir.', { move: localSan(step.san) }))
      setWrong(null)
      return
    }
    const bait = baitOf(guide, step.fen, san)
    if (bait) {
      setMsg(t('¡Eso es una trampa de esta guía! La tienes en «Trampas». Aquí seguimos con {best}.', { best: localSan(step.san) }))
      setWrong(null)
      return
    }
    juice('wrong')
    setErrors(new Set(errors).add(ply))
    setMsg(t('Aquí se juega {move}. Juégala para seguir.', { move: localSan(step.san) }))
    setWrong({ fen: step.fen, wrong: uci })
  }
  const askHint = () => {
    setHint(true)
    setErrors(new Set(errors).add(ply))
  }
  const next = () => {
    setTold(false)
    if (over && !done.current) {
      done.current = true
      onDone(errors)
    }
  }
  useHotkeys({ enter: told && next, p: yours && !showMove && askHint })

  const lastNote = last ? noteAt(ply - 1) : undefined
  const fen = over ? fenAfterSans(line.san) : step.fen
  let bubble: { mood: CoachMood; tone?: 'ok' | 'bad' | 'brand'; title: string; text?: string }
  if (told && last) bubble = { mood: 'acierto', tone: 'ok', title: plyLabel(last.ply, last.san), text: lastNote?.text }
  else if (msg) bubble = { mood: wrong ? 'corrige' : 'pista', tone: wrong ? 'bad' : 'brand', title: msg }
  else if (punish) bubble = { mood: 'anima', tone: 'brand', title: line.trap ? t('¡Ha picado con {move}! ¿Cómo lo castigas?', { move: last ? localSan(last.san) : '' }) : t('¡{move} es un error! ¿Cómo lo castigas?', { move: last ? localSan(last.san) : '' }), text: mode === 'learn' ? lastNote?.text : undefined }
  else if (yours && mode === 'learn') bubble = { mood: 'explica', title: t('Juega {move}', { move: localSan(step.san) }), text: last && ply > start ? lastNote?.text : undefined }
  else if (yours) bubble = { mood: 'piensa', title: last && !last.byUser ? t('Te juega {move}. ¿Qué haces?', { move: localSan(last.san) }) : t('Empiezas tú. ¿Qué juegas?') }
  else bubble = { mood: 'piensa', title: over ? t('¡Eso es!') : t('El rival piensa…') }

  return (
    <RunFrame
      title={title}
      chip={chip}
      progress={(ply - start) / Math.max(1, steps.length - start)}
      onExit={onExit}
      board={
        <Board
          fen={fen}
          orientation={guide.color}
          movable={yours ? guide.color : 'none'}
          lastMove={last?.uci}
          arrows={showMove && !wrong ? [step.uci] : undefined}
          redArrows={showMove && wrong ? [step.uci] : undefined}
          blueArrows={told && lastNote?.arrow ? [lastNote.arrow] : undefined}
          onMove={onMove}
          announce={told ? t('Correcto') : wrong ? t('Incorrecto') : undefined}
        />
      }
    >
      <CoachSays mood={bubble.mood} tone={bubble.tone} title={bubble.title} size={44}>
        {(bubble.text || wrong || (told && lastNote?.cost)) && (
          <>
            {bubble.text && <p>{bubble.text}</p>}
            {told && !!lastNote?.cost && <p className="text-sm font-semibold text-gray-300">{costText(lastNote.cost)}</p>}
            {wrong && <WhyWrong move={wrong} showIdea={false} />}
          </>
        )}
      </CoachSays>
      {told && (
        <GameButton icon="bolt" onClick={next}>
          {t('Seguir')}
        </GameButton>
      )}
      {yours && !showMove && <HintButton onClick={askHint} />}
    </RunFrame>
  )
}

/** «¿Y ahora qué?»: colocas tus piezas una a una mientras el rival no mueve. */
export function PlanRun({ guide, plan, onExit, onDone }: { guide: Guide; plan: GuidePlan; onExit: () => void; onDone: () => void }) {
  // Posición antes de cada paso y la jugada en UCI.
  const steps = useMemo(() => {
    let fen = passTurn(fenAfterSans(plan.after))
    return plan.steps.map((s) => {
      const c = new Chess(fen)
      const m = c.move(s.move)
      const at = { fen, uci: m.from + m.to + (m.promotion ?? ''), after: c.fen(), ...s }
      fen = passTurn(c.fen())
      return at
    })
  }, [plan])
  const [i, setI] = useState(0)
  /** El paso `i` ya está jugado: se cuenta. */
  const [told, setTold] = useState(false)
  const [miss, setMiss] = useState(false)
  const s = steps[i]
  const next = () => {
    if (i + 1 >= steps.length) return onDone()
    setTold(false)
    setI(i + 1)
  }
  useHotkeys({ enter: told && next })
  return (
    <RunFrame
      title={t('¿Y ahora qué?')}
      chip={<p className="text-sm text-gray-400">{plan.title}</p>}
      progress={(i + (told ? 1 : 0)) / steps.length}
      onExit={onExit}
      board={
        <Board
          fen={told ? s.after : s.fen}
          orientation={guide.color}
          movable={told ? 'none' : guide.color}
          lastMove={told ? s.uci : undefined}
          arrows={told ? undefined : [s.uci]}
          onMove={(uci) => {
            if (told) return
            if (uci !== s.uci) return setMiss(true)
            juice('correct')
            setMiss(false)
            setTold(true)
          }}
        />
      }
    >
      <CoachSays mood={told ? 'acierto' : 'explica'} tone={told ? 'ok' : undefined} title={told ? localSan(s.move) : t('Juega {move}', { move: localSan(s.move) })} size={44}>
        <p>{told ? s.text : miss ? t('Sigue la flecha: aquí solo colocamos las piezas.') : i === 0 ? t('Coloca tus piezas. El rival se queda quieto para que veas el plan.') : null}</p>
      </CoachSays>
      {told && (
        <GameButton icon="bolt" onClick={next}>
          {t('Seguir')}
        </GameButton>
      )}
    </RunFrame>
  )
}

/** «Lo que no debes hacer»: ves el fallo y lo que pasa; luego juegas tú la buena. */
export function AvoidRun({ guide, avoid, onExit, onDone }: { guide: Guide; avoid: GuideAvoid; onExit: () => void; onDone: () => void }) {
  const [fen, bad] = useMemo(() => {
    const at = fenAfterSans(avoid.after)
    const c = new Chess(at)
    return [at, [avoid.bad, ...sansOf(avoid.reply)].map((san) => {
      const before = c.fen()
      const m = c.move(san)
      return { before, uci: m.from + m.to + (m.promotion ?? ''), after: c.fen(), san: m.san }
    })]
  }, [avoid])
  const good = useMemo(() => {
    const c = new Chess(fen)
    const m = c.move(avoid.good)
    return { uci: m.from + m.to + (m.promotion ?? ''), after: c.fen() }
  }, [avoid, fen])
  const [phase, setPhase] = useState<'bad' | 'try' | 'good'>('bad')
  /** Jugadas del fallo ya vistas. */
  const [shown, setShown] = useState(0)
  const [hint, setHint] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (phase !== 'bad' || shown >= bad.length) return
    const id = window.setTimeout(() => setShown(shown + 1), shown === 0 ? 1200 : 900)
    return () => window.clearTimeout(id)
  }, [phase, shown, bad.length])
  const seen = shown >= bad.length
  const at = phase === 'bad' ? (shown ? bad[shown - 1].after : fen) : phase === 'good' ? good.after : fen
  const toTry = () => setPhase('try')
  const replay = () => setShown(0)
  useHotkeys({ enter: phase === 'bad' && seen ? toTry : phase === 'good' && onDone, p: phase === 'try' && !hint && (() => setHint(true)) })
  return (
    <RunFrame
      title={t('Lo que no debes hacer')}
      chip={<p className="text-sm text-gray-400">{avoid.title}</p>}
      progress={phase === 'bad' ? (0.6 * shown) / bad.length : phase === 'try' ? 0.6 : 1}
      onExit={onExit}
      board={
        <Board
          fen={at}
          orientation={guide.color}
          movable={phase === 'try' ? guide.color : 'none'}
          lastMove={phase === 'bad' ? bad[shown - 1]?.uci : phase === 'good' ? good.uci : undefined}
          redArrows={phase === 'bad' && shown === 0 ? [bad[0].uci] : undefined}
          arrows={phase === 'try' && hint ? [good.uci] : undefined}
          onMove={(uci) => {
            if (phase !== 'try') return
            if (uci === good.uci) {
              juice('correct')
              setMsg('')
              return setPhase('good')
            }
            juice('wrong')
            setHint(true)
            setMsg(uci === bad[0].uci ? t('Esa es la que no. Prueba con la flecha.') : t('Aquí se juega {move}. Juégala para seguir.', { move: localSan(avoid.good) }))
          }}
        />
      }
    >
      {phase === 'bad' && (
        <CoachSays mood="corrige" tone="bad" title={t('Si juegas {move}…', { move: localSan(avoid.bad) })} size={44}>
          {seen && <p>{avoid.text}</p>}
        </CoachSays>
      )}
      {phase === 'try' && <CoachSays mood={msg ? 'corrige' : 'piensa'} tone={msg ? 'bad' : undefined} title={msg || t('Ahora tú: ¿qué juegas en su lugar?')} size={44} />}
      {phase === 'good' && (
        <CoachSays mood="acierto" tone="ok" title={localSan(avoid.good)} size={44}>
          <p>{avoid.why}</p>
        </CoachSays>
      )}
      {phase === 'bad' && seen && (
        <div className="flex flex-wrap items-center gap-2">
          <GameButton icon="bolt" onClick={toTry}>
            {t('Jugar la buena')}
          </GameButton>
          <button className="btn" onClick={replay}>
            <Icon name="refresh" size={18} /> {t('Verlo otra vez')}
          </button>
        </div>
      )}
      {phase === 'try' && !hint && <HintButton onClick={() => setHint(true)} />}
      {phase === 'good' && (
        <GameButton icon="bolt" onClick={onDone}>
          {t('Seguir')}
        </GameButton>
      )}
    </RunFrame>
  )
}
