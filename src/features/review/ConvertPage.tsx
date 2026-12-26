import { useEffect, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { gradeCard } from '../../lib/db'
import { Rating } from '../../lib/srs'
import { HOLD_MOVES, HOLD_TRIES, holdRating, keepsAdvantage, spotStatus, type ConvertSpot } from '../../lib/convert'
import { acceptableAlternative, CLASS_INFO, numberedLine, THE_PIECE, type EngineLine } from '../../lib/review'
import { playUci } from '../../lib/chess'
import { localSan } from '../../lib/openings'
import { newSessionId, nextCombo, type SessionResult } from '../../lib/session'
import { XP } from '../../lib/xp'
import { decimal } from '../../lib/format'
import MiniBoard from '../board/MiniBoard'
import Board from '../board/Board'
import { getEngine } from '../engine/engine'
import { award } from '../gamification/store'
import SessionEnd from '../gamification/SessionEnd'
import { ComboBadge } from '../../ui/game'
import { juice } from '../../ui/juice'
import { BoardCelebration, CoachBubble } from './ReviewCoach'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { CoachSays, GlyphTile } from '../../ui/kit'
import { CONVERT_COLOR, useConvertSpots } from './convertSpots'
import { t } from '../../i18n'


/** «+3,5» o «M3» desde el usuario. */
const advantageText = (s: Pick<ConvertSpot, 'score' | 'mate'>) => (s.mate !== undefined ? `M${s.mate}` : `+${decimal(s.score / 100)}`)

interface Nav {
  onOpen: (spotId: string) => void
  onExit: () => void
  onOpenGame: (gameId: string, ply?: number) => void
}

/** «Remata tu ventaja» (NEW-003): lista de posiciones ganadas que se escaparon, o una de ellas para jugarla. */
export default function ConvertPage({ spotId, nav }: { spotId?: string; nav: Nav }) {
  const [version, setVersion] = useState(0)
  const st = useConvertSpots(version)
  if (!st) return <section className="card h-40 animate-pulse" aria-busy="true" />
  if (spotId) {
    const spot = st.spots.find((s) => s.id === spotId)
    if (!spot)
      return (
        <Notice title={t('Posición no encontrada')} icon="target" actions={[{ label: t('Volver'), primary: true, onClick: nav.onExit }]}>
          {t('Puede que la partida ya no esté en este dispositivo.')}
        </Notice>
      )
    const k = st.pending.findIndex((s) => s.id === spotId)
    const next = st.pending.find((s, i) => s.id !== spotId && (k < 0 || i > k)) ?? st.pending.find((s) => s.id !== spotId)
    return <HoldRunner key={spot.id} spot={spot} next={next} nav={nav} onGraded={() => setVersion((v) => v + 1)} />
  }

  const { spots, cards, pending, now } = st
  if (!spots.length)
    return (
      <div className="space-y-4">
        <Header onExit={nav.onExit} />
        <CoachSays mood="explica" title={t('Nada que rematar')} size={64}>
          <p>{t('Aquí saldrán las partidas que ibas ganando y no ganaste.')}</p>
        </CoachSays>
      </div>
    )
  return (
    <div className="space-y-5">
      <Header onExit={nav.onExit} />
      <div
        className="flex items-center gap-3 rounded-[var(--radius-card)] bg-brand-field p-4 text-white"
        style={{ backgroundImage: `radial-gradient(circle at 85% 20%, color-mix(in srgb, ${CONVERT_COLOR} 40%, transparent), transparent 60%)` }}
      >
        <GlyphTile icon="trophy" color={CONVERT_COLOR} size={52} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight">{pending.length ? t('Ibas ganando…') : t('¡Todas rematadas!')}</p>
          <p className="text-sm text-white/75">{pending.length ? t('Mantén la ventaja 3 jugadas.') : t('Volverán para repasar.')}</p>
        </div>
        <span className="figure text-2xl tabular-nums text-[#c6f432]" aria-label={t('{n} pendientes', { n: pending.length })}>
          {pending.length}
        </span>
      </div>
      {pending[0] && (
        <button className="btn btn-primary min-h-12 w-full gap-2 rounded-full text-base" onClick={() => nav.onOpen(pending[0].id)} data-testid="convert-start">
          <Icon name="play" size={18} />
          {t('Empezar')}
        </button>
      )}
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {spots.map((s) => {
          const status = spotStatus(s, cards, now)
          return (
            <li key={s.id}>
              <button
                className={`card flex h-full w-full items-center gap-3 p-2.5 text-left transition-[background-color,transform] hover:bg-gray-700 active:scale-[0.98] ${status === 'done' ? 'opacity-70' : ''}`}
                onClick={() => nav.onOpen(s.id)}
                data-testid="convert-card"
              >
                <span className="relative">
                  <MiniBoard fen={s.fen} orientation={s.side} size={64} className="rounded-[10px]" />
                  {status !== 'new' && (
                    <span
                      className={`absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full text-gray-900 shadow ${status === 'due' ? 'bg-[#ffd25c]' : 'bg-ok'}`}
                      role="img"
                      aria-label={status === 'due' ? t('Toca repasar') : t('Rematada')}
                    >
                      {status === 'due' ? <span className="text-sm font-black">↻</span> : <Icon name="check" size={14} />}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="figure block text-xl leading-tight" style={{ color: `color-mix(in srgb, ${CONVERT_COLOR} 70%, var(--color-gray-50))` }}>
                    {advantageText(s)}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-gray-300">
                    {s.result === 'loss' ? t('Perdiste contra {name}', { name: s.opponent }) : t('Tablas contra {name}', { name: s.opponent })}
                  </span>
                </span>
                <Icon name="play" size={18} />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Header({ onExit }: { onExit: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <button className="btn btn-ghost -ml-2 px-2" onClick={onExit} aria-label={t('Volver al informe')}>
        <Icon name="back" />
      </button>
      <h1 className="text-2xl">{t('Remata tu ventaja')}</h1>
    </div>
  )
}

/** Fase del reto: el motor mira la posición, juegas, se comprueba, acierto/fallo, responde el rival. */
type Phase = 'think' | 'play' | 'checking' | 'ok' | 'fail' | 'reply'

const sameMove = (a: string, b: string) => a.slice(0, 4) === b.slice(0, 4) && (a[4] ?? 'q') === (b[4] ?? 'q')
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/** Reto corto: mantener la ventaja `HOLD_MOVES` jugadas, con los intentos y pistas de «Reintentar». */
function HoldRunner({ spot, next, nav, onGraded }: { spot: ConvertSpot; next?: ConvertSpot; nav: Nav; onGraded: () => void }) {
  /** Posición a resolver (tú al turno) y lo que enseña el tablero ahora. */
  const [pos, setPos] = useState<{ fen: string; last?: string }>({ fen: spot.fen })
  const [shown, setShown] = useState<{ fen: string; last?: string }>({ fen: spot.fen })
  const [step, setStep] = useState(0)
  const [tries, setTries] = useState(0)
  const [phase, setPhase] = useState<Phase>('think')
  const [best, setBest] = useState<EngineLine | null>(null)
  const [wrong, setWrong] = useState<string>()
  const [okSan, setOkSan] = useState('')
  /** Resultado por jugada: true a la primera, false con ayuda, null perdida. */
  const [marks, setMarks] = useState<(boolean | null)[]>([])
  const [combo, setCombo] = useState(0)
  const [result, setResult] = useState<SessionResult | null>(null)
  const stats = useRef({ firstTry: 0, failed: 0, bestCombo: 0, combo: 0 })
  const live = useRef(true)
  const boardRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])

  // El motor busca la mejor jugada de cada posición (pistas y, si fallas, la solución).
  useEffect(() => {
    if (phase !== 'think') return
    getEngine()
      .lines(pos.fen, 12, 1)
      .then(
        (e) => live.current && (setBest(e.lines[0] ?? null), setPhase('play')),
        () => live.current && (setBest(null), setPhase('play')),
      )
  }, [phase, pos.fen])

  const finish = async (s: typeof stats.current) => {
    const r = holdRating(s.firstTry, s.failed)
    await gradeCard('convert', spot.id, spot.gameId, r === 'good' ? Rating.Good : r === 'hard' ? Rating.Hard : Rating.Again).catch(() => {})
    const xp = await award('mistake', XP.mistakeSolved, `${spot.id}:ok`).then((a) => a.amount, () => 0)
    if (live.current) setResult({ kind: 'practice', total: HOLD_MOVES, firstTry: s.firstTry, bestCombo: s.bestCombo, xp, id: newSessionId() })
  }

  /** Tras tu jugada (o la buena, si fallaste): termina o responde el rival y pasa a la siguiente. */
  const advance = async (afterFen: string, reply: string | undefined) => {
    const c = new Chess(afterFen)
    if (step + 1 >= HOLD_MOVES || c.isGameOver() || !reply) return finish(stats.current)
    setPhase('reply')
    await wait(450)
    if (!live.current) return
    playUci(c, reply)
    const nextPos = { fen: c.fen(), last: reply }
    setPos(nextPos)
    setShown(nextPos)
    setStep(step + 1)
    setTries(0)
    setWrong(undefined)
    setBest(null)
    setPhase('think')
  }

  const mark = (m: boolean | null) => {
    const s = stats.current
    const first = m === true
    s.combo = nextCombo(s.combo, first)
    s.bestCombo = Math.max(s.bestCombo, s.combo)
    if (first) s.firstTry++
    if (m === null) s.failed++
    setCombo(s.combo)
    setMarks((x) => [...x, m])
  }

  const onMove = async (uci: string) => {
    if (phase !== 'play') return
    const c = new Chess(pos.fen)
    const mv = playUci(c, uci)
    if (!mv) return
    setShown({ fen: c.fen(), last: uci })
    setPhase('checking')
    let ok = c.isCheckmate() || (!!best?.pv[0] && sameMove(uci, best.pv[0]))
    let reply: string | undefined = best?.pv[1]
    if (!c.isGameOver()) {
      try {
        const a = (await getEngine().lines(c.fen(), 12, 1)).lines[0]
        reply = a?.pv[0]
        if (!ok && a) ok = keepsAdvantage(a, spot.score) || (!!best && acceptableAlternative(best, { cp: a.cp !== undefined ? -a.cp : undefined, mate: a.mate !== undefined ? -a.mate : undefined }))
      } catch {
        ok = true
      }
    }
    if (!live.current) return
    if (ok) {
      mark(tries === 0 ? true : false)
      juice(stats.current.combo >= 2 ? 'combo' : 'correct', { el: boardRef.current, combo: stats.current.combo })
      setOkSan(localSan(mv.san))
      setPhase('ok')
      await wait(700)
      if (live.current) await advance(c.fen(), reply)
      return
    }
    const n = tries + 1
    setTries(n)
    setWrong(uci)
    juice('wrong', { el: boardRef.current })
    if (n < HOLD_TRIES || !best?.pv[0]) {
      setShown(pos)
      setPhase('play')
      return
    }
    // Sin más intentos: se enseña la buena, se juega y se sigue.
    mark(null)
    setShown(pos)
    setPhase('fail')
    await wait(1800)
    if (!live.current) return
    const b = new Chess(pos.fen)
    playUci(b, best.pv[0])
    setShown({ fen: b.fen(), last: best.pv[0] })
    await wait(400)
    if (live.current) await advance(b.fen(), best.pv[1])
  }

  if (result)
    return (
      <SessionEnd
        result={result}
        primary={
          next
            ? {
                label: t('Siguiente'),
                onClick: () => {
                  onGraded()
                  nav.onOpen(next.id)
                },
                testId: 'convert-next',
              }
            : { label: t('Volver a la lista'), onClick: nav.onExit }
        }
        actions={[{ label: t('Ver la partida'), onClick: () => nav.onOpenGame(spot.gameId, spot.ply) }, ...(next ? [{ label: t('Volver a la lista'), onClick: nav.onExit }] : [])]}
      />
    )

  const bestUci = best?.pv[0]
  const hints = phase === 'play' && bestUci ? (tries >= 2 ? [bestUci.slice(0, 2), bestUci.slice(2, 4)] : tries === 1 ? [bestUci.slice(0, 2)] : undefined) : undefined
  const hintPiece = bestUci ? new Chess(pos.fen).get(bestUci.slice(0, 2) as never) : undefined
  const shout =
    phase === 'ok'
      ? t('¡Eso es! {move}', { move: okSan })
      : phase === 'fail'
        ? t('La buena era {move}. ¡La próxima!', { move: bestUci ? numberedLine(pos.fen, [bestUci], 1) : '' })
        : phase === 'checking'
          ? t('Comprobando…')
          : phase === 'reply'
            ? t('Responde {name}…', { name: spot.opponent })
            : tries === 1 && hintPiece
              ? t('No es esa. Pista: mueve {piece}.', { piece: THE_PIECE[hintPiece.type] })
              : tries >= 2
                ? t('¡Casi! Mira las casillas marcadas.')
                : step === 0
                  ? t('Ibas {adv}. ¡No la sueltes!', { adv: advantageText(spot) })
                  : t('¡Sigue así!')
  const mood = phase === 'ok' ? 'celebra' : phase === 'fail' ? 'anima' : phase === 'checking' || phase === 'think' || phase === 'reply' ? 'piensa' : tries ? 'corrige' : 'pista'

  return (
    <div className="mx-auto max-w-[520px] space-y-3">
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost -ml-2 px-2" onClick={nav.onExit} aria-label={t('Volver a la lista')}>
          <Icon name="back" />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-xl">{t('Mantén la ventaja')}</h1>
        <ComboBadge combo={combo} />
        <span className="figure text-lg tabular-nums" style={{ color: `color-mix(in srgb, ${CONVERT_COLOR} 70%, var(--color-gray-50))` }}>
          {advantageText(spot)}
        </span>
      </div>
      {/* Las 3 jugadas que hay que aguantar. */}
      <div className="flex gap-2" role="img" aria-label={t('Jugada {n} de {total}', { n: Math.min(step + 1, HOLD_MOVES), total: HOLD_MOVES })} data-testid="hold-steps">
        {Array.from({ length: HOLD_MOVES }, (_, i) => {
          const m = marks[i]
          const bg = m === true ? 'bg-ok' : m === false ? 'bg-[#ffd25c]' : m === null ? 'bg-coral' : i === step ? '' : 'bg-gray-700'
          return (
            <span
              key={i}
              className={`grid h-9 flex-1 place-items-center rounded-full text-gray-900 transition-colors ${bg} ${i === step && m === undefined ? 'animate-pulse' : ''}`}
              style={i === step && m === undefined ? { background: `color-mix(in srgb, ${CONVERT_COLOR} 45%, transparent)` } : undefined}
            >
              {m === undefined ? <span className="font-display font-bold text-gray-100">{i + 1}</span> : m === null ? <Icon name="close" size={18} /> : <Icon name="check" size={18} />}
            </span>
          )
        })}
      </div>
      <div ref={boardRef} className="relative">
        <Board
          key={`${step}-${tries}-${phase === 'fail'}`}
          fen={shown.fen}
          orientation={spot.side}
          movable={phase === 'play' ? spot.side : 'none'}
          onMove={onMove}
          lastMove={shown.last}
          highlights={hints}
          arrows={phase === 'fail' && bestUci ? [bestUci] : undefined}
          redArrows={phase === 'fail' && wrong ? [wrong] : undefined}
        />
        {phase === 'ok' && <BoardCelebration key={`ok${step}`} cls="best" />}
      </div>
      <CoachBubble mood={mood} shout={shout} color={phase === 'ok' ? CLASS_INFO.best.ink : undefined}>
        <span className="inline-flex gap-1" aria-label={t('Intentos')}>
          {Array.from({ length: HOLD_TRIES }, (_, i) => (
            <span key={i} className={`h-2.5 w-6 rounded-full ${i < tries ? 'bg-coral' : 'bg-gray-700'}`} />
          ))}
        </span>
      </CoachBubble>
    </div>
  )
}
