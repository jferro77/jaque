import Coach from '../../ui/Coach'
import { lazy, memo, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import Board from '../board/Board'
import { db, type ImportedGame } from '../../lib/db'
import { localSan } from '../../lib/openings'
import { themeName, THEME_NAMES } from '../../lib/puzzles'
import { acceptableAlternative, CLASS_INFO, CLASS_ORDER, ERROR_CLASSES, evalFor, explainParts, numberedLine, promoteExact, REVIEW_VERSION, THE_PIECE, type GameReview, type MoveReview, type Score } from '../../lib/review'
import { landing, moveNumber, playUci, shownMove } from '../../lib/chess'
import { getEngine } from '../engine/engine'
import { BoardCelebration, CoachBubble } from './ReviewCoach'
import { coachMood, coachShout } from './coachShout'
import { percent, speedName } from '../../lib/format'
import { outcomeOf } from '../../lib/highlights'
import { RESULT } from './result'
import { summarizeGame, type GameSummary, type MomentKind } from '../../lib/gameSummary'
import Icon, { type IconName } from '../../ui/Icon'
import Notice from '../../ui/Notice'
import EvalGraph from './EvalGraph'
import KindChips from './KindChips'
import SaveGame from './SaveGame'
import RemovePasted from './RemovePasted'
import GameOpeningBar from '../openings/GameOpeningBar'
import MoveBadge from './MoveBadge'
import ArrowLegend from './ArrowLegend'
import { reviewArrows, toBoardArrows } from './arrows'
import KeyMoments from './KeyMoments'
import WhyBar from './WhyBar'
import { escapedThreat } from '../../lib/classWhy'
import { keyMoments } from '../../lib/keyMoments'
import { REVIEWS_EVENT, runAnalysis, useQueue } from './analysisQueue'
import { buzz } from '../../lib/haptics'
import { isEditableTarget, navArrow } from '../../lib/keys'
import type { MoveClass } from '../../lib/review'
import { t } from '../../i18n'
import ShareMenu from '../../ui/ShareMenu'
import { pgnDate, toPgn } from '../../lib/share'
import { useVariations } from './useVariations'
import VariationCard from './VariationCard'
import EvalBar from '../../ui/EvalBar'
import { moveLabel, variationArrows } from './variationLook'
import { branchPoint, branchesAt, continuation, pathTo } from '../../lib/variationTree'

const ClassGuide = lazy(() => import('./ClassGuide'))
const GameSlipBar = lazy(() => import('../openings/GameSlipBar'))

export interface ReviewNav {
  onBack: () => void
  onRetry: (gameId: string) => void
  onPlay: (fen: string, color: 'white' | 'black', ply: number, title?: string) => void
  /** Practicar una línea de apertura (`lineId`). */
  onLine: (line: string, ply: number) => void
  /** Practicar la jugada en la que te saliste de tu apertura (`repId` y parte de su ficha). */
  onSlip: (repId: string, part: string, ply: number) => void
  onPractice: (theme: string) => void
  onScout: (rival: string, site: 'lichess' | 'chesscom') => void
}

/** Al reproducir, se para en estas jugadas (además de en los momentos clave de la partida). */
const STOP_AT: MoveClass[] = ['brilliant', 'great', 'mistake', 'miss', 'blunder']
const STEP_MS = 700
/** Intentos de «Reintentar» antes de enseñar la solución (pistas: pieza → casilla). */
const RETRY_TRIES = 3

const neg = (s: Score): Score => ({ cp: s.cp !== undefined ? -s.cp : undefined, mate: s.mate !== undefined ? -s.mate : undefined })

/** «Reintentar» una jugada tuya: intentos, estado y la jugada probada (si se enseña). */
interface Retry {
  ply: number
  tries: number
  state: 'play' | 'checking' | 'ok' | 'fail'
  fen?: string
  uci?: string
  san?: string
}

/** Evaluación (desde las blancas) de la posición inicial, sacada de la probabilidad antes de la primera jugada. */
function startScore(review: GameReview): Score | null {
  const first = review.moves[0]
  if (!first) return null
  const p = Math.min(0.999, Math.max(0.001, first.color === 'w' ? first.wpBefore : 1 - first.wpBefore))
  return { cp: Math.round(Math.log(p / (1 - p)) / 0.00368208) }
}

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')
const fmtClock = (s: number) =>
  s >= 3600 ? `${Math.floor(s / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`

/**
 * La explicación de la jugada: qué consigue (o qué pasa por jugarla), una línea con el plan o la mejor, y el resto, plegado.
 * Aparte y con `memo`: calcularla lleva unos milisegundos y la ficha se redibuja a menudo.
 */
const MoveWhy = memo(function MoveWhy({ m, opening, mine, prev }: { m: MoveReview; opening?: string; mine: boolean; prev?: MoveReview }) {
  const { main, plan, better, next } = explainParts(m, opening, mine, prev)
  const bad = ERROR_CLASSES.includes(m.cls)
  const first = bad ? better : plan
  const after = new Chess(m.fenBefore)
  playUci(after, m.uci)
  const line = numberedLine(after.fen(), m.replyPv, 6)
  const rest = [bad ? next : better, line && t('El motor seguiría: {line}.', { line })].filter(Boolean)
  return (
    <>
      <p>{main || first}</p>
      {main && first && (
        <p className="mt-1.5 flex items-start gap-1.5 border-t border-gray-700 pt-1.5" data-testid="why-next">
          <Icon name={bad ? 'star' : 'target'} size={16} className={`mt-0.5 shrink-0 ${bad ? 'text-ok' : 'text-calc'}`} />
          <span className="min-w-0">{first}</span>
        </p>
      )}
      {rest.length > 0 && (
        <details className="mt-0.5" data-testid="why-more">
          <summary className="flex min-h-10 w-fit cursor-pointer items-center text-xs font-bold text-gray-300 underline underline-offset-2">{t('Más detalles')}</summary>
          {rest.map((x) => (
            <p key={x} className="mb-1.5 text-gray-300">
              {x}
            </p>
          ))}
        </details>
      )}
    </>
  )
})

/** Revisión de una partida: clasificación de jugadas, precisión, gráfico, momentos clave y explicaciones. */
export default function GameReviewView({ gameId, initialPly, level, ...nav }: { gameId: string; initialPly?: number; level: number } & ReviewNav) {
  /** `undefined`: cargando; `null`: no está en este dispositivo (borrada, o enlace de otro). */
  const [game, setGame] = useState<ImportedGame | null>()
  const [review, setReview] = useState<GameReview | null>(null)
  const [mistakes, setMistakes] = useState(0)
  /** Analizada con criterios anteriores y sin evaluaciones guardadas: solo se pone al día repitiendo el análisis. */
  const [outdated, setOutdated] = useState(false)
  const [ply, setPly] = useState(initialPly ?? -1)
  const [editing, setEditing] = useState(false)
  const [showBest, setShowBest] = useState(false)
  const [playing, setPlaying] = useState(false)
  /** Jugada en la que se paró la reproducción por ser importante (para avisarlo en la ficha). */
  const [stoppedAt, setStoppedAt] = useState<number | null>(null)
  const [retry, setRetry] = useState<Retry | null>(null)
  /** Clase que se mira en la guía de las 12 (null: cerrada). */
  const [guide, setGuide] = useState<MoveClass | null>(null)
  const queue = useQueue()
  const v = useVariations(gameId, game?.moves, game?.startFen)

  useEffect(() => {
    const load = async () => {
      const g = (await db.games.get(gameId)) ?? null
      // Al terminar de analizarse otra partida se vuelve a pasar por aquí: con el mismo objeto, la variante que se
      // esté mirando («¿Y si…?») no se reinicia.
      setGame((old) => (old && g && old.id === g.id && old.moves.length === g.moves.length ? old : g))
      const stored = await db.reviews.get(gameId)
      // Los momentos clave se eligen al mostrarlos: así valen también para las revisiones de antes.
      setReview(stored ? { ...promoteExact(stored), keyMoments: keyMoments(stored.moves) } : null)
      setOutdated(!!stored && stored.version !== REVIEW_VERSION && !(await db.gameEvals.where('gameId').equals(gameId).count()))
      setMistakes(await db.mistakes.where('gameId').equals(gameId).count())
    }
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    return () => window.removeEventListener(REVIEWS_EVENT, load)
  }, [gameId])

  const fens = useMemo(() => {
    const c = new Chess(game?.startFen)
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

  const threat = useMemo(() => (review?.moves[ply] ? escapedThreat(review.moves[ply]) : undefined), [review, ply])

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

  const stepRef = useRef<(d: number) => void>(() => {})
  const boardRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = navArrow(e)
      if (d) stepRef.current(d)
      // MEJ-008: Inicio y Fin de la partida.
      else if (!e.ctrlKey && !e.altKey && !e.metaKey && !isEditableTarget(e.target) && (e.key === 'Home' || e.key === 'End')) {
        e.preventDefault()
        stepRef.current(e.key === 'Home' ? -Infinity : Infinity)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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
  const lastMove = showBest ? undefined : m && shownMove(m.uci, m.san)
  const bestLine = m && m.bestPv.length ? numberedLine(m.fenBefore, m.bestPv, 6) : ''
  const go = (p: number) => {
    setShowBest(false)
    setPlaying(false)
    setRetry(null)
    v.setCur(null)
    setPly(Math.max(-1, Math.min(total - 1, p)))
  }
  /** En el móvil la ficha queda bajo el tablero: al saltar a un momento o reintentar, se sube hasta ver el tablero entero. */
  const showBoard = () =>
    requestAnimationFrame(() => {
      const el = boardRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.top >= 0 && r.bottom <= window.innerHeight) return
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
    })
  const goMoment = (p: number) => {
    go(p)
    showBoard()
  }
  // Variante «¿Y si…?» (NEW-020): nodo actual de la rama, o null si se está en la partida.
  const vNode = v.cur ? v.tree.nodes[v.cur] : undefined
  const mainId = (p: number) => (p >= 0 ? v.main[p] : v.tree.root)
  /** Ir a un nodo del árbol: si es de la partida, a su jugada; si no, a la variante. */
  const goNode = (id: string) => {
    const i = v.main.indexOf(id)
    if (id === v.tree.root || i >= 0) go(id === v.tree.root ? -1 : i)
    else {
      setShowBest(false)
      setPlaying(false)
      v.setCur(id)
    }
  }
  const step = (d: number) => {
    if (!Number.isFinite(d)) return go(d < 0 ? -1 : total - 1)
    if (!vNode) return go(ply + d)
    if (d < 0) goNode(vNode.parent!)
    else if (vNode.children[0]) goNode(vNode.children[0])
  }
  // eslint-disable-next-line react/refs -- el atajo de teclado siempre usa el paso de este render
  stepRef.current = guide ? () => {} : step
  const onTry = (uci: string) => {
    const from = v.cur ?? mainId(showBest ? ply - 1 : ply)
    setStoppedAt(null)
    const r = v.play(from, uci)
    if (!r) return
    setPlaying(false)
    setShowBest(false)
    if (r.main) setPly(v.main.indexOf(r.id) >= 0 ? v.main.indexOf(r.id) : ply)
  }
  const backToGame = () => {
    if (!v.cur) return
    const bp = branchPoint(v.tree, v.cur)
    go(bp === v.tree.root ? -1 : v.main.indexOf(bp))
  }
  const arrows = m ? reviewArrows(m, threat, showBest) : []
  const openGuide = (cls: MoveClass) => {
    setPlaying(false)
    setGuide(cls)
  }
  const vArrows = vNode ? variationArrows(vNode, userIsWhite) : {}
  const branchRow = (from: number) =>
    [from, from + 1]
      .filter((j) => j >= 0 && j < total)
      .flatMap((j) => branchesAt(v.tree, mainId(j)))
  const practiceTheme = m && [...m.missed, ...m.allowed].find((t) => THEME_NAMES[t] && t !== 'material')

  const mine = !!m && (m.color === 'w') === userIsWhite
  const canRetry = !!m && mine && !!best && ERROR_CLASSES.includes(m.cls)
  /** Paradas de «Siguiente momento»: momentos clave y jugadas importantes de los dos bandos. */
  const stops = review ? [...new Set([...review.keyMoments, ...review.moves.filter((x) => STOP_AT.includes(x.cls)).map((x) => x.ply)])].sort((a, b) => a - b) : []
  const nextStop = stops.find((p) => p > ply)
  const r = retry && m && retry.ply === ply ? retry : null
  const startRetry = () => {
    setShowBest(false)
    setPlaying(false)
    setStoppedAt(null)
    setRetry({ ply, tries: 0, state: 'play' })
    showBoard()
  }
  const onRetryMove = async (uci: string) => {
    if (!r || !m || r.state !== 'play') return
    const c = new Chess(m.fenBefore)
    const mv = playUci(c, uci)
    if (!mv) return
    const tried = { fen: c.fen(), uci, san: localSan(mv.san) }
    const at = r.ply
    const same = (a: string, b: string) => a.slice(0, 4) === b.slice(0, 4) && (a[4] ?? 'q') === (b[4] ?? 'q')
    let ok = same(uci, m.bestUci!)
    if (!ok && !same(uci, m.uci)) {
      setRetry({ ...r, state: 'checking', ...tried })
      try {
        const e = getEngine()
        const b = await e.lines(m.fenBefore, 12, 1)
        const a = await e.lines(tried.fen, 12, 1)
        ok = !!b.lines[0] && !!a.lines[0] && acceptableAlternative(b.lines[0], neg(a.lines[0]))
      } catch {
        ok = false
      }
    }
    const tries = r.tries + 1
    setRetry((cur) =>
      cur?.ply !== at ? cur : ok ? { ply: at, tries, state: 'ok', ...tried } : tries >= RETRY_TRIES ? { ply: at, tries, state: 'fail', ...tried } : { ply: at, tries, state: 'play' },
    )
    if (!ok) buzz()
  }
  const bestFrom = m?.bestUci?.slice(0, 2)
  const retryHints = r?.state === 'play' && m?.bestUci ? (r.tries >= 2 ? [m.bestUci.slice(0, 2), m.bestUci.slice(2, 4)] : r.tries === 1 ? [m.bestUci.slice(0, 2)] : undefined) : undefined
  const hintPiece = m && bestFrom ? new Chess(m.fenBefore).get(bestFrom as never) : undefined
  const bestSan = m?.bestUci ? numberedLine(m.fenBefore, [m.bestUci], 1) : ''

  // Barra de ventaja (F8): sigue la posición que se ve en el tablero (jugada, variante, mejor jugada o reintento).
  const scoreAt = (p: number) => (!review ? null : p >= 0 ? review.moves[p]?.evalAfter ?? null : startScore(review))
  const barScore = vNode ? vNode.data?.evalAfter ?? null : r || showBest ? scoreAt(ply - 1) : scoreAt(ply)

  const bar = review ? <EvalBar score={barScore} orientation={game.userColor} /> : undefined

  // Desde otra posición pueden empezar las negras: la primera fila va sin jugada blanca.
  const firstRow = fens[0].split(' ')[1] === 'b' ? -1 : 0
  const pairs: number[] = []
  for (let i = firstRow; i < total; i += 2) pairs.push(i)
  const rival = userIsWhite ? game.black : game.white
  // A un bot no se le puede estudiar: no tiene partidas públicas.
  const scoutSite = game.bot || game.source === 'jaque' ? undefined : game.source === 'pgn' ? game.site : game.source
  const verdict = m ? evalFor(m.evalAfter, game.userColor) : undefined

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <button className="btn min-h-10" onClick={nav.onBack}>← {t('Partidas')}</button>
        {scoutSite && (
          <button className="btn btn-ghost min-h-10" onClick={() => nav.onScout(rival, scoutSite)}>
            {t('Estudiar a {name}', { name: rival })}
          </button>
        )}
        <ShareMenu
          fen={vNode ? vNode.fen : fen}
          title={`${game.white} – ${game.black}`}
          pgn={() =>
            toPgn(fens[0], game.moves, {
              white: game.white,
              black: game.black,
              result: game.result,
              date: pgnDate(game.playedAt),
              event: game.event,
              site: { lichess: 'lichess.org', chesscom: 'chess.com', jaque: 'Jaque', pgn: '?' }[game.site ?? game.source],
              ...(game.variant && { variant: game.variant === 'chess960' ? 'Chess960' : 'From Position' }),
            })
          }
        />
        <span className="min-w-0 text-sm text-gray-400">
          <b className={RESULT[outcomeOf(game)].text}>{RESULT[outcomeOf(game)].label}</b>{game.speed && ` · ${speedName(game.speed)}`} · {game.event && `${game.event} · `}
          {new Date(game.playedAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
        <KindChips game={game} />
        {game.hand && (
          <button className="btn btn-ghost min-h-10 px-2" aria-label={t('Corregir los datos')} title={t('Corregir los datos')} onClick={() => setEditing(true)}>
            <Icon name="edit" size={18} />
          </button>
        )}
        {editing && (
          <SaveGame
            moves={game.moves}
            startFen={fens[0]}
            v960={game.variant === 'chess960'}
            old={game}
            onClose={() => setEditing(false)}
            onSaved={async (id) => {
              setGame(await db.games.get(id))
              setEditing(false)
              window.dispatchEvent(new Event(REVIEWS_EVENT))
            }}
          />
        )}
        {game.source === 'pgn' && <RemovePasted id={game.id} onDone={nav.onBack} />}
      </div>
      {!game.startFen && <GameOpeningBar game={game} level={level} onPlay={(f, title) => nav.onPlay(f, game.userColor, ply, title)} onLine={(id) => nav.onLine(id, ply)} />}
      {!game.startFen && (
        <Suspense fallback={null}>
          <GameSlipBar game={game} onSee={go} onPractice={(repId, part) => nav.onSlip(repId, part, ply)} />
        </Suspense>
      )}

      {/* En PC y tableta: tablero a la izquierda (a la altura de la ventana) y la ficha de la jugada al lado. */}
      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:sticky md:top-16 md:w-[clamp(280px,calc(100dvh-265px),min(480px,52vw))] lg:top-3">
          {vNode ? (
            <nav className="flex min-h-6 items-center gap-1.5 text-sm font-bold" aria-label={t('Dónde estás')}>
              <button className="rounded-full bg-gray-800 px-2.5 py-0.5 hover:bg-gray-700" onClick={backToGame}>
                {t('Partida')}
              </button>
              <span className="text-gray-400">›</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-calc px-2.5 py-0.5 text-gray-900">
                <Icon name="branches" size={14} /> {t('Tu variante')} · {pathTo(v.tree, vNode.id).length - pathTo(v.tree, branchPoint(v.tree, vNode.id)).length}
              </span>
            </nav>
          ) : (
            <PlayerLine name={rival} rating={userIsWhite ? game.blackRating : game.whiteRating} />
          )}
          <div ref={boardRef} className={`relative scroll-mt-16 rounded-[4px] ${vNode ? 'ring-4 ring-calc' : r ? 'ring-4 ring-[#ffd25c]' : ''}`}>
            {r && m ? (
              <Board
                key={`retry-${r.tries}-${r.state}`}
                fen={r.state === 'ok' || r.state === 'checking' ? r.fen! : m.fenBefore}
                orientation={game.userColor}
                side={bar}
                movable={r.state === 'play' ? game.userColor : 'none'}
                onMove={onRetryMove}
                lastMove={r.state === 'ok' || r.state === 'checking' ? r.uci : undefined}
                highlights={retryHints}
                arrows={r.state === 'fail' && m.bestUci ? [m.bestUci] : undefined}
                redArrows={r.state === 'fail' && r.uci ? [r.uci] : undefined}
              />
            ) : vNode ? (
              <Board
                fen={vNode.fen}
                orientation={game.userColor}
                side={bar}
                movable="both"
                onMove={onTry}
                lastMove={shownMove(vNode.uci, vNode.san)}
                arrows={vArrows.best ? [vArrows.best] : undefined}
                blueArrows={vArrows.reply ? [vArrows.reply] : undefined}
                badge={vNode.data ? { square: landing(vNode.uci, vNode.san), node: <MoveBadge cls={vNode.data.cls} size="fill" /> } : undefined}
              />
            ) : (
              <Board
                fen={fen}
                orientation={game.userColor}
                side={bar}
                movable="both"
                onMove={onTry}
                lastMove={lastMove}
                brushArrows={toBoardArrows(arrows)}
                badge={m && !showBest ? { square: landing(m.uci, m.san), node: <MoveBadge cls={m.cls} size="fill" /> } : undefined}
              />
            )}
            {r?.state === 'ok' && <BoardCelebration key="retry-ok" cls="best" />}
            {!r && !vNode && !showBest && m?.cls === 'brilliant' && mine && <BoardCelebration key={`b${ply}`} cls="brilliant" />}
          </div>
          <PlayerLine name={userIsWhite ? game.white : game.black} rating={userIsWhite ? game.whiteRating : game.blackRating} />
          {review && !vNode && !r && <ArrowLegend kinds={arrows.map((a) => a.kind)} mine={mine} />}
          <div className="flex gap-2">
            <button className="btn flex-1 px-1" onClick={() => go(-1)} aria-label={t('Inicio de la partida')}><Icon name="first" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => step(-1)} aria-label={t('Jugada anterior')}><Icon name="prev" size={20} /></button>
            {review && (
              <button
                className={`btn flex-[1.8] px-2 ${playing ? '' : 'btn-primary'}`}
                onClick={() => {
                  v.setCur(null)
                  setRetry(null)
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
            <button className="btn flex-1 px-1" onClick={() => step(1)} aria-label={t('Jugada siguiente')}><Icon name="next" size={20} /></button>
            <button className="btn flex-1 px-1" onClick={() => go(total - 1)} aria-label={t('Final de la partida')}><Icon name="last" size={20} /></button>
          </div>
          {!vNode && v.tree.seq <= total + 1 && (
            <p className="flex items-center gap-1.5 text-sm font-semibold text-calc">
              <Icon name="branches" size={16} /> {t('¿Y si…? Mueve una pieza para probar tu idea')}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          {(!review || outdated) && (
            <div className="card" data-testid="analyze-card">
              <p>{review ? t('Analizada con criterios anteriores.') : t('Esta partida aún no está analizada.')}</p>
              {analysing ? (
                <Progress value={queue.partial} label={t('Analizando con Stockfish…')} />
              ) : (
                <button className={`btn mt-2 ${review ? '' : 'btn-primary'}`} disabled={queue.running} onClick={() => runAnalysis([gameId])}>
                  {queue.running ? t('Hay otro análisis en marcha…') : review ? t('Rehacer el análisis') : t('Analizar ahora')}
                </button>
              )}
              {queue.error && !queue.running && (
                <p role="alert" className="mt-2 text-sm text-coral">
                  {queue.error}
                </p>
              )}
            </div>
          )}

          {vNode && (
            <VariationCard
              tree={v.tree}
              id={vNode.id}
              userColor={game.userColor}
              thinking={v.thinking}
              onGo={goNode}
              onBack={backToGame}
              onReply={v.engineReply}
              onRemove={() => {
                const parent = vNode.parent!
                v.remove(vNode.id)
                if (v.main.includes(parent) || parent === v.tree.root) goNode(parent)
              }}
            />
          )}

          {review && !vNode && (
            <div className="card min-h-24 p-3 sm:p-4" aria-live="polite">
              {r && m ? (
                <>
                  <CoachBubble
                    mood={r.state === 'ok' ? 'celebra' : r.state === 'fail' ? 'anima' : r.state === 'checking' ? 'piensa' : r.tries ? 'corrige' : 'pista'}
                    shout={
                      r.state === 'ok'
                        ? t('¡Eso es! {move}', { move: r.san! })
                        : r.state === 'fail'
                          ? t('La buena era {move}. ¡La próxima!', { move: bestSan })
                          : r.state === 'checking'
                            ? t('Comprobando…')
                            : r.tries === 0
                              ? t('¿Encuentras algo mejor?')
                              : r.tries === 1 && hintPiece
                                ? t('No es esa. Pista: mueve {piece}.', { piece: THE_PIECE[hintPiece.type] })
                                : t('¡Casi! Mira las casillas marcadas.')
                    }
                    color={r.state === 'ok' ? CLASS_INFO.best.ink : undefined}
                  >
                    <span className="inline-flex gap-1" aria-label={t('Intentos')}>
                      {Array.from({ length: RETRY_TRIES }, (_, i) => (
                        <span key={i} className={`h-2.5 w-6 rounded-full ${i < r.tries ? (r.state === 'ok' && i === r.tries - 1 ? 'bg-ok' : 'bg-coral') : 'bg-gray-700'}`} />
                      ))}
                    </span>
                  </CoachBubble>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(r.state === 'ok' || r.state === 'fail') && (
                      <button className="btn min-h-10" onClick={startRetry}>
                        <Icon name="refresh" size={16} /> {t('Otra vez')}
                      </button>
                    )}
                    {nextStop !== undefined && (r.state === 'ok' || r.state === 'fail') && (
                      <button className="btn btn-primary min-h-10" onClick={() => goMoment(nextStop)}>
                        <Icon name="target" size={16} /> {t('Siguiente momento')}
                      </button>
                    )}
                    <button className="btn min-h-10" onClick={() => setRetry(null)}>
                      {t('Volver a la partida')}
                    </button>
                  </div>
                </>
              ) : m && verdict ? (
                <>
                  {stoppedAt === ply && !playing && (
                    <p className="mb-2 flex animate-pop items-center gap-2 rounded-[10px] bg-[#ffd25c]/15 px-3 py-1.5 text-sm font-bold text-gray-100">
                      <Icon name="pause" size={16} /> {t('Momento importante: dale a Play para seguir')}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span key={ply} className="animate-pop">
                      <MoveBadge cls={m.cls} size={30} />
                    </span>
                    <p className="min-w-0 flex-1 text-[17px] font-extrabold leading-tight" style={{ color: CLASS_INFO[m.cls].ink }}>
                      <span className="text-gray-100">
                        {moveNumber(m.fenBefore)}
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
                  <div className="mt-2.5">
                    <CoachBubble mood={coachMood(m.cls, mine)} shout={coachShout(m.cls, mine)} color={CLASS_INFO[m.cls].ink}>
                      <MoveWhy key={ply} m={m} opening={game.opening} mine={mine} prev={review?.moves[ply - 1]} />
                    </CoachBubble>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2">
                    <h3 className="whitespace-nowrap text-sm font-extrabold">{t('¿Por qué?')}</h3>
                    <button className="btn btn-ghost min-h-10 whitespace-nowrap px-0 text-sm" onClick={() => openGuide(m.cls)}>
                      <Icon name="book" size={16} /> {t('Las 12 clases')}
                    </button>
                  </div>
                  <WhyBar m={m} />
                  <p className="mt-1.5 text-xs text-gray-400">
                    {t('Precisión')} {percent(m.accuracy, 0)}{m.clock !== undefined && ` · ${t('reloj')} ${fmtClock(m.clock)}${m.timeTrouble ? ` (${t('apuros')})` : ''}`}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {canRetry && (
                      <button className="btn btn-primary min-h-10" onClick={startRetry}>
                        <Icon name="refresh" size={16} /> {t('Reintentar')}
                      </button>
                    )}
                    {best && (
                      <button className={`btn min-h-10 ${showBest || canRetry ? '' : 'btn-primary'}`} onClick={() => setShowBest(!showBest)}>
                        {showBest ? t('Volver a la partida') : t('Ver la mejor')}
                      </button>
                    )}
                    {nextStop !== undefined && (
                      <button className="btn min-h-10" onClick={() => goMoment(nextStop)}>
                        <Icon name="target" size={16} /> {t('Siguiente momento')}
                      </button>
                    )}
                    <button
                      className="btn min-h-10"
                      // Siempre con tu color: si la jugada es del rival, se practica desde la posición resultante.
                      onClick={() => nav.onPlay(mine ? m.fenBefore : fens[ply + 1], game.userColor, ply)}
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
                <div className="space-y-2.5">
                  <p className="text-gray-300">
                    {t('Dale a')} <b>{t('Play')}</b>{t(': la partida avanza sola y se para en los momentos importantes. O ve jugada a jugada con las flechas.')}
                  </p>
                  {nextStop !== undefined && (
                    <button className="btn btn-primary min-h-10" onClick={() => goMoment(review.keyMoments[0] ?? nextStop)}>
                      <Icon name="target" size={16} /> {t('Primer momento clave')}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <ol className="grid max-h-44 grid-cols-[auto_1fr_1fr] gap-x-2 overflow-y-auto rounded-[12px] bg-gray-800 p-2 text-sm" aria-label={t('Jugadas')}>
            {branchesAt(v.tree, v.tree.root).length > 0 && <BranchRow ids={branchesAt(v.tree, v.tree.root)} tree={v.tree} cur={v.cur} onGo={goNode} />}
            {pairs.map((i) => (
              <li key={i} className="contents">
                <span className="text-gray-400">{moveNumber(fens[0]) + (i - firstRow) / 2}.</span>
                {[i, i + 1].map((j) =>
                  j < 0 ? (
                    <span key={j} className="px-1 text-gray-400">…</span>
                  ) : j < total ? (
                    <button
                      key={j}
                      ref={j === ply ? keepInView : undefined}
                      onClick={() => go(j)}
                      aria-current={j === ply && !vNode ? 'step' : undefined}
                      className={`flex items-center gap-1 rounded-lg px-1 text-left ${j === ply && !vNode ? 'bg-gray-600' : j === ply ? 'ring-1 ring-calc' : 'hover:bg-gray-700'}`}
                    >
                      {review?.moves[j] && <MoveBadge cls={review.moves[j].cls} size={14} />}
                      {localSan(game.moves[j])}
                    </button>
                  ) : (
                    <span key={j} />
                  ),
                )}
                {branchRow(i).length > 0 && <BranchRow ids={branchRow(i)} tree={v.tree} cur={v.cur} onGo={goNode} />}
              </li>
            ))}
          </ol>

          {review && (
            <>
              <KeyMoments review={review} white={userIsWhite} current={vNode ? -1 : ply} onGo={goMoment} />
              {mistakes > 0 && (
                <button className="btn btn-primary" onClick={() => nav.onRetry(gameId)}>
                  {t('Reintentar errores ({n})', { n: mistakes })}
                </button>
              )}
              <EvalGraph moves={review.moves} current={ply} onSelect={go} keyMoments={review.keyMoments} />
              <CoachCard summary={summarizeGame(game, review, localSan)} current={ply} onGo={go} />
              <Summary review={review} game={game} onClass={openGuide} />
            </>
          )}
        </div>
      </div>
      {guide && (
        <Suspense fallback={null}>
          <ClassGuide initial={guide} onClose={() => setGuide(null)} />
        </Suspense>
      )}
    </div>
  )
}

/** Variantes que salen de una jugada de la partida, como ramas bajo ella (color de la variante). */
function BranchRow({ ids, tree, cur, onGo }: { ids: string[]; tree: ReturnType<typeof useVariations>['tree']; cur: string | null; onGo: (id: string) => void }) {
  return (
    <span className="col-span-3 flex flex-wrap gap-1 py-0.5 pl-4">
      {ids.map((id) => {
        const line = [id, ...continuation(tree, id)]
        const here = cur !== null && line.includes(cur)
        return (
          <button
            key={id}
            onClick={() => onGo(id)}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${here ? 'bg-calc text-gray-900' : 'bg-calc/15 text-calc hover:bg-calc/25'}`}
          >
            <Icon name="branches" size={12} />
            {line.slice(0, 3).map((n) => moveLabel(tree.nodes[n])).join(' ')}
            {line.length > 3 && ` +${line.length - 3}`}
          </button>
        )
      })}
    </span>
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

function Summary({ review, game, onClass }: { review: GameReview; game: ImportedGame; onClass: (cls: MoveClass) => void }) {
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
              <td className="p-0">
                <button className="inline-flex min-h-7 w-full items-center justify-center gap-2 rounded-lg text-gray-300 hover:bg-gray-700" onClick={() => onClass(cls)}>
                  <MoveBadge cls={cls} size={16} /> {CLASS_INFO[cls].name}
                </button>
              </td>
              <td className="w-1/3">{review.black.counts[cls]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-center text-sm text-gray-300">
        {mine.performance === undefined ? (
          t('Pocas jugadas fuera de teoría para estimar tu nivel.')
        ) : (
          <>
            {t('En esta partida jugaste como alguien de')} <b>≈{mine.performance}</b>
            {theirs.performance !== undefined && (
              <>
                {' '}
                {t('y tu rival como alguien de')} <b>≈{theirs.performance}</b>
              </>
            )}
            .
          </>
        )}
      </p>
      {mine.performance !== undefined && <p className="mt-1 text-center text-xs text-gray-400">{t('Nivel aproximado: con una sola partida puede variar unos 500 puntos.')}</p>}
      <p className="mt-1 text-center text-xs text-gray-400">{t('Stockfish prof. {depth}', { depth: review.depth })}
      {review.deepDepth && ` (${t('{depth} en las jugadas clave', { depth: review.deepDepth })})`}
      </p>
    </div>
  )
}

function Acc({ name, s, me }: { name: string; s: GameReview['white']; me: boolean }) {
  return (
    <div>
      <p className={`truncate text-sm ${me ? 'font-semibold' : 'text-gray-300'}`}>{name}</p>
      <p className="whitespace-nowrap text-3xl font-bold">{percent(s.accuracy, s.accuracy === 100 ? 0 : 1)}</p>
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
