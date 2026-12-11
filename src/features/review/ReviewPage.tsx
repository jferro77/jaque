import { useEffect, useMemo, useState } from 'react'
import { Chess } from 'chess.js'
import { uciLineToSan } from '../../lib/chess'
import { db, getSetting, setSetting, type ImportedGame } from '../../lib/db'
import { buildReport } from '../../lib/insights'
import { sanToSpanish } from '../../lib/openings'
import type { GameReview } from '../../lib/review'
import { buildTree, type TreeNode } from '../../lib/tree'
import { cancelAnalysis, DEFAULT_ANALYSIS, pendingGames, REVIEWS_EVENT, runAnalysis, useQueue, type AnalysisSettings } from './analysisQueue'
import { Progress } from './GameReviewView'
import InsightsView, { type InsightsNav } from './InsightsView'
import MoveBadge from './MoveBadge'

import type { ReviewTab } from '../../lib/route'
export type { ReviewTab }

/** Pestaña "Mis partidas": lista y análisis por lotes, informe y árbol de aperturas. */
export default function ReviewPage({
  tab,
  setTab,
  level,
  nav,
}: {
  tab: ReviewTab
  setTab: (t: ReviewTab) => void
  level: number
  nav: InsightsNav & { onAccount: () => void }
}) {
  const [games, setGames] = useState<ImportedGame[]>([])
  const [reviews, setReviews] = useState<Map<string, GameReview>>(new Map())
  const [settings, setSettings] = useState<AnalysisSettings>(DEFAULT_ANALYSIS)
  const [pending, setPending] = useState(0)
  const queue = useQueue()

  useEffect(() => {
    const load = async () => {
      const s = await getSetting<AnalysisSettings>('analysis', DEFAULT_ANALYSIS)
      setSettings(s)
      setGames(await db.games.orderBy('playedAt').reverse().toArray())
      setReviews(new Map((await db.reviews.toArray()).map((r) => [r.gameId, r])))
      setPending((await pendingGames(s.limit)).length)
    }
    load()
    window.addEventListener(REVIEWS_EVENT, load)
    return () => window.removeEventListener(REVIEWS_EVENT, load)
  }, [])

  const report = useMemo(
    () => buildReport(games.filter((g) => reviews.has(g.id)).map((g) => ({ game: g, review: reviews.get(g.id)! }))),
    [games, reviews],
  )

  const save = async (s: AnalysisSettings) => {
    setSettings(s)
    await setSetting('analysis', s)
    setPending((await pendingGames(s.limit)).length)
  }

  const tabs: [ReviewTab, string][] = [
    ['games', 'Partidas'],
    ['report', 'Informe'],
    ['tree', 'Árbol de aperturas'],
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Mis partidas</h1>
          <p className="mt-1 text-gray-400">Revisa tus partidas jugada a jugada y entrena tus propios errores.</p>
        </div>
        <button className="btn btn-primary" onClick={nav.onRetry}>
          Reintentar errores
        </button>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Secciones">
        {tabs.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} className="chip shrink-0" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
      </div>

      {games.length === 0 ? (
        <div className="card">
          <p>No hay partidas importadas en este dispositivo.</p>
          <button className="btn btn-primary mt-2" onClick={nav.onAccount}>
            Conectar Lichess o Chess.com
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-sm">
              <span className="block text-gray-400">Partidas a analizar</span>
              <select className="input" value={settings.limit} disabled={queue.running} onChange={(e) => save({ ...settings, limit: Number(e.target.value) })}>
                {[10, 20, 50, 100, 200].map((n) => (
                  <option key={n} value={n}>
                    Últimas {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="block text-gray-400">Profundidad</span>
              <select className="input" value={settings.depth} disabled={queue.running} onChange={(e) => save({ ...settings, depth: Number(e.target.value) })}>
                {[
                  [10, 'Rápida (10)'],
                  [12, 'Normal (12)'],
                  [14, 'Precisa (14)'],
                  [16, 'Muy precisa (16)'],
                ].map(([d, l]) => (
                  <option key={d} value={d}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            {queue.running ? (
              <button className="btn" onClick={cancelAnalysis}>
                Detener
              </button>
            ) : (
              <button className="btn btn-primary" disabled={!pending} onClick={() => runAnalysis()}>
                {pending ? `Analizar ${pending} pendientes` : 'Todo analizado'}
              </button>
            )}
            <span className="text-sm text-gray-400">
              {reviews.size} de {games.length} analizadas · el análisis se guarda y no se repite
            </span>
          </div>
          {queue.running && (
            <Progress
              value={(queue.done + queue.partial) / Math.max(1, queue.total)}
              label={`Analizando partida ${queue.done + 1} de ${queue.total}…`}
            />
          )}
          {queue.error && <p className="mt-2 text-sm text-red-300">Error: {queue.error}</p>}
        </div>
      )}

      {tab === 'games' && <GameList games={games} reviews={reviews} onOpen={(id) => nav.onOpenGame(id)} />}
      {tab === 'report' && <InsightsView report={report} level={level} nav={nav} />}
      {tab === 'tree' && <OpeningTree games={games} />}
    </div>
  )
}

function GameList({ games, reviews, onOpen }: { games: ImportedGame[]; reviews: Map<string, GameReview>; onOpen: (id: string) => void }) {
  return (
    <ul className="divide-y divide-gray-700 rounded-[14px] bg-gray-800">
      {games.slice(0, 200).map((g) => {
        const r = reviews.get(g.id)
        const s = r && (g.userColor === 'white' ? r.white : r.black)
        const won = (g.result === '1-0') === (g.userColor === 'white') && g.result !== '1/2-1/2'
        const res = g.result === '1/2-1/2' ? '½' : won ? 'Victoria' : 'Derrota'
        const opp = g.userColor === 'white' ? g.black : g.white
        return (
          <li key={g.id}>
            <button className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 p-2 text-left hover:bg-gray-700" onClick={() => onOpen(g.id)}>
              <span className={`w-16 text-sm font-semibold ${g.result === '1/2-1/2' ? 'text-gray-300' : won ? 'text-green-400' : 'text-red-400'}`}>{res}</span>
              <span className="text-sm">
                {g.userColor === 'white' ? '♔' : '♚'} vs {opp}
              </span>
              <span className="truncate text-xs text-gray-400">
                {new Date(g.playedAt).toLocaleDateString('es')} · {g.speed} · {g.opening ?? ''}
              </span>
              <span className="ml-auto flex items-center gap-2 text-sm">
                {s ? (
                  <>
                    {s.counts.brilliant > 0 && (
                      <span className="flex items-center gap-1">
                        <MoveBadge cls="brilliant" size={14} />
                        {s.counts.brilliant}
                      </span>
                    )}
                    {s.counts.blunder > 0 && (
                      <span className="flex items-center gap-1">
                        <MoveBadge cls="blunder" size={14} />
                        {s.counts.blunder}
                      </span>
                    )}
                    <span className="font-semibold">{s.accuracy.toFixed(1)} %</span>
                  </>
                ) : (
                  <span className="text-gray-500">sin analizar</span>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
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
      <p className="text-sm text-gray-400">Tus partidas reales jugada a jugada, con tus resultados. ★ = jugada de tu repertorio.</p>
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
            Con {c === 'white' ? 'blancas' : 'negras'}
          </button>
        ))}
      </div>
      <p className="text-sm">
        <button className="text-blue-300 hover:underline" onClick={() => setPath([])}>
          Inicio
        </button>
        {trail.map((n, i) => (
          <button key={i} className="ml-1 text-blue-300 hover:underline" onClick={() => setPath(path.slice(0, i + 1))}>
            {n.ply % 2 === 0 ? `${n.ply / 2 + 1}.` : ''}
            {sanToSpanish(n.san)}
          </button>
        ))}
      </p>
      {myTurn && expected.size > 0 && ![...expected].some((x) => node.children[0]?.san === x) && node.children.length > 0 && (
        <p className="text-sm text-amber-300">
          Tu repertorio dice {[...expected].map(sanToSpanish).join(' o ')}, pero lo que más juegas aquí es {sanToSpanish(node.children[0].san)}.
        </p>
      )}
      {node.children.length === 0 ? (
        <p className="text-sm text-gray-400">No hay más partidas por aquí.</p>
      ) : (
        <table className="w-full text-sm">
          <thead className="text-gray-400">
            <tr>
              <th className="text-left">Jugada</th>
              <th>Partidas</th>
              <th>Tus puntos</th>
            </tr>
          </thead>
          <tbody>
            {node.children.map((c, i) => {
              const score = c.points / c.games
              return (
                <tr key={c.san} className="cursor-pointer text-center hover:bg-gray-700" onClick={() => setPath([...path, i])}>
                  <td className="text-left">
                    {c.ply % 2 === 0 ? `${c.ply / 2 + 1}. ` : `${Math.floor(c.ply / 2) + 1}… `}
                    {sanToSpanish(c.san)}
                    {expected.has(c.san) && <span className="ml-1 text-amber-300">★</span>}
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
