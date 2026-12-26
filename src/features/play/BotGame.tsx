import { useBotEvalBar, useConfirmMove } from '../../ui/movePrefs'
import { useHotkeys } from '../../ui/hotkeys'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import GameClock from './GameClock'
import type { Clock } from '../../lib/pace'
import { drawText, gameStatus, moveToUci, playUci, type Color } from '../../lib/chess'
import { botAcceptsDraw, chooseBotMove, lineScore, type BotProfile, type GameOutcome } from '../../lib/bot'
import { moveProbs, pickMaiaMove } from '../../lib/maia/net'
import type { MaiaWeights } from '../../lib/maia/weights'
import { explainWrong } from '../../lib/whyWrong'
import { getEngine } from '../engine/engine'
import EvalBar from '../../ui/EvalBar'
import { whitePov } from '../../lib/uci'
import type { Score } from '../../lib/review'
import { CoachSays, GlyphTile } from '../../ui/kit'
import Icon, { type IconName } from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { localSan } from '../../lib/openings'
import { botLook } from './botLook'
import { t } from '../../i18n'

export interface Aids {
  /** Aviso antes de dejar una pieza sin defensa o permitir mate en una. */
  warn: boolean
  hint: boolean
  undo: boolean
}

export interface GameResult {
  outcome: GameOutcome
  termination: string
  /** Jugadas en SAN inglesa desde `startFen`. */
  moves: string[]
  practice: boolean
  fens: string[]
  /** Evaluaciones del rival (cp desde su lado, `lineScore`) por índice de posición. */
  evals: Record<number, number>
  /** Con reloj: segundos que quedaban tras cada jugada (los del rival no bajan). */
  clocks?: number[]
}

/** Lo que te queda de reloj (ms) y lo que quedaba tras cada jugada (s): para retomar la partida. */
export interface ClockState {
  left: number
  clocks: number[]
}

/** Lo que ve un árbitro externo (`judge`): la partida hasta ahora. */
export interface JudgeInput {
  fens: string[]
  sans: string[]
  evals: Record<number, number>
}

interface Props {
  startFen: string
  color: Color
  bot: BotProfile
  /** NEW-014: red de Maia del rival «humano» (sin ella, juega el rival «entrenador»). */
  maia?: MaiaWeights | null
  aids: Aids
  /** Jugadas ya hechas (SAN) para retomar una partida a medias. */
  initialMoves?: string[]
  initialPractice?: boolean
  /** Partida con reloj (solo el tuyo: el rival contesta al momento). `initialTime`, al retomarla. */
  clock?: Clock
  initialTime?: ClockState
  /** Cada jugada, y cada segundo si hay reloj (para guardar la partida a medias). */
  onProgress?: (moves: string[], practice: boolean, time?: ClockState) => void
  onEnd?: (r: GameResult) => void
  /** Botones bajo el resultado (revancha, ver análisis…). */
  endActions?: (r: GameResult) => ReactNode
  /**
   * NEW-002: decide el final en lugar de las reglas normales (objetivo de una práctica). Devuelve null para
   * seguir; se llama en cada posición, también cuando la partida ha terminado por las reglas.
   */
  judge?: (g: JudgeInput) => { outcome: GameOutcome; termination: string } | null
  /** Sustituye el bocadillo del resultado (y `endActions`). */
  renderEnd?: (r: GameResult) => ReactNode
  /** Botón de ofrecer tablas (por defecto, sí). */
  drawOffer?: boolean
  /** Barra de ventaja junto al tablero (partidas contra el entrenador; nunca en lecciones). Respeta el ajuste. */
  evalBar?: boolean
  /** Texto bajo el nombre del rival (por defecto, su nivel). */
  botSub?: string
  /** Encima y debajo de la columna de la partida (enunciado, pie de la lección…). */
  before?: ReactNode
  after?: ReactNode
}

interface Ply {
  fen: string
  san?: string
  uci?: string
  /** Reloj tras la jugada (s). */
  clock?: number
}

function replay(startFen: string, sans: string[], clocks: number[] = []): Ply[] {
  const c = new Chess(startFen)
  const out: Ply[] = [{ fen: startFen }]
  for (const [i, s] of sans.entries()) {
    try {
      const m = c.move(s)
      out.push({ fen: c.fen(), san: m.san, uci: moveToUci(m), clock: clocks[i] })
    } catch {
      break
    }
  }
  return out
}

const sideOf = (fen: string): Color => (fen.split(' ')[1] === 'w' ? 'white' : 'black')

/** Partida contra un rival del entrenador desde `startFen`, con ayudas opcionales. */
export default function BotGame({ startFen, color, bot, maia, aids, initialMoves, initialPractice, clock, initialTime, onProgress, onEnd, endActions, judge, renderEnd, drawOffer = true, evalBar = false, botSub, before, after }: Props) {
  const [plies, setPlies] = useState<Ply[]>(() => replay(startFen, initialMoves ?? [], initialTime?.clocks))
  const [practice, setPractice] = useState(!!initialPractice)
  const [warning, setWarning] = useState<{ uci: string; text: string; square?: string } | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [hintBusy, setHintBusy] = useState(false)
  const [manualEnd, setManualEnd] = useState<{ outcome: GameOutcome; termination: string } | null>(null)
  const [drawRefused, setDrawRefused] = useState(false)
  /** El motor no arrancó (sin conexión la primera vez…): aviso con «Reintentar» en vez de «Pensando…» sin fin. */
  const [engineError, setEngineError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [confirmResign, setConfirmResign] = useState(false)
  const [evals, setEvals] = useState<Record<number, number>>({})
  const botEval = useRef<number | null>(null)
  /** Barra de ventaja (F8): evaluación desde las blancas por índice de posición, de lo que ya calcula el rival. */
  const [bar, setBar] = useState<Record<number, Score>>({})
  const showBar = useBotEvalBar() && evalBar
  /** Sube con cada deshacer/reinicio: una respuesta del motor ya pedida se descarta. */
  const gen = useRef(0)
  const alive = useRef(true)
  const reported = useRef(false)
  const look = botLook(bot.level)

  /** Tu reloj (ms): lo mueve `GameClock`. */
  const left = useRef(initialTime?.left ?? (clock?.minutes ?? 0) * 60_000)
  const clocks = clock && plies.slice(1).map((p) => p.clock ?? clock.minutes * 60)

  const pos = plies[plies.length - 1].fen
  const fens = plies.map((p) => p.fen)
  const status = gameStatus(pos, fens)
  const judged = !manualEnd && judge ? judge({ fens, sans: sans(plies), evals }) : null
  const result: GameResult | null = manualEnd
    ? { ...manualEnd, moves: sans(plies), fens, practice, evals, clocks }
    : judged
      ? { ...judged, moves: sans(plies), fens, practice, evals, clocks }
      : status.over && !judge
        ? {
            outcome: status.reason === 'checkmate' ? (status.winner === color ? 'win' : 'loss') : 'draw',
            termination: status.reason === 'checkmate' ? 'mate' : status.reason,
            moves: sans(plies),
            fens,
            practice,
            evals,
            clocks,
          }
        : null

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      getEngine().stop()
    }
  }, [])

  // Le toca al rival (al empezar, al retomar o tras tu jugada): piensa y mueve.
  useEffect(() => {
    if (result || sideOf(pos) === color) return
    const my = ++gen.current
    void (async () => {
      const ev = await getEngine()
        .lines(pos, bot.depth, bot.multipv, bot.movetime)
        .catch(() => null)
      if (!alive.current || my !== gen.current) return
      // El rival «humano» puede seguir sin motor (elige con su propia red).
      if (!ev && !maia) return setEngineError(true)
      const lines = ev?.lines ?? []
      // NEW-014: el rival «humano» elige con Maia; el motor solo aporta la evaluación (tablas, análisis).
      let human: string | null = null
      if (maia) {
        try {
          human = pickMaiaMove(moveProbs(maia, fens))
        } catch {
          human = null
        }
      }
      const uci = chooseBotMove(human, lines, bot)
      botEval.current = lines.length ? Math.max(...lines.map(lineScore)) : null
      const at = plies.length - 1
      const score = botEval.current
      if (score !== null) setEvals((e) => ({ ...e, [at]: score }))
      const top = lines.reduce<(typeof lines)[number] | undefined>((b, l) => (!b || lineScore(l) > lineScore(b) ? l : b), undefined)
      if (top) setBar((b) => ({ ...b, [at]: whitePov(top, pos.split(' ')[1] as 'w' | 'b') }))
      const c = new Chess(pos)
      const m = uci ? playUci(c, uci) : null
      if (m && uci) setPlies((p) => [...p, { fen: c.fen(), san: m.san, uci, clock: clock && clock.minutes * 60 }])
      else setEngineError(true)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, attempt])

  const progress = () => onProgress?.(sans(plies), practice, clocks && { left: left.current, clocks })
  useEffect(() => {
    progress()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plies, practice])

  useEffect(() => {
    if (!result || reported.current) return
    reported.current = true
    onEnd?.(result)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!result])

  function play(uci: string) {
    const c = new Chess(pos)
    const m = playUci(c, uci)
    if (!m) return
    setWarning(null)
    setHint(null)
    setDrawRefused(false)
    // El reloj empieza a contar tras tu primera jugada, así que esa no suma.
    if (clock && clockOn) left.current += clock.increment * 1000
    setPlies((p) => [...p, { fen: c.fen(), san: m.san, uci, clock: clock && left.current / 1000 }])
  }

  function onMove(uci: string) {
    if (aids.warn) {
      const { refutation } = explainWrong({ fen: pos, wrong: uci })
      if (refutation) {
        const sq = /\b([a-h][1-8])\b/.exec(refutation)?.[1]
        setPractice(true)
        setWarning({ uci, text: refutation, square: sq })
        return
      }
    }
    play(uci)
  }

  async function askHint() {
    setHintBusy(true)
    setPractice(true)
    const my = gen.current
    const ev = await getEngine().lines(pos, 12, 1, 800).catch(() => null)
    setHintBusy(false)
    if (!ev || !alive.current || my !== gen.current) return
    const best = ev.lines[0]?.pv[0]
    if (best) setHint(best.slice(0, 2))
  }

  function undo() {
    gen.current++
    getEngine().stop()
    setPractice(true)
    setWarning(null)
    setHint(null)
    setEngineError(false)
    setPlies((p) => {
      // Vuelve a tu última posición con el turno: quita la jugada del rival y la tuya.
      let n = p.length - 1
      if (n > 0 && sideOf(p[n].fen) === color) n -= 2
      else n -= 1
      return p.slice(0, Math.max(1, n + 1))
    })
  }

  /** Se acabó tu tiempo: pierdes, salvo que al rival no le quede con qué dar mate. */
  function flag() {
    gen.current++
    getEngine().stop()
    setWarning(null)
    setHint(null)
    setConfirmResign(false)
    const rival = new Chess(pos).board().flat().filter((p) => p && (p.color === 'w') !== (color === 'white')).length
    setManualEnd(rival > 1 ? { outcome: 'loss', termination: 'timeout' } : { outcome: 'draw', termination: 'insufficient' })
  }

  function offerDraw() {
    if (botAcceptsDraw(botEval.current, plies.length - 1)) setManualEnd({ outcome: 'draw', termination: 'draw' })
    else setDrawRefused(true)
  }

  // El rival piensa siempre que le toca (el efecto de arriba ya le ha pedido la jugada al motor).
  const thinking = !result && !engineError && sideOf(pos) !== color
  const myTurn = !result && sideOf(pos) === color
  const clockOn = myTurn && plies.some((_, i) => i > 0 && sideOf(plies[i - 1].fen) === color)
  const canUndo = aids.undo && !result && plies.some((_, i) => i > 0 && sideOf(plies[i - 1].fen) === color)
  const confirmMove = useConfirmMove()
  // MEJ-008: P pista, U deshacer.
  useHotkeys({ p: aids.hint && myTurn && !hintBusy && !warning && (() => void askHint()), u: canUndo && !warning && undo })
  const last = plies[plies.length - 1].uci
  // La última evaluación conocida hasta la posición actual (tras deshacer, la de entonces).
  const barAt = Object.keys(bar).map(Number).filter((i) => i <= plies.length - 1).sort((a, b) => b - a)[0]
  const barScore = barAt === undefined ? null : bar[barAt]

  const mood = !result ? undefined : result.outcome === 'win' ? 'celebra' : result.outcome === 'loss' ? 'corrige' : 'explica'
  const title = !result
    ? ''
    : result.outcome === 'win'
      ? t('¡Has ganado!')
      : result.outcome === 'loss'
        ? t('Esta vez gana {name}', { name: look.name })
        : t('Tablas')
  const detail = !result
    ? ''
    : result.termination === 'mate'
      ? t('Jaque mate.')
      : result.termination === 'resign'
        ? t('Te has rendido.')
        : result.termination === 'draw'
          ? t('Tablas de mutuo acuerdo.')
          : result.termination === 'timeout'
            ? t('Se te acabó el tiempo.')
          : drawText(result.termination as 'stalemate' | 'threefold' | 'fifty' | 'insufficient')

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-5">
      <div className="mx-auto w-full max-w-[560px] space-y-2 lg:w-[clamp(300px,calc(100dvh-230px),min(560px,48vw,calc(100vw-600px)))]">
        <PlayerBar
          icon={look.icon}
          color={look.color}
          name={look.name}
          sub={botSub ?? t('Nivel {id}', { id: bot.level })}
          active={thinking}
          activeText={t('Pensando…')}
        />
        <Board
          fen={pos}
          orientation={color}
          movable={myTurn && !warning ? color : 'none'}
          lastMove={last}
          onMove={onMove}
          confirm={confirmMove}
          highlights={[...(hint ? [hint] : []), ...(warning?.square ? [warning.square] : [])]}
          side={showBar ? <EvalBar score={barScore} orientation={color} /> : undefined}
        />
        <PlayerBar icon="account" color="var(--color-brand)" name={t('Tú')} sub={practice ? t('Práctica') : ''} active={myTurn} activeText={t('Tu turno')}>
          {clock && <GameClock leftRef={left} running={clockOn} low={Math.min(60_000, clock.minutes * 6000)} onSecond={progress} onFlag={flag} />}
        </PlayerBar>
      </div>

      <div className="mx-auto w-full min-w-0 max-w-[560px] space-y-3 lg:max-w-none">
        {before}
        {warning ? (
          <div className="space-y-3">
            <CoachSays mood="pista" tone="bad" title={t('¡Cuidado!')}>
              <p>{warning.text}</p>
            </CoachSays>
            <div className="flex gap-2">
              <button className="btn btn-primary min-h-12 flex-1 rounded-full" autoFocus onClick={() => setWarning(null)}>
                {t('Pensar otra')}
              </button>
              <button className="btn min-h-12 flex-1 rounded-full" onClick={() => play(warning.uci)}>
                {t('Jugar igual')}
              </button>
            </div>
          </div>
        ) : result && renderEnd ? (
          renderEnd(result)
        ) : result ? (
          <div className="space-y-3">
            <CoachSays mood={mood!} tone={result.outcome === 'win' ? 'ok' : result.outcome === 'loss' ? 'bad' : 'brand'} title={title} size={64}>
              <p>{detail}</p>
            </CoachSays>
            {endActions?.(result)}
          </div>
        ) : (
          <>
            {engineError && (
              <Notice
                compact
                title={t('No se pudo cargar el motor de análisis. Comprueba la conexión e inténtalo de nuevo.')}
                actions={[{ label: t('Reintentar'), primary: true, onClick: () => (setEngineError(false), setAttempt((n) => n + 1)) }]}
              />
            )}
            {hint && (
              <CoachSays mood="pista" tone="brand">
                <p>{t('Mueve la pieza marcada.')}</p>
              </CoachSays>
            )}
            {drawRefused && (
              <CoachSays mood="explica">
                <p>{t('{name} prefiere seguir jugando.', { name: look.name })}</p>
              </CoachSays>
            )}
            {confirmResign && (
              <div className="card flex flex-wrap items-center gap-2 animate-pop" role="alertdialog" aria-labelledby="resign-q">
                <p id="resign-q" className="mr-auto font-semibold">{t('¿Te rindes?')}</p>
                <button className="btn" onClick={() => setConfirmResign(false)}>{t('No')}</button>
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    setConfirmResign(false)
                    gen.current++
                    getEngine().stop()
                    setManualEnd({ outcome: 'loss', termination: 'resign' })
                  }}
                >
                  {t('Sí, me rindo')}
                </button>
              </div>
            )}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(64px,1fr))] gap-2">
              {aids.hint && <ToolButton icon="bulb" label={t('Pista')} disabled={!myTurn || hintBusy} onClick={askHint} />}
              {aids.undo && <ToolButton icon="back" label={t('Deshacer')} disabled={!canUndo} onClick={undo} />}
              {drawOffer && <ToolButton icon="heart" label={t('Tablas')} disabled={!myTurn} onClick={offerDraw} />}
              <ToolButton icon="close" label={t('Rendirse')} disabled={!!result} onClick={() => setConfirmResign(true)} />
            </div>
            <MoveList plies={plies} />
          </>
        )}
        {after}
      </div>
    </div>
  )
}

const sans = (plies: Ply[]) => plies.slice(1).map((p) => p.san!)

function PlayerBar({ icon, color, name, sub, active, activeText, children }: { icon: IconName; color: string; name: string; sub: string; active: boolean; activeText: string; children?: ReactNode }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-[14px] px-2 py-1.5 transition-colors ${active ? 'bg-gray-800' : ''}`}>
      <GlyphTile icon={icon} color={color} size={36} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-display font-bold">{name}</span>
        {sub && <span className="block truncate text-xs text-gray-400">{sub}</span>}
      </span>
      {active && (
        <span className="flex items-center gap-1.5 text-sm font-semibold text-brand" role="status">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand" aria-hidden="true" />
          {activeText}
        </span>
      )}
      {children}
    </div>
  )
}

function ToolButton({ icon, label, disabled, onClick }: { icon: IconName; label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button className="btn flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs font-bold" disabled={disabled} onClick={onClick}>
      <Icon name={icon} size={22} />
      {label}
    </button>
  )
}

function MoveList({ plies }: { plies: Ply[] }) {
  if (plies.length < 2) return null
  const start = plies[0].fen.split(' ')
  const blackFirst = start[1] === 'b'
  const full = Number(start[5]) || 1
  return (
    <ol className="flex max-h-36 flex-wrap content-start items-center gap-x-1 gap-y-0.5 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
      {plies.slice(1).map((p, k) => {
        const ply = k + (blackFirst ? 1 : 0)
        const num = ply % 2 === 0 ? `${full + Math.floor(ply / 2)}.` : k === 0 ? `${full + Math.floor(ply / 2)}…` : ''
        return (
          <li key={k} className="flex items-center gap-1">
            {num && <span className="text-gray-400">{num}</span>}
            <span className="px-1 font-semibold">{localSan(p.san!)}</span>
          </li>
        )
      })}
    </ol>
  )
}
