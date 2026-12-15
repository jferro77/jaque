import Coach from '../../ui/Coach'
import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import Board from '../board/Board'
import { db, type ImportedGame } from '../../lib/db'
import { localSan } from '../../lib/openings'
import { openingName } from '../../lib/openingNames'
import { themeName, THEME_NAMES } from '../../lib/puzzles'
import { CLASS_INFO, CLASS_ORDER, ERROR_CLASSES, evalFor, explain, numberedLine, promoteExact, type GameReview } from '../../lib/review'
import { percent, speedName } from '../../lib/format'
import { outcomeOf } from '../../lib/highlights'
import { RESULT } from './result'
import { summarizeGame, type GameSummary, type MomentKind } from '../../lib/gameSummary'
import Icon, { type IconName } from '../../ui/Icon'
import Notice from '../../ui/Notice'
import EvalGraph from './EvalGraph'
import MoveBadge from './MoveBadge'
import { REVIEWS_EVENT, runAnalysis, useQueue } from './analysisQueue'
import { buzz } from '../../lib/haptics'
import { navArrow } from '../../lib/keys'
import type { MoveClass } from '../../lib/review'
import { t } from '../../i18n'

export interface ReviewNav {
  onBack: () => void
  onRetry: (gameId: string) => void
  onPlay: (fen: string, color: 'white' | 'black', ply: number) => void
  onPractice: (theme: string) => void
  onScout: (rival: string, site: 'lichess' | 'chesscom') => void
}

/** Al reproducir, se para en estas jugadas (además de en los momentos clave de la partida). */
const STOP_AT: MoveClass[] = ['brilliant', 'great', 'mistake', 'miss', 'blunder']
const STEP_MS = 700

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const fmtClock = (s: number) =>
  s >= 3600 ? `${Math.floor(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`

/** Revisión de una partida: clasificación de jugadas, precisión, gráfico, momentos clave y explicaciones. */
export default function GameReviewView({ gameId, initialPly, ...nav }: { gameId: string; initialPly?: number } & ReviewNav) {
  /** `undefined`: cargando; `null`: no está en este dispositivo (borrada, o enlace de otro). */
  const [game, setGame] = useState<ImportedGame | null>()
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
      setGame((await db.games.get(gameId)) ?? null)
      const stored = await db.reviews.get(gameId)
      setReview(stored ? promoteExact(stored) : null)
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
      const d = navArrow(e)
      if (!d) return
      setPly((p) => Math.max(-1, Math.min(total - 1, p + d)))
      setShowBest(false)
      setPlaying(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (game === undefined) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (game === null)
    return (
      <Notice title={t('Esta partida ya no está en este dispositivo')} icon="games" actions={[{ label: t('Ir a Partidas'), onClick: nav.onBack, primary: true }]}>
        {t('Puede que la borraras o que el enlace sea de otro dispositivo.')}
      </Notice>
    )

  const userIsWhite = game.userColor === 'white'
  const m = review && ply >= 0 ? review.moves[ply] : undefined
  const analysing = queue.running && queue.current === gameId
  const best = m?.bestUci && m.bestUci !== m.uci ? m.bestUci : undefined
  const fen = showBest && m ? m.fenBefore : fens[ply + 1]
  const lastMove = showBest ? undefined : ply >= 0 ? m?.uci ?? undefined : undefined
  const bestLine = m && m.bestPv.length ? numberedLine(m.fenBefore, m.bestPv, 6) : ''
  const go = (p: number) => {
    setShowBest(false)
    setPlaying(false)
    setPly(Math.max(-1, Math.min(total - 1, p)))
  }
  const practiceTheme = m && [...m.missed, ...m.allowed].find((t) => THEME_NAMES[t] && t !== 'material')

  const pairs: number[] = []
  for (let i = 0; i < total; i += 2) pairs.push(i)
  const rival = userIsWhite ? game.black : game.white
  const verdict = m ? evalFor(m.evalAfter, game.userColor) : undefined

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <button className="btn min-h-10" onClick={nav.onBack}>← {t('Partidas')}</button>
        {game.source !== 'jaque' && (
          <button className="btn btn-ghost min-h-10" onClick={() => nav.onScout(rival, game.source as 'lichess' | 'chesscom')}>
            {t('Estudiar a {name}', { name: rival })}
          </button>
        )}
        <span className="min-w-0 text-sm text-gray-400">
          <b className={RESULT[outcomeOf(game)].text}>{RESULT[outcomeOf(game)].label}</b> · {speedName(game.speed)} ·{' '}
          {new Date(game.playedAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
          {game.opening ? ` · ${openingName(game.opening)}` : ''}
        </span>
      </div>

      {/* En PC y tableta: tablero a la izquierda (a la altura de la ventana) y la ficha de la jugada al lado. */}
      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:sticky md:top-16 md:w-[clamp(280px,calc(100dvh-235px),min(480px,52vw))] lg:top-3">
          <PlayerLine name={rival} rating={userIsWhite ? game.blackRating : game.whiteRating} />
          <Board
            fen={fen}
            orientation={game.userColor}
            lastMove={lastMove}
            arrows={best && (showBest || ERROR_CLASSES.includes(m!.cls)) ? [best] : undefined}
            badge={m && !showBest ? { square: m.uci.slice(2, 4), node: <MoveBadge cls={m.cls} size="fill" /> } : undefined}
          />
          <PlayerLine name={userIsWhite ? game.white : game.black} rating={userIsWhite ? game.whiteRating : game.blackRating} />
          <div className="flex gap-2">
            <button className="btn flex-1 px-1" onClick={() => go(-1)} aria-label={t('Inicio de la partida')}><Icon name="first" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(ply - 1)} aria-label={t('Jugada anterior')}><Icon name="prev" size={20} /></button>
            {review && (
              <button
                className={`btn flex-[1.8] px-2 ${playing ? '' : 'btn-primary'}`}
                onClick={() => {
                  if (!playing && ply >= total - 1) setPly(-1)
                  setShowBest(false)
                  setStoppedAt(null)
                  setPlaying(!playing)
                }}
                aria-label={playing ? t('Pausar') : t('Reproducir la partida')}
              >
                <Icon name={playing ? 'pause' : 'play'} size={18} /> {playing ? t('Pausa') : t('Play')}
              </button>
            )}
            <button className="btn flex-1 px-1" onClick={() => go(ply + 1)} aria-label={t('Jugada siguiente')}><Icon name="next" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(total - 1)} aria-label={t('Final de la partida')}><Icon name="last" size={20} /></button>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          {!review && (
            <div className="card">
              <p>{t('Esta partida aún no está analizada.')}</p>
              {analysing ? (
                <Progress value={queue.partial} label={t('Analizando con Stockfish…')} />
              ) : (
                <button className="btn btn-primary mt-2" disabled={queue.running} onClick={() => runAnalysis([gameId])}>
                  {queue.running ? t('Hay otro análisis en marcha…') : t('Analizar ahora')}
                </button>
              )}
            </div>
          )}

          {review && (
            <div className="card min-h-24 p-3 sm:p-4" aria-live="polite">
              {m && verdict ? (
                <>
                  {stoppedAt === ply && !playing && (
                    <p className="mb-2 flex animate-pop items-center gap-2 rounded-[10px] bg-[#ffd25c]/15 px-3 py-1.5 text-sm font-bold text-gray-100">
                      <Icon name="pause" size={16} /> {t('Momento importante: dale a Play para seguir')}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <MoveBadge cls={m.cls} size={30} />
                    <p className="min-w-0 flex-1 text-[17px] font-extrabold leading-tight" style={{ color: CLASS_INFO[m.cls].color }}>
                      <span className="text-gray-100">
                        {Math.floor(m.ply / 2) + 1}
                        {m.color === 'w' ? '.' : '…'} {localSan(m.san)}
                      </span>{' '}
                      {CLASS_INFO[m.cls].name.toLowerCase()}
                    </p>
                    <span
                      className={`whitespace-nowrap rounded-[8px] px-2 py-1 text-sm font-bold tabular-nums ${verdict.side === 'you' ? 'bg-ok-soft text-ok' : verdict.side === 'rival' ? 'bg-coral-soft text-coral' : 'bg-gray-900 text-gray-200'}`}
                      title={t('Quién va mejor después de la jugada')}
                    >
                      {verdict.text}
                    </span>
                  </div>
                  <p className="mt-2 leading-snug text-gray-200">{explain(m, game.opening, (m.color === 'w') === userIsWhite)}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {t('Precisión')} {percent(m.accuracy, 0)}{m.clock !== undefined && ` · ${t('reloj')} ${fmtClock(m.clock)}${m.timeTrouble ? ` (${t('apuros')})` : ''}`}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {best && (
                      <button className={`btn min-h-10 ${showBest ? '' : 'btn-primary'}`} onClick={() => setShowBest(!showBest)}>
                        {showBest ? t('Volver a la partida') : t('Ver la mejor')}
                      </button>
                    )}
                    <button
                      className="btn min-h-10"
                      // Siempre con tu color: si la jugada es del rival, se practica desde la posición resultante.
                      onClick={() => nav.onPlay((m.color === 'w') === userIsWhite ? m.fenBefore : fens[ply + 1], game.userColor, ply)}
                    >
                      {t('Practicar desde aquí')}
                    </button>
                    {practiceTheme && ERROR_CLASSES.includes(m.cls) && (
                      <button className="btn min-h-10" onClick={() => nav.onPractice(practiceTheme)}>
                        {t('Puzzles: {theme}', { theme: themeName(practiceTheme).toLowerCase() })}
                      </button>
                    )}
                  </div>
                  {showBest && bestLine && <p className="mt-2 font-mono text-sm font-bold text-ok">{bestLine}</p>}
                </>
              ) : (
                <p className="text-gray-300">
                  {t('Dale a')} <b>{t('Play')}</b>{t(': la partida avanza sola y se para en los momentos importantes. O ve jugada a jugada con las flechas.')}
                </p>
              )}
            </div>
          )}

          <ol className="grid max-h-44 grid-cols-[auto_1fr_1fr] gap-x-2 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
            {pairs.map((i) => (
              <li key={i} className="contents">
                <span className="text-gray-400">{i / 2 + 1}.</span>
                {[i, i + 1].map((j) =>
                  j < total ? (
                    <button
                      key={j}
                      ref={j === ply ? keepInView : undefined}
                      onClick={() => go(j)}
                      aria-current={j === ply ? 'step' : undefined}
                      className={`flex items-center gap-1 rounded-lg px-1 text-left ${j === ply ? 'bg-gray-600' : 'hover:bg-gray-700'}`}
                    >
                      {review?.moves[j] && <MoveBadge cls={review.moves[j].cls} size={14} />}
                      {localSan(game.moves[j])}
                    </button>
                  ) : (
                    <span key={j} />
                  ),
                )}
              </li>
            ))}
          </ol>

          {review && (
            <>
              <div className="flex flex-wrap gap-2">
                {mistakes > 0 && (
                  <button className="btn btn-primary" onClick={() => nav.onRetry(gameId)}>
                    Reintentar errores ({mistakes})
                  </button>
                )}
                {review.keyMoments.map((i) => (
                  <button key={i} className="btn min-h-10" onClick={() => go(i)} title={t('Momento clave')}>
                    <span className="inline-flex items-center gap-1">
                      <MoveBadge cls={review.moves[i].cls} size={14} />
                      {Math.floor(i / 2) + 1}
                      {i % 2 ? '…' : '.'}
                      {localSan(review.moves[i].san)}
                    </span>
                  </button>
                ))}
              </div>
              <EvalGraph moves={review.moves} current={ply} onSelect={go} />
              <CoachCard summary={summarizeGame(game, review, localSan)} current={ply} onGo={go} />
              <Summary review={review} game={game} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** La jugada actual siempre visible en la lista (sin desplazar la página). */
function keepInView(el: HTMLElement | null) {
  const list = el?.closest('ol')
  if (!el || !list) return
  const top = el.offsetTop - list.offsetTop
  if (top < list.scrollTop || top + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top - list.clientHeight / 2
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
  const [mine, theirs] = game.userColor === 'white' ? [review.white, review.black] : [review.black, review.white]
  return (
    <div className="card">
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 text-center">
        <Acc {...cols[0]} />
        <span className="pb-2 text-xs text-gray-400">{t('Precisión')}</span>
        <Acc {...cols[1]} />
      </div>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {CLASS_ORDER.filter((cls) => cls !== 'forced' || review.white.counts.forced || review.black.counts.forced).map((cls) => (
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
      <p className="mt-2 text-center text-sm text-gray-300">
        {t('En esta partida jugaste como alguien de')} <b>≈{mine.performance}</b> {t('y tu rival como alguien de')} <b>≈{theirs.performance}</b>.
      </p>
      <p className="mt-1 text-center text-xs text-gray-400">{t('Estimado por la precisión · Stockfish prof. {depth}', { depth: review.depth })}
      {review.deepDepth && ` (${t('{depth} en las jugadas clave', { depth: review.deepDepth })})`}
      </p>
    </div>
  )
}

function Acc({ name, s, me }: { name: string; s: GameReview['white']; me: boolean }) {
  return (
    <div>
      <p className={`truncate text-sm ${me ? 'font-semibold' : 'text-gray-300'}`}>{name}</p>
      <p className="text-3xl font-bold">{percent(s.accuracy)}</p>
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
      <div className="flex items-start gap-3">
        <Coach mood="explica" size={56} />
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{t('Resumen de la partida')}</p>
          <h2 id="coach-title" className="text-2xl font-extrabold">
            {summary.headline}
          </h2>
          <p className="mt-1 text-sm text-gray-300">{summary.sentences.join(' ')}</p>
        </div>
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
