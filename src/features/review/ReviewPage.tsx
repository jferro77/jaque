import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { ScreenTitle } from '../../ui/game'
import { Chess } from '../../lib/chessjs'
import { uciLineToSan } from '../../lib/chess'
import { db, setSetting, type ImportedGame } from '../../lib/db'
import { buildReport } from '../../lib/insights'
import { localSan } from '../../lib/openings'
import type { GameReview } from '../../lib/review'
import { buildTree, type TreeNode } from '../../lib/tree'
import {
  allStatus,
  analyzeAll,
  batterySaver,
  cancelAnalysis,
  analysisSettings,
  defaultAnalysis,
  pauseAll,
  pendingGames,
  REVIEWS_EVENT,
  runAnalysis,
  setBatterySaver,
  stopAll,
  useQueue,
  type AnalysisSettings,
  workers,
} from './analysisQueue'
import { estimateSeconds, formatCount, formatDuration, secondsPerGame } from '../../lib/analyzeAll'
import { measuredSecondsPerGame, readPerf } from '../../lib/perf'
import { REVIEW_VERSION } from '../../lib/review'
import ConfirmDialog from '../../ui/ConfirmDialog'
import { Progress } from './GameReviewView'
import InsightsView, { type InsightsNav } from './InsightsView'
import GameRow from './GameRow'
import { useGameOpenings } from '../openings/gameOpenings'
import { openingFamily } from '../../lib/gameOpening'
import Highlights from './Highlights'
import ConnectAccounts from '../home/ConnectAccounts'
import ScoutView from './ScoutView'
import { GAMES_EVENT, refreshLinkedGames } from '../account/links'
import Icon from '../../ui/Icon'

import type { ReviewTab } from '../../lib/route'
import { t } from '../../i18n'
import { IconTabs, type TabItem } from '../../ui/kit'
import { isNative } from '../../lib/native'
import { kindsOf, type GameKind } from '../../lib/gameKind'
import { hasShared, peekShared, SHARED_EVENT, takeShared } from '../../lib/sharedText'
import RichIcon from '../../ui/RichIcon'
import { KIND_LOOK } from './kindLook'

const PasteGame = lazy(() => import('./PasteGame'))
const ANALYSIS = 'var(--color-analysis)'
export type { ReviewTab }

/** Pestaña "Partidas": lista y análisis por lotes, informe y árbol de aperturas. */
export default function ReviewPage({
  tab,
  setTab,
  level,
  nav,
  rival,
  site,
}: {
  rival?: string
  site?: 'lichess' | 'chesscom'
  tab: ReviewTab
  setTab: (t: ReviewTab) => void
  level: number
  nav: InsightsNav & { onAccount: () => void; onRecord: () => void }
}) {
  /** Partidas y análisis llegan juntos: si no, al abrir parecía que estaban todas sin analizar. */
  const [loaded, setLoaded] = useState(false)
  const [games, setGames] = useState<ImportedGame[]>([])
  const [reviews, setReviews] = useState<Map<string, GameReview>>(new Map())
  const [settings, setSettings] = useState<AnalysisSettings>(defaultAnalysis)
  const [pending, setPending] = useState(0)
  const queue = useQueue()
  const recommendedDepth = useMemo(() => defaultAnalysis().depth, [])

  useEffect(() => {
    const load = async () => {
      const s = await analysisSettings()
      const [list, done, left] = await Promise.all([db.games.orderBy('playedAt').reverse().toArray(), db.reviews.toArray(), pendingGames(s.limit)])
      setSettings(s)
      setGames(list)
      setReviews(new Map(done.map((r) => [r.gameId, r])))
      setPending(left.length)
      setLoaded(true)
    }
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    window.addEventListener(GAMES_EVENT, load)
    return () => {
      window.removeEventListener(REVIEWS_EVENT, load)
      window.removeEventListener(GAMES_EVENT, load)
    }
  }, [])
  /** Texto con el que se abre «Añadir una partida» (null: cerrado); lleno, si llega de otra app con «Compartir». */
  const [paste, setPaste] = useState<string | null>(peekShared)
  const [pasteKey, setPasteKey] = useState(0)
  useEffect(() => {
    takeShared()
    const on = () => {
      if (!hasShared()) return
      setPasteKey((k) => k + 1)
      setPaste(takeShared())
    }
    window.addEventListener(SHARED_EVENT, on)
    return () => window.removeEventListener(SHARED_EVENT, on)
  }, [])
  const [refreshing, setRefreshing] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [askAll, setAskAll] = useState(false)
  const all = allStatus()
  const analyzedNow = useMemo(() => games.filter((g) => reviews.has(g.id)).length, [games, reviews])
  /** Analizadas con criterios anteriores: valen, pero se pueden rehacer a mano. */
  const outdated = useMemo(() => games.filter((g) => (reviews.get(g.id)?.version ?? REVIEW_VERSION) !== REVIEW_VERSION).map((g) => g.id), [games, reviews])
  const unanalyzed = Math.max(0, games.length - analyzedNow)
  // Lo medido aquí manda sobre la tabla (se lee al abrir el aviso: depende de `askAll`).
  const measured = useMemo(() => (askAll ? measuredSecondsPerGame(readPerf().games, settings.depth) : undefined), [askAll, settings.depth])
  const items = useMemo(() => games.map((game) => ({ game, review: reviews.get(game.id) })), [games, reviews])

  const report = useMemo(
    // Solo si se está viendo: con cientos de partidas cuesta, y la lista se recarga con cada una que se analiza.
    () => (tab === 'report' ? buildReport(games.filter((g) => reviews.has(g.id)).map((g) => ({ game: g, review: reviews.get(g.id)! }))) : null),
    [games, reviews, tab],
  )

  const save = async (s: AnalysisSettings) => {
    setSettings(s)
    await setSetting('analysis', s)
    setPending((await pendingGames(s.limit)).length)
  }

  const tabs: TabItem<ReviewTab>[] = [
    { id: 'games', label: t('Partidas'), icon: 'games' },
    { id: 'report', label: t('Tus puntos débiles'), icon: 'target' },
    { id: 'tree', label: t('Tus aperturas'), icon: 'branches' },
    { id: 'scout', label: t('Estudia a un rival'), icon: 'analysis' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <ScreenTitle icon="target" color={ANALYSIS} title={t('Partidas')} />
        <div className="flex w-full gap-2 sm:w-auto">
          {games.length > 0 && (
            <button
              className="btn flex-1 whitespace-nowrap px-2 text-[13px] sm:flex-none sm:px-4 sm:text-[15px]"
              disabled={refreshing}
              onClick={async () => {
                setRefreshing(true)
                try {
                  await refreshLinkedGames(true)
                } finally {
                  setRefreshing(false)
                }
              }}
            >
              <span className={refreshing ? 'animate-spin' : ''}>
                <Icon name="refresh" size={18} />
              </span>
              {refreshing ? t('Buscando…') : t('Buscar nuevas')}
            </button>
          )}
          <button className="btn btn-primary flex-1 whitespace-nowrap px-2 text-[13px] sm:flex-none sm:px-4 sm:text-[15px]" onClick={nav.onRetry}>
            {t('Entrenar mis errores')}
          </button>
        </div>
      </div>
      <IconTabs items={tabs} active={tab} onPick={setTab} color={ANALYSIS} label={t('Secciones')} />
      {tab === 'games' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <button className="btn min-h-12 w-full" data-tour="review-record" onClick={nav.onRecord}>
            <RichIcon name="book" size={24} /> {t('Apuntar una partida')}
          </button>
          <button className="btn min-h-12 w-full" data-tour="review-add" onClick={() => setPaste('')}>
            <RichIcon name="robot" size={24} /> {t('Añadir partida contra un bot')}
          </button>
        </div>
      )}
      {paste !== null && (
        <Suspense fallback={null}>
          <PasteGame
            key={pasteKey}
            initial={paste}
            onClose={() => setPaste(null)}
            onSaved={(id) => {
              setPaste(null)
              nav.onOpenGame(id)
            }}
          />
        </Suspense>
      )}

      {tab === 'scout' ? null : !loaded ? (
        <div className="card h-24 animate-pulse" aria-busy="true" />
      ) : games.length === 0 ? (
        <div className="card border-2 border-dashed border-brand/40" data-tour="review-list">
          <ConnectAccounts />
        </div>
      ) : (
        <div className="card space-y-3" data-tour="review-list">
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-[min(100%,15rem)] flex-1 text-sm">
              <span className="font-semibold" data-testid="analyzed-count">
                {t('{done} de {total} analizadas', { done: formatCount(analyzedNow), total: formatCount(games.length) })}
              </span>
              <span className="block text-gray-400">
                {queue.running && queue.mode === 'all'
                  ? t('Analizando todas, de la más reciente a la más antigua · quedan {time}', { time: formatDuration(estimateSeconds(queue.total - queue.done, settings.depth, queue.secPerGame, workers())) })
                  : queue.running
                    ? t('Analizando {n} de tus {total} partidas', { n: formatCount(queue.total), total: formatCount(games.length) })
                    : all === 'paused' || all === 'battery'
                      ? t('«Analizar todas» en pausa · faltan {n}', { n: formatCount(unanalyzed) })
                      : pending
                        ? t('{n} recientes sin analizar', { n: pending })
                        : unanalyzed
                          ? t('Tus partidas recientes están analizadas')
                          : t('Todas tus partidas están analizadas')}
              </span>
            </p>
            {queue.running && queue.mode === 'all' ? (
              <button className="btn" onClick={pauseAll}>
                {t('Pausar')}
              </button>
            ) : queue.running ? (
              <button className="btn" onClick={cancelAnalysis}>
                {t('Detener')}
              </button>
            ) : all === 'paused' || all === 'battery' ? (
              <>
                <button className="btn btn-primary" onClick={analyzeAll}>
                  {t('Reanudar')}
                </button>
                <button className="btn btn-ghost" onClick={stopAll}>
                  {t('Cancelar')}
                </button>
              </>
            ) : (
              <>
                {pending > 0 && (
                  <button className="btn btn-primary" onClick={() => runAnalysis()}>
                    {t('Analizar {n}', { n: pending })}
                  </button>
                )}
                {unanalyzed > pending && (
                  <button className={`btn ${pending > 0 ? '' : 'btn-primary'}`} onClick={() => setAskAll(true)}>
                    {t('Analizar todas')}
                  </button>
                )}
              </>
            )}
            <button className={`btn btn-ghost px-2 ${showSettings ? 'btn-active' : ''}`} aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)} aria-label={t('Ajustes del análisis')}>
              <Icon name="sliders" size={20} />
            </button>
          </div>
          {showSettings && (
            <div className="flex flex-wrap items-end gap-3 border-t border-gray-700 pt-3">
              <label className="text-sm">
                <span className="block text-gray-400">{t('Partidas a analizar')}</span>
                <select className="input" value={settings.limit} disabled={queue.running} onChange={(e) => save({ ...settings, limit: Number(e.target.value) })}>
                  {[10, 20, 50, 100, 200].map((n) => (
                    <option key={n} value={n}>
                      {t('Últimas {n}', { n })}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                <span className="block text-gray-400">{t('Profundidad')}</span>
                <select className="input" value={settings.depth} disabled={queue.running} onChange={(e) => save({ ...settings, depth: Number(e.target.value), depthChosen: true })}>
                  {[
                    [10, t('Rápida ({n})', { n: 10 })],
                    [12, t('Normal ({n})', { n: 12 })],
                    [14, t('Precisa ({n})', { n: 14 })],
                    [16, t('Muy precisa ({n})', { n: 16 })],
                  ].map(([d, l]) => (
                    <option key={d} value={d}>
                      {l}
                      {d === recommendedDepth && ` · ${t('recomendada')}`}
                    </option>
                  ))}
                </select>
              </label>
              <p className="text-xs text-gray-400">{t('El análisis se guarda y no se repite.')}</p>
              {outdated.length > 0 && (
                <button className="btn" disabled={queue.running} onClick={() => runAnalysis(outdated)}>
                  {t('Rehacer {n} con los criterios nuevos', { n: formatCount(outdated.length) })}
                </button>
              )}
            </div>
          )}
          {queue.running && (
            <Progress
              value={(queue.done + queue.partial) / Math.max(1, queue.total)}
              label={
                queue.mode === 'all'
                  ? t('{done} de {total}', { done: formatCount(queue.done), total: formatCount(queue.total) })
                  : t('Analizando partida {n} de {total}…', { n: queue.done + 1, total: queue.total })
              }
            />
          )}
          {queue.running && queue.mode === 'all' && isNative() && (
            <p className="text-xs text-gray-400">{t('Solo avanza con la app abierta y la pantalla encendida.')}</p>
          )}
          {queue.notice && !queue.running && <p className="text-sm text-amber-300">{queue.notice}</p>}
          {queue.error && <p role="alert" className="text-sm text-coral">{queue.error}</p>}
          <ConfirmDialog
            open={askAll}
            title={t('¿Analizar tus {n} partidas?', { n: formatCount(unanalyzed) })}
            icon="games"
            confirmLabel={t('Analizar todas')}
            onClose={() => setAskAll(false)}
            onConfirm={() => {
              setAskAll(false)
              analyzeAll()
            }}
            extra={<BatteryOption />}
          >
            <p>
              {t('Una a una, de la más reciente a la más antigua. Tiempo estimado:')}{' '}
              <strong>{formatDuration(estimateSeconds(unanalyzed, settings.depth, measured, workers()))}</strong>{' '}
              {measured
                ? t('(unos {s} s por partida, medido en este dispositivo).', { s: Math.round(measured) })
                : t('(unos {s} s por partida a profundidad {depth}; en el móvil puede tardar el doble).', { s: secondsPerGame(settings.depth, workers()), depth: settings.depth })}
            </p>
            <p className="mt-2">
              {t('Puedes pausar cuando quieras y seguir usando la app. Si la cierras, sigue donde iba al volver a abrirla.')}
            </p>
            {/* JQ-010: Android congela la WebView en segundo plano y el análisis se detiene. */}
            {isNative() && <p className="mt-2 font-semibold">{t('Solo avanza con la app abierta y la pantalla encendida.')}</p>}
            <p className="mt-2">{t('En el móvil gasta batería y lo calienta: mejor con el cargador puesto.')}</p>
          </ConfirmDialog>
        </div>
      )}

      {tab === 'games' && games.length > 0 && (
        <>
          <Highlights items={items} onOpen={(id) => nav.onOpenGame(id)} />
          <section className="space-y-2" aria-labelledby="all-title">
            <GameList games={games} reviews={reviews} current={queue.running ? queue.current : undefined} onOpen={(id) => nav.onOpenGame(id)} />
          </section>
        </>
      )}
      {report && <InsightsView report={report} level={level} nav={nav} />}
      {tab === 'tree' && <OpeningTree games={games} />}
      {tab === 'scout' && <ScoutView rival={rival} site={site} onOpenGame={(id) => nav.onOpenGame(id)} />}
    </div>
  )
}

/** Opción del diálogo de «Analizar todas»: pausar al desenchufar el móvil. */
function BatteryOption() {
  const [on, setOn] = useState(batterySaver)
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="h-4 w-4 accent-[var(--color-brand)]"
        checked={on}
        onChange={(e) => {
          setOn(e.target.checked)
          setBatterySaver(e.target.checked)
        }}
      />
      {t('Solo con el cargador (se pausa al desenchufar; con batería baja se pausa siempre)')}
    </label>
  )
}

/** Apertura elegida en el filtro: se conserva al abrir una partida y volver. */
let lastFamily = ''
let lastKind: GameKind | '' = ''

function GameList({
  games: all,
  reviews,
  current,
  onOpen,
}: {
  games: ImportedGame[]
  reviews: Map<string, GameReview>
  current?: string
  onOpen: (id: string) => void
}) {
  const [shown, setShown] = useState(30)
  const [picked, setPicked] = useState(lastFamily)
  const [pickedKind, setPickedKind] = useState(lastKind)
  const openingOf = useGameOpenings(all)
  const kindCounts = new Map<GameKind, number>()
  for (const g of all) for (const k of kindsOf(g)) kindCounts.set(k, (kindCounts.get(k) ?? 0) + 1)
  const kind = pickedKind && kindCounts.has(pickedKind) ? pickedKind : ''
  const games = kind ? all.filter((g) => kindsOf(g).includes(kind)) : all
  /** Nombre de la apertura; '' mientras se calcula y el sitio no dio ninguno. */
  const nameOf = (g: ImportedGame) => {
    const o = openingOf(g.id)
    return o === undefined ? (g.opening ?? '') : (o?.name ?? null)
  }
  const familyOf = (g: ImportedGame) => {
    const name = nameOf(g)
    return name ? openingFamily(name) : ''
  }
  const counts = new Map<string, number>()
  for (const g of games) counts.set(familyOf(g), (counts.get(familyOf(g)) ?? 0) + 1)
  counts.delete('')
  const families = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const family = counts.has(picked) ? picked : ''
  const list = family ? games.filter((g) => familyOf(g) === family) : games
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="all-title" className="text-xl">
          {t('Todas tus partidas')}
        </h2>
        {kindCounts.size > 1 && (
          <select
            className="input w-full min-w-0 sm:w-auto"
            aria-label={t('Filtrar por tipo de partida')}
            value={kind}
            onChange={(e) => {
              lastKind = e.target.value as GameKind | ''
              setPickedKind(lastKind)
              setShown(30)
            }}
          >
            <option value="">{t('Todos los tipos')}</option>
            {(Object.keys(KIND_LOOK) as GameKind[])
              .filter((k) => kindCounts.has(k))
              .map((k) => (
                <option key={k} value={k}>
                  {KIND_LOOK[k].label} ({kindCounts.get(k)})
                </option>
              ))}
          </select>
        )}
        {families.length > 1 && (
          <select
            className="input w-full min-w-0 sm:w-auto"
            aria-label={t('Filtrar por apertura')}
            value={family}
            onChange={(e) => {
              lastFamily = e.target.value
              setPicked(e.target.value)
              setShown(30)
            }}
          >
            <option value="">{t('Todas las aperturas')}</option>
            {families.map(([f, n]) => (
              <option key={f} value={f}>
                {f} ({n})
              </option>
            ))}
          </select>
        )}
      </div>
      <ul className="divide-y divide-gray-700 overflow-hidden rounded-[14px] bg-gray-800">
        {list.slice(0, shown).map((g) => (
          <li key={g.id}>
            <GameRow game={g} review={reviews.get(g.id)} analyzing={current === g.id} opening={nameOf(g)} onOpen={() => onOpen(g.id)} />
          </li>
        ))}
      </ul>
      {list.length > shown && (
        <button className="btn w-full" onClick={() => setShown(shown + 50)}>
          {t('Ver más')} ({list.length - shown})
        </button>
      )}
    </>
  )
}

function OpeningTree({ games }: { games: ImportedGame[] }) {
  const [color, setColor] = useState<'white' | 'black'>('white')
  const [path, setPath] = useState<number[]>([])
  const [repLines, setRepLines] = useState<string[][]>([])
  const root = useMemo(() => buildTree(games, color), [games, color])
  useEffect(() => {
    db.repertoire
      .where('color')
      .equals(color)
      .toArray()
      .then((ls) =>
        setRepLines(
          ls.map((l) => {
            try {
              return uciLineToSan(new Chess().fen(), l.uci)
            } catch {
              return []
            }
          }),
        ),
      )
  }, [color])
  let node: TreeNode = root
  const trail: TreeNode[] = []
  for (const i of path) {
    if (!node.children[i]) break
    node = node.children[i]
    trail.push(node)
  }
  const sans = trail.map((n) => n.san)
  const expected = new Set(
    repLines.filter((l) => l.length > sans.length && sans.every((x, i) => l[i] === x)).map((l) => l[sans.length]),
  )
  const myTurn = (sans.length % 2 === 0) === (color === 'white')
  return (
    <div className="space-y-2 card">
      <p className="flex flex-wrap items-center gap-1 text-sm text-gray-400">
        {t('Tus partidas reales jugada a jugada, con tus resultados.')}
        <span className="inline-flex items-center gap-1">
          <Icon name="star" size={14} className="text-strategy" /> {t('= de tu repertorio')}
        </span>
      </p>
      <div className="flex gap-2">
        {(['white', 'black'] as const).map((c) => (
          <button
            key={c}
            className={`btn ${color === c ? 'btn-active' : ''}`}
            onClick={() => {
              setColor(c)
              setPath([])
            }}
          >
            {c === 'white' ? t('Con blancas') : t('Con negras')}
          </button>
        ))}
      </div>
      <p className="text-sm">
        <button className="text-blue-300 hover:underline" onClick={() => setPath([])}>
          {t('Inicio')}
        </button>
        {trail.map((n, i) => (
          <button key={i} className="ml-1 text-blue-300 hover:underline" onClick={() => setPath(path.slice(0, i + 1))}>
            {n.ply % 2 === 0 ? `${n.ply / 2 + 1}.` : ''}
            {localSan(n.san)}
          </button>
        ))}
      </p>
      {myTurn && expected.size > 0 && ![...expected].some((x) => node.children[0]?.san === x) && node.children.length > 0 && (
        <p className="text-sm text-amber-300">
          {t('Tu repertorio dice {expected}, pero lo que más juegas aquí es {played}.', { expected: [...expected].map(localSan).join(t(' o ')), played: localSan(node.children[0].san) })}
        </p>
      )}
      {node.children.length === 0 ? (
        <p className="text-sm text-gray-400">{t('No hay más partidas por aquí.')}</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-gray-400">
            <tr>
              <th className="text-left">{t('Jugada')}</th>
              <th>{t('Partidas')}</th>
              <th>{t('Tus puntos')}</th>
            </tr>
          </thead>
          <tbody>
            {node.children.map((c, i) => {
              const score = c.points / c.games
              return (
                <tr key={c.san} className="cursor-pointer text-center hover:bg-gray-700" onClick={() => setPath([...path, i])}>
                  <td className="text-left">
                    {c.ply % 2 === 0 ? `${c.ply / 2 + 1}. ` : `${Math.floor(c.ply / 2) + 1}… `}
                    {localSan(c.san)}
                    {expected.has(c.san) && <Icon name="star" size={14} className="ml-1 inline text-strategy" label={t('De tu repertorio')} />}
                  </td>
                  <td>{c.games}</td>
                  <td>
                    <span className="inline-block h-2 w-24 overflow-hidden rounded-lg bg-red-400/60 align-middle">
                      <span className="block h-full bg-green-400" style={{ width: `${Math.round(score * 100)}%` }} />
                    </span>{' '}
                    {Math.round(score * 100)} %
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
