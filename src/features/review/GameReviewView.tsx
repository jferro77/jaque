import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { uciLineToSan } from '../../lib/chess'
import { db, type ImportedGame } from '../../lib/db'
import { sanToSpanish } from '../../lib/openings'
import { themeName, THEME_NAMES } from '../../lib/puzzles'
import { CLASS_INFO, CLASS_ORDER, ERROR_CLASSES, type GameReview } from '../../lib/review'
import { formatEval } from '../../lib/uci'
import { summarizeGame, type GameSummary, type MomentKind } from '../../lib/gameSummary'
import Icon, { type IconName } from '../../ui/Icon'
import EvalGraph from './EvalGraph'
import MoveBadge from './MoveBadge'
import { REVIEWS_EVENT, runAnalysis, useQueue } from './analysisQueue'
import { buzz } from '../../lib/haptics'
import type { MoveClass } from '../../lib/review'
import { openingNameEs } from '../../lib/openingNames'

export interface ReviewNav {
  onBack: () => void
  onRetry: (gameId: string) => void
  onPlay: (fen: string, color: 'white' | 'black', ply: number) => void
  onPractice: (theme: string) => void
  onScout: (rival: string, site: 'lichess' | 'chesscom') => void
}

/** Al reproducir, se para en estas jugadas (además de en los momentos clave de la partida). */
const STOP_AT: MoveClass[] = ['brilliant', 'great', 'mistake', 'miss', 'blunder']
const STEP_MS = 1300

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const fmtClock = (s: number) =>
  s >= 3600 ? `${Math.floor(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`

/** Revisión de una partida: clasificación de jugadas, precisión, gráfico, momentos clave y explicaciones. */
export default function GameReviewView({ gameId, initialPly, ...nav }: { gameId: string; initialPly?: number } & ReviewNav) {
  const [game, setGame] = useState<ImportedGame>()
  const [review, setReview] = useState<GameReview | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [ply, setPly] = useState(initialPly ?? -1)
  const [showBest, setShowBest] = useState(false)
  const [playing, setPlaying] = useState(false)
  /** Jugada en la que se paró la reproducción por ser importante (para avisarlo en la ficha). */
  const [stoppedAt, setStoppedAt] = useState<number | null>(null)
  const queue = useQueue()

  useEffect(() => {
    const load = async () => {
      setGame(await db.games.get(gameId))
      setReview((await db.reviews.get(gameId)) ?? null)
      setMistakes(await db.mistakes.where('gameId').equals(gameId).count())
    }
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    return () => window.removeEventListener(REVIEWS_EVENT, load)
  }, [gameId])

  const fens = useMemo(() => {
    const c = new Chess()
    const out = [c.fen()]
    for (const san of game?.moves ?? []) {
      try {
        c.move(san)
      } catch {
        break
      }
      out.push(c.fen())
    }
    return out
  }, [game])

  const total = fens.length - 1
  // Reproducción: avanza sola y se para al llegar a una jugada importante o al final.
  useEffect(() => {
    // Al final se para en el propio temporizador (no hay jugada siguiente).
    if (!playing || !review || ply >= total - 1) return
    const t = window.setTimeout(() => {
      const next = ply + 1
      setShowBest(false)
      setPly(next)
      const mv = review.moves[next]
      if (mv && (STOP_AT.includes(mv.cls) || review.keyMoments.includes(next))) {
        setPlaying(false)
        setStoppedAt(next)
        buzz()
      } else if (next >= total - 1) setPlaying(false)
    }, STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, ply, review, total])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(-1, p - 1))
      if (e.key === 'ArrowRight') setPly((p) => Math.min(total - 1, p + 1))
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        setShowBest(false)
        setPlaying(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (!game) return <p className="text-gray-400">Cargando…</p>

  const userIsWhite = game.userColor === 'white'
  const m = review && ply >= 0 ? review.moves[ply] : undefined
  const analysing = queue.running && queue.current === gameId
  const best = m?.bestUci && m.bestUci !== m.uci ? m.bestUci : undefined
  const fen = showBest && m ? m.fenBefore : fens[ply + 1]
  const lastMove = showBest ? undefined : ply >= 0 ? m?.uci ?? undefined : undefined
  const bestLine = m && m.bestPv.length ? safeLine(m.fenBefore, m.bestPv) : ''
  const go = (p: number) => {
    setShowBest(false)
    setPlaying(false)
    setPly(Math.max(-1, Math.min(total - 1, p)))
  }
  const practiceTheme = m && [...m.missed, ...m.allowed].find((t) => THEME_NAMES[t] && t !== 'material')

  const pairs: number[] = []
  for (let i = 0; i < total; i += 2) pairs.push(i)

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,520px)_1fr]">
      <div className="space-y-2">
        <PlayerLine name={userIsWhite ? game.black : game.white} rating={userIsWhite ? game.blackRating : game.whiteRating} />
        <Board
          fen={fen}
          orientation={game.userColor}
          lastMove={lastMove}
          arrows={best && (showBest || ERROR_CLASSES.includes(m!.cls)) ? [best] : undefined}
          badge={m && !showBest ? { square: m.uci.slice(2, 4), node: <MoveBadge cls={m.cls} size="fill" /> } : undefined}
        />
        <PlayerLine name={userIsWhite ? game.white : game.black} rating={userIsWhite ? game.whiteRating : game.blackRating} />
        <div className="flex gap-2">
          <button className="btn flex-1" onClick={() => go(-1)} aria-label="Inicio">⏮</button>
          <button className="btn flex-1" onClick={() => go(ply - 1)} aria-label="Anterior">◀</button>
          {review && (
            <button
              className={`btn flex-[1.6] ${playing ? '' : 'btn-primary'}`}
              onClick={() => {
                if (!playing && ply >= total - 1) setPly(-1)
                setShowBest(false)
                setStoppedAt(null)
                setPlaying(!playing)
              }}
              aria-label={playing ? 'Pausar' : 'Reproducir la partida'}
            >
              {playing ? '⏸ Pausa' : '▶ Play'}
            </button>
          )}
          <button className="btn flex-1" onClick={() => go(ply + 1)} aria-label="Siguiente">▷</button>
          <button className="btn flex-1" onClick={() => go(total - 1)} aria-label="Final">⏭</button>
        </div>
        {review && (
          <div className="card min-h-24 p-3 sm:p-4" aria-live="polite">
            {m ? (
              <>
                {stoppedAt === ply && !playing && (
                  <p className="mb-2 flex animate-pop items-center gap-2 rounded-[10px] bg-[#ffd25c]/15 px-3 py-1.5 text-sm font-bold text-gray-100">
                    ⏸ Momento importante: léelo y dale a ▶ Play para seguir
                  </p>
                )}
                <div className="flex items-center gap-2.5">
                  <MoveBadge cls={m.cls} size={30} />
                  <p className="min-w-0 flex-1 text-[17px] font-extrabold leading-tight" style={{ color: CLASS_INFO[m.cls].color }}>
                    <span className="text-gray-100">
                      {Math.floor(m.ply / 2) + 1}
                      {m.color === 'w' ? '.' : '…'} {sanToSpanish(m.san)}
                    </span>{' '}
                    {CLASS_INFO[m.cls].name.toLowerCase()}
                  </p>
                  <span className="rounded-[8px] bg-gray-900 px-2 py-1 font-mono text-sm font-bold text-gray-200">{formatEval(m.evalAfter)}</span>
                </div>
                <p className="mt-2 leading-snug text-gray-200">{m.explanation}</p>
                <p className="mt-1 text-xs text-gray-400">
                  Precisión {Math.round(m.accuracy)} %{m.clock !== undefined && ` · reloj ${fmtClock(m.clock)}${m.timeTrouble ? ' (apuros)' : ''}`}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {best && (
                    <button className={`btn min-h-10 ${showBest ? '' : 'btn-primary'}`} onClick={() => setShowBest(!showBest)}>
                      {showBest ? 'Volver a la partida' : 'Ver la mejor'}
                    </button>
                  )}
                  <button
                    className="btn min-h-10"
                    // Siempre con tu color: si la jugada es del rival, se practica desde la posición resultante.
                    onClick={() => nav.onPlay((m.color === 'w') === userIsWhite ? m.fenBefore : fens[ply + 1], game.userColor, ply)}
                  >
                    Practicar desde aquí
                  </button>
                  {practiceTheme && ERROR_CLASSES.includes(m.cls) && (
                    <button className="btn min-h-10" onClick={() => nav.onPractice(practiceTheme)}>
                      Puzzles: {themeName(practiceTheme).toLowerCase()}
                    </button>
                  )}
                </div>
                {showBest && bestLine && <p className="mt-2 font-mono text-sm font-bold text-ok">{bestLine}</p>}
              </>
            ) : (
              <p className="text-gray-300">
                Dale a <b>▶ Play</b> y la partida avanzará sola: se parará en los momentos importantes para explicártelos. También
                puedes ir jugada a jugada con ◀ ▷.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" onClick={nav.onBack}>← Partidas</button>
          <button className="btn btn-ghost" onClick={() => nav.onScout(userIsWhite ? game.black : game.white, game.source)}>
            Estudiar a {userIsWhite ? game.black : game.white}
          </button>
          <span className="text-sm text-gray-400">
            {new Date(game.playedAt).toLocaleDateString('es')} · {game.speed} · {game.opening ? openingNameEs(game.opening) : 'Apertura desconocida'} · {game.result}
          </span>
        </div>

        {!review && (
          <div className="card">
            <p>Esta partida aún no está analizada.</p>
            {analysing ? (
              <Progress value={queue.partial} label="Analizando con Stockfish…" />
            ) : (
              <button className="btn btn-primary mt-2" disabled={queue.running} onClick={() => runAnalysis([gameId])}>
                {queue.running ? 'Hay otro análisis en marcha…' : 'Analizar ahora'}
              </button>
            )}
          </div>
        )}

        {review && (
          <>
            <CoachCard summary={summarizeGame(game, review, sanToSpanish)} current={ply} onGo={go} />
            <Summary review={review} game={game} />
            <EvalGraph moves={review.moves} current={ply} onSelect={go} />

            <div className="flex flex-wrap gap-2">
              {mistakes > 0 && (
                <button className="btn btn-primary" onClick={() => nav.onRetry(gameId)}>
                  Reintentar errores ({mistakes})
                </button>
              )}
              {review.keyMoments.map((i) => (
                <button key={i} className="btn" onClick={() => go(i)} title="Momento clave">
                  <span className="inline-flex items-center gap-1">
                    <MoveBadge cls={review.moves[i].cls} size={14} />
                    {Math.floor(i / 2) + 1}
                    {i % 2 ? '…' : '.'}
                    {sanToSpanish(review.moves[i].san)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        <ol className="grid max-h-72 grid-cols-[auto_1fr_1fr] gap-x-2 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm">
          {pairs.map((i) => (
            <li key={i} className="contents">
              <span className="text-gray-500">{i / 2 + 1}.</span>
              {[i, i + 1].map((j) =>
                j < total ? (
                  <button
                    key={j}
                    onClick={() => go(j)}
                    className={`flex items-center gap-1 rounded-lg px-1 text-left ${j === ply ? 'bg-gray-600' : 'hover:bg-gray-700'}`}
                  >
                    {review?.moves[j] && <MoveBadge cls={review.moves[j].cls} size={14} />}
                    {sanToSpanish(game.moves[j])}
                  </button>
                ) : (
                  <span key={j} />
                ),
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function safeLine(fen: string, pv: string[]) {
  try {
    const sans = uciLineToSan(fen, pv.slice(0, 6))
    const n = Number(fen.split(' ')[5])
    const black = fen.split(' ')[1] === 'b'
    return sans
      .map((s, i) => {
        const idx = i + (black ? 1 : 0)
        const num = idx % 2 === 0 ? `${n + idx / 2}. ` : i === 0 ? `${n}… ` : ''
        return num + sanToSpanish(s)
      })
      .join(' ')
  } catch {
    return ''
  }
}

function PlayerLine({ name, rating }: { name: string; rating?: number }) {
  return (
    <p className="text-sm">
      <span className="font-semibold">{name}</span> {rating && <span className="text-gray-400">({rating})</span>}
    </p>
  )
}

export function Progress({ value, label }: { value: number; label?: string }) {
  return (
    <div className="mt-2">
      {label && <p className="text-sm text-gray-300">{label}</p>}
      <div className="mt-1 h-2 w-full overflow-hidden rounded-lg bg-gray-700">
        <div className="h-full bg-blue-500 transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
    </div>
  )
}

function Summary({ review, game }: { review: GameReview; game: ImportedGame }) {
  const cols = [
    { name: game.white, s: review.white, me: game.userColor === 'white' },
    { name: game.black, s: review.black, me: game.userColor === 'black' },
  ]
  return (
    <div className="card">
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 text-center">
        <Acc {...cols[0]} />
        <span className="pb-2 text-xs text-gray-400">Precisión</span>
        <Acc {...cols[1]} />
      </div>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {CLASS_ORDER.map((cls) => (
            <tr key={cls} className="text-center">
              <td className="w-1/3">{review.white.counts[cls]}</td>
              <td className="flex items-center justify-center gap-2 py-0.5 text-gray-300">
                <MoveBadge cls={cls} size={16} /> {CLASS_INFO[cls].name}
              </td>
              <td className="w-1/3">{review.black.counts[cls]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-center text-xs text-gray-400">
        Rendimiento estimado: {review.white.performance} – {review.black.performance} · Stockfish prof. {review.depth}
      </p>
    </div>
  )
}

function Acc({ name, s, me }: { name: string; s: GameReview['white']; me: boolean }) {
  return (
    <div>
      <p className={`truncate text-sm ${me ? 'font-semibold' : 'text-gray-300'}`}>{name}</p>
      <p className="text-3xl font-bold">{s.accuracy.toFixed(1)}</p>
    </div>
  )
}

const MOMENT: Record<MomentKind, { icon: IconName; cls: string }> = {
  best: { icon: 'star', cls: 'bg-ok/20 text-ok' },
  turn: { icon: 'refresh', cls: 'bg-brand-soft text-brand-strong' },
  worst: { icon: 'target', cls: 'bg-coral/20 text-coral' },
}

/** Resumen de entrenador: titular, cómo jugaste y los tres momentos clave (cada uno lleva a su jugada). */
function CoachCard({ summary, current, onGo }: { summary: GameSummary; current: number; onGo: (ply: number) => void }) {
  return (
    <section className="card space-y-3" aria-labelledby="coach-title">
      <div>
        <p className="eyebrow">Resumen de la partida</p>
        <h2 id="coach-title" className="text-2xl font-extrabold">
          {summary.headline}
        </h2>
        <p className="mt-1 text-sm text-gray-300">{summary.sentences.join(' ')}</p>
      </div>
      {summary.moments.length > 0 && (
        <ol className="grid gap-2">
          {summary.moments.map((m) => (
            <li key={m.ply}>
              <button
                className={`flex w-full items-center gap-3 rounded-[12px] p-2.5 text-left transition-colors ${current === m.ply ? 'bg-gray-600' : 'bg-gray-900 hover:bg-gray-700'}`}
                onClick={() => onGo(m.ply)}
              >
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${MOMENT[m.kind].cls}`}>
                  <Icon name={MOMENT[m.kind].icon} size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{m.title}</span>
                  <span className="block text-sm text-gray-400">{m.text}</span>
                </span>
                <Icon name="arrow" size={16} />
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
