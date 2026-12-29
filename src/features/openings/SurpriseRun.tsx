import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { botFor, chooseBotMove, lineScore } from '../../lib/bot'
import { playUci, sanLineToUci } from '../../lib/chess'
import { Chess } from '../../lib/chessjs'
import { baitOf, fenAfterSans, FEW_GAMES, guideTurn, prefix, sansOf, type Guide, type GuideLine, type GuideStats } from '../../lib/guide'
import { goodEnough, rivalSlipped, tellMove, type Shown } from '../../lib/offScript'
import { pickSurprise, surprises, type Surprise } from '../../lib/openingBook'
import { localSan } from '../../lib/openings'
import type { EngineLine } from '../../lib/review'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import { openingXp } from '../../lib/xp'
import { t } from '../../i18n'
import type { CoachMood } from '../../ui/coachPrefs'
import { ComboBadge, GameButton } from '../../ui/game'
import { useHotkeys } from '../../ui/hotkeys'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { CoachSays } from '../../ui/kit'
import Notice from '../../ui/Notice'
import Board from '../board/Board'
import { getEngine } from '../engine/engine'
import WhyWrong, { type WrongMove } from '../engine/WhyWrong'
import SessionEnd from '../gamification/SessionEnd'
import { award } from '../gamification/store'
import { plyLabel } from './explorerData'
import { EndFrame } from './GuideParts'
import { LineRun, RunFrame } from './GuideRun'
import { gradeRecall, markGuidePart, repLine } from './guideStore'
import { loadReplies, type Practice } from './openingPractice'

/*
 * «El rival se sale del guion» (docs/plan-aperturas.md, propuesta 11). Se juega la apertura desde el principio y, en algún
 * momento, el rival contesta lo que contesta la gente: algo que ya sabes, un error común o una jugada rara. Si no está en
 * tus líneas, se sigue jugando unas jugadas más con el motor, que dice si la tuya vale y por qué.
 */

/** Sorpresas por tanda. */
const ROUNDS = 3
/** Jugadas tuyas después de que el rival se salga. */
const OWN_MOVES = 4
const RIVAL_MS = 600

interface Outcome {
  ok: number
  total: number
  /** Posición en la que se dejó. */
  fen: string
  /** Lo que se jugaba contra la sorpresa, y por qué. */
  answer: string
  why: string
}

type Start = { list: Surprise[]; seen: (key: string) => boolean }

export default function SurpriseRun({
  practice,
  stats,
  seen,
  level,
  onExit,
  onPlay,
  onLearn,
}: {
  practice: Practice
  /** Frecuencias de la guía; sin ellas, las de los repertorios. */
  stats?: GuideStats
  /** Sorpresas que ya han salido alguna vez. */
  seen: Record<string, number>
  level: number
  onExit: () => void
  onPlay: (fen: string) => void
  onLearn: (line: GuideLine) => void
}) {
  // La tanda se prepara al entrar: lo que se vaya aprendiendo durante ella no la cambia.
  const [first] = useState({ practice, seen })
  const [start, setStart] = useState<Start | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const known = first.practice.lines.filter((l) => l.state !== 'new').map((l) => l.line)
    loadReplies(first.practice.book, stats).then(
      (r) => setStart({ list: surprises(first.practice.book, r, known), seen: (k) => !!first.seen[k] }),
      () => setFailed(true),
    )
  }, [first, stats, attempt])
  if (failed)
    return (
      <Notice
        title={t('No se pudo preparar la partida')}
        actions={[
          { label: t('Reintentar'), primary: true, onClick: () => (setFailed(false), setAttempt((n) => n + 1)) },
          { label: t('Volver'), onClick: onExit },
        ]}
      >
        {t('Comprueba la conexión e inténtalo de nuevo.')}
      </Notice>
    )
  if (!start) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (!start.list.length)
    return (
      <Notice title={t('Aprende antes una línea')} icon="openings" actions={[{ label: t('Volver'), primary: true, onClick: onExit }]}>
        {t('El rival te sorprende en jugadas que ya conoces.')}
      </Notice>
    )
  return <Rounds practice={first.practice} start={start} level={level} onExit={onExit} onPlay={onPlay} onLearn={onLearn} />
}

function Rounds({ practice, start, level, onExit, onPlay, onLearn }: { practice: Practice; start: Start; level: number; onExit: () => void; onPlay: (fen: string) => void; onLearn: (line: GuideLine) => void }) {
  const { guide } = practice.book
  const pick = (avoid: ReadonlySet<string>) => pickSurprise(start.list, { seen: start.seen, state: practice.stateOf, avoid })
  const [id, setId] = useState(newSessionId)
  /** Las de esta visita: no se repiten. */
  const [used, setUsed] = useState<ReadonlySet<string>>(new Set())
  const [now, setNow] = useState<Surprise>(() => pick(new Set())!)
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<'path' | 'off' | 'end'>('path')
  const [slips, setSlips] = useState<ReadonlySet<number>>(new Set())
  const [out, setOut] = useState<Outcome | null>(null)
  const [s, setS] = useState({ ok: 0, combo: 0, best: 0, xp: 0 })
  const [result, setResult] = useState<SessionResult | null>(null)
  const rounds = Math.min(ROUNDS, start.list.length)
  const plies = sansOf(now.before).length

  const next = (fresh = false) => {
    const all = new Set(fresh && used.size + rounds >= start.list.length ? [] : used).add(now.key)
    setUsed(all)
    setNow(pick(all) ?? pick(new Set([now.key])) ?? now)
    setPhase('path')
    setSlips(new Set())
    setOut(null)
    if (fresh) {
      setId(newSessionId())
      setRound(0)
      setS({ ok: 0, combo: 0, best: 0, xp: 0 })
      setResult(null)
    } else setRound(round + 1)
  }

  if (result)
    return (
      <SessionEnd
        result={result}
        primary={{ label: t('Volver a la apertura'), onClick: onExit }}
        actions={[{ label: t('Otra tanda'), testId: 'surprise-again', onClick: () => next(true) }]}
      />
    )

  const chip = (
    <div className="flex min-h-7 items-center gap-2 text-sm text-gray-400">
      {t('{n} de {total}', { n: round + 1, total: rounds })} <ComboBadge combo={s.combo} />
    </div>
  )
  const title = t('El rival se sale del guion')

  /** Fin de una sorpresa: se apunta lo recordado, se da la XP y se enseña lo que había que saber. */
  async function finish(o: Outcome, errors: ReadonlySet<number>) {
    setOut(o)
    setPhase('end')
    const clean = errors.size === 0 && o.ok === o.total
    const combo = nextCombo(s.combo, clean)
    juice(clean ? (combo >= 2 ? 'combo' : 'correct') : 'tap', { combo })
    setS((v) => ({ ...v, ok: v.ok + (clean ? 1 : 0), combo, best: Math.max(v.best, combo) }))
    await markGuidePart(guide.id, now.key)
    const { amount } = clean ? await award('opening', openingXp(1), `surprise:${guide.id}/${now.key}`, { oncePerDay: true }) : { amount: 0 }
    setS((v) => ({ ...v, xp: v.xp + amount }))
  }
  const report = (e: unknown) => console.error('[jaque] Sorpresa:', e)

  if (phase === 'path')
    // Hasta la sorpresa (o, si la contesta una línea, hasta el final de esa línea).
    return (
      <LineRun
        key={`${id}:${round}`}
        guide={guide}
        line={now.line ?? { ...now.path, san: now.before, from: 0, mistake: undefined }}
        mode="recall"
        start={0}
        title={title}
        chip={chip}
        onExit={onExit}
        onDone={(errors) => {
          if (!now.line) {
            setSlips(errors)
            // Por el mismo camino se pasa varias veces: de lo acertado solo cuenta lo que tocaba repasar.
            void gradeRecall(repLine(guide, now.path).id, errors, { to: plies, dueOnly: true }).catch(report)
            return setPhase('off')
          }
          const sans = sansOf(now.line.san)
          const mine = sans.map((_, i) => i).filter((i) => i > plies && guideTurn(guide.color, i))
          void gradeRecall(repLine(guide, now.line).id, errors, { dueOnly: true }).catch(report)
          const key = prefix(now.line.san, plies + 2)
          const fen = fenAfterSans(prefix(now.line.san, plies + 1))
          const uci = sanLineToUci(fen, [sans[plies + 1]])[0]
          void finish(
            {
              ok: mine.filter((i) => !errors.has(i)).length,
              total: mine.length,
              fen: fenAfterSans(now.line.san),
              answer: plyLabel(plies + 1, sans[plies + 1]),
              why: guide.notes[key]?.text ?? tellMove(fen, uci, []),
            },
            errors,
          ).catch(report)
        }}
      />
    )
  if (phase === 'off')
    return <OffScript key={`${id}:${round}`} guide={guide} surprise={now} level={level} title={title} chip={chip} onExit={onExit} onDone={(o) => void finish(o, slips).catch(report)} />

  if (!out) return null
  const last = round + 1 >= rounds
  const reply = plyLabel(plies, now.reply)
  const unseen = now.line && practice.stateOf(now.line) === 'new' ? now.line : undefined
  return (
    <EndFrame title={title} san={now.before} fen={out.fen} guide={guide} onExit={onExit}>
      <CoachSays mood={out.ok === out.total ? 'celebra' : 'acierto'} tone="ok" title={out.answer ? t('Contra {reply}, juega {move}', { reply, move: out.answer }) : t('Te jugó {reply}', { reply })} size={44}>
        <p className="figure text-2xl text-ok" data-testid="surprise-score">
          {out.ok}/{out.total}
        </p>
        {out.why && <p>{out.why}</p>}
      </CoachSays>
      <GameButton
        icon="bolt"
        className="w-full"
        onClick={() => (last ? setResult({ kind: 'practice', total: rounds, firstTry: s.ok, bestCombo: s.best, xp: s.xp, id }) : next())}
      >
        <span data-testid="surprise-next">{last ? t('Ver resultado') : t('Otra sorpresa')}</span>
      </GameButton>
      <div className="flex flex-wrap gap-2">
        {unseen && (
          <button className="btn" onClick={() => onLearn(unseen)}>
            <Icon name="lessons" size={18} /> {t('Aprender esta respuesta')}
          </button>
        )}
        {!new Chess(out.fen).isGameOver() && (
          <button className="btn" onClick={() => onPlay(out.fen)}>
            <Icon name="swords" size={18} /> {t('Seguir jugando')}
          </button>
        )}
      </div>
    </EndFrame>
  )
}

// ── Fuera del guion ────────────────────────────────────────────────────────────────────────────────────────────

/** Análisis que nadie corta; si otra pantalla lo para a medias, se pide otra vez. Lanza si el motor no va. */
async function look(fen: string, depth: number, multipv: number, movetime: number): Promise<EngineLine[]> {
  for (let i = 0; ; i++) {
    const r = await getEngine().lines(fen, depth, multipv, movetime)
    if (r.lines.length && (!r.stopped || i >= 2)) return r.lines
    if (i >= 2) throw new Error('Sin análisis')
  }
}

interface Turn {
  fen: string
  lines: EngineLine[]
  /** La jugada del rival. */
  rival: Shown
  /** El rival se acaba de equivocar. */
  slip: boolean
}

function OffScript({ guide, surprise, level, title, chip, onExit, onDone }: { guide: Guide; surprise: Surprise; level: number; title: string; chip: ReactNode; onExit: () => void; onDone: (o: Outcome) => void }) {
  const from = useMemo(() => fenAfterSans(surprise.before), [surprise])
  const ply0 = sansOf(surprise.before).length
  /** Posición desde la que mueve el rival. */
  const [rivalAt, setRivalAt] = useState(from)
  const [turn, setTurn] = useState<Turn | null>(null)
  /** Tu jugada, ya dada por buena y explicada. */
  const [told, setTold] = useState<{ fen: string; move: Shown; text: string } | null>(null)
  const [checking, setChecking] = useState(false)
  const [wrong, setWrong] = useState<WrongMove | null>(null)
  const [hint, setHint] = useState(false)
  const [score, setScore] = useState({ ok: 0, total: 0, missed: false })
  const [answer, setAnswer] = useState({ answer: '', why: '' })
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
      getEngine().stop()
    }
  }, [])

  // El rival mueve: la primera vez, su sorpresa; después, como alguien de tu nivel. Al enseñarla ya se sabe qué vale contra ella.
  useEffect(() => {
    let on = true
    const bot = botFor(level)
    void (async () => {
      const t0 = performance.now()
      const first = rivalAt === from
      const before = await look(rivalAt, first ? 12 : bot.depth, first ? 1 : bot.multipv, first ? 800 : bot.movetime)
      if (!on) return
      const c = new Chess(rivalAt)
      const m = first ? c.move(surprise.reply) : playUci(c, chooseBotMove(null, before, bot) ?? '')
      if (!m) throw new Error('Sin jugada')
      const fen = c.fen()
      const lines = c.isGameOver() ? [] : await look(fen, 14, 3, 1500)
      await new Promise((ok) => setTimeout(ok, Math.max(0, RIVAL_MS - (performance.now() - t0))))
      if (on) setTurn({ fen, lines, rival: { san: m.san, uci: m.from + m.to + (m.promotion ?? '') }, slip: rivalSlipped(before, lines) })
    })().catch((e) => {
      if (!on) return
      console.error('[jaque] Fuera del guion:', e)
      setFailed(true)
    })
    return () => {
      on = false
    }
  }, [rivalAt, from, surprise, level, attempt])

  const best = turn?.lines[0]
  const over = !!turn && !turn.lines.length
  const yours = !!turn && !over && !told && !checking

  async function onMove(uci: string) {
    if (!yours || !turn || !best) return
    const c = new Chess(turn.fen)
    const m = playUci(c, uci)
    if (!m) return
    let pv = turn.lines.find((l) => l.pv[0] === uci)?.pv.slice(1)
    let value: number | null = null
    if (c.isCheckmate()) value = lineScore({ mate: 1 })
    else if (c.isGameOver()) value = 0
    else {
      const line = turn.lines.find((l) => l.pv[0] === uci)
      if (line) value = lineScore(line)
      else {
        setChecking(true)
        try {
          const [reply] = await look(c.fen(), 13, 1, 1200)
          value = -lineScore(reply)
          pv = reply.pv
        } catch (e) {
          console.error('[jaque] Fuera del guion:', e)
          if (live.current) setFailed(true)
        }
        if (!live.current) return
        setChecking(false)
        if (value === null) return
      }
    }
    // Un cebo de la guía no es lo mejor, pero lo has puesto a propósito.
    const bait = baitOf(guide, turn.fen, m.san)
    if (!bait && !goodEnough(lineScore(best), value)) {
      juice('wrong')
      setScore((s) => ({ ...s, missed: true }))
      setHint(true)
      setWrong({ fen: turn.fen, wrong: uci })
      return
    }
    juice('correct')
    const move = { san: m.san, uci }
    const text = bait?.text ?? tellMove(turn.fen, uci, pv ?? [], turn.rival, score.total === 0)
    // Lo que hay que recordar contra la sorpresa.
    if (score.total === 0) setAnswer({ answer: plyLabel(ply0 + 1, m.san), why: text })
    setScore((s) => ({ ok: s.ok + (s.missed ? 0 : 1), total: s.total + 1, missed: false }))
    setWrong(null)
    setHint(false)
    setTold({ fen: c.fen(), move, text })
  }

  const done = () => onDone({ ok: score.ok, total: score.total, fen: told?.fen ?? turn?.fen ?? from, ...answer })
  const askHint = () => {
    setHint(true)
    setScore((s) => ({ ...s, missed: true }))
  }
  const next = () => {
    if (!told) return over ? done() : undefined
    if (score.total >= OWN_MOVES || new Chess(told.fen).isGameOver()) return done()
    setRivalAt(told.fen)
    setTurn(null)
    setTold(null)
  }
  useHotkeys({ enter: (told || over) && next, p: yours && !hint && askHint })

  if (failed)
    return (
      <Notice
        title={t('El ordenador no responde')}
        actions={[
          { label: t('Reintentar'), primary: true, onClick: () => (setFailed(false), setChecking(false), turn ? undefined : setAttempt((n) => n + 1)) },
          { label: t('Volver'), onClick: onExit },
        ]}
      >
        {t('Hace falta para comprobar tus jugadas.')}
      </Notice>
    )

  const surprised = score.total === 0
  const ply = ply0 + 2 * score.total
  const label = turn ? plyLabel(told ? ply - 2 : ply, turn.rival.san) : ''
  let bubble: { mood: CoachMood; tone?: 'ok' | 'bad' | 'brand'; title: string; text?: string }
  if (told) bubble = { mood: 'acierto', tone: 'ok', title: plyLabel(ply - 1, told.move.san), text: told.text }
  else if (!turn) bubble = { mood: 'piensa', title: t('El rival piensa…') }
  else if (over) bubble = { mood: 'acierto', tone: 'brand', title: t('La partida se acaba aquí') }
  else if (wrong && best) bubble = { mood: 'corrige', tone: 'bad', title: t('Había algo mejor: {move}. Juégala para seguir.', { move: localSan(sanOf(turn.fen, best.pv[0])) }) }
  else if (checking) bubble = { mood: 'piensa', title: t('Miro tu jugada…') }
  else if (surprised) {
    // Si falla, la idea de su jugada no se cuenta: lo que importa es el fallo.
    const idea = turn.slip ? t('Es un error. ¿Cómo lo aprovechas?') : tellMove(from, turn.rival.uci, best?.pv ?? [])
    bubble = { mood: 'anima', tone: 'brand', title: t('¡Se sale del guion! Te juega {move}.', { move: label }), text: idea }
  } else bubble = { mood: 'piensa', title: turn.slip ? t('{move} es un error. ¿Cómo lo aprovechas?', { move: label }) : t('Te juega {move}. ¿Qué haces?', { move: label }) }

  const fen = told?.fen ?? turn?.fen ?? rivalAt
  return (
    <RunFrame title={title} chip={chip} progress={score.total / OWN_MOVES} onExit={onExit} board={
      <Board
        fen={fen}
        orientation={guide.color}
        movable={yours ? guide.color : 'none'}
        lastMove={told?.move.uci ?? turn?.rival.uci}
        arrows={yours && hint && !wrong && best ? [best.pv[0]] : undefined}
        redArrows={yours && wrong && best ? [best.pv[0]] : undefined}
        onMove={(u) => void onMove(u)}
        announce={told ? t('Correcto') : wrong ? t('Incorrecto') : undefined}
      />
    }>
      <div data-testid="off-script" data-best={best?.pv[0]}>
        <CoachSays mood={bubble.mood} tone={bubble.tone} title={bubble.title} size={44}>
          {(bubble.text || wrong) && (
            <>
              {bubble.text && <p>{bubble.text}</p>}
              {wrong && best && (
                <>
                  <p>{tellMove(turn!.fen, best.pv[0], best.pv.slice(1), turn!.rival)}</p>
                  <WhyWrong move={wrong} showIdea={false} />
                </>
              )}
            </>
          )}
        </CoachSays>
      </div>
      {surprised && turn && !told && (
        <p className="text-sm text-gray-400" data-testid="surprise-share">
          {surprise.pct < 1 ? t('Muy rara, pero puede pasar') : t('La juegan {n} de cada 100 rivales', { n: surprise.pct })}
          {surprise.of < FEW_GAMES && ` · ${t('pocos datos')}`}
        </p>
      )}
      {(told || over) && (
        <GameButton icon="bolt" onClick={next}>
          {t('Seguir')}
        </GameButton>
      )}
      {yours && !hint && (
        <button className="btn" onClick={askHint}>
          <Icon name="bulb" size={18} /> {t('Pista')}
        </button>
      )}
    </RunFrame>
  )
}

function sanOf(fen: string, uci: string): string {
  return playUci(new Chess(fen), uci)?.san ?? uci
}
