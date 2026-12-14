import { useEffect, useState } from 'react'
import { db, type ImportedGame, type LinkedAccount } from '../../lib/db'
import { timeAgo } from '../../lib/format'
import type { GameReview } from '../../lib/review'
import { getSetting } from '../../lib/db'
import Icon from '../../ui/Icon'
import { GAMES_EVENT, refreshLinkedGames } from '../account/links'
import { SYNCED_EVENT } from '../account/syncStore'
import { REVIEWS_EVENT, useQueue } from '../review/analysisQueue'
import GameRow from '../review/GameRow'
import { RESULT } from '../review/result'
import { outcomeOf } from '../../lib/highlights'
import ConnectAccounts from './ConnectAccounts'
import { t } from '../../i18n'

const SHOWN = 5

/** Inicio: tus últimas partidas de Lichess/Chess.com (o conectar una cuenta si aún no hay ninguna). */
export default function RecentGames({ onOpen, onAll }: { onOpen: (gameId: string) => void; onAll: () => void }) {
  const [data, setData] = useState<{ links: LinkedAccount[]; games: ImportedGame[]; total: number; reviews: Map<string, GameReview>; refreshedAt: number } | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const queue = useQueue()

  useEffect(() => {
    const load = async () => {
      const games = await db.games.orderBy('playedAt').reverse().limit(SHOWN).toArray()
      const reviews = await db.reviews.bulkGet(games.map((g) => g.id))
      setData({
        links: await db.links.toArray(),
        games,
        total: await db.games.count(),
        reviews: new Map(reviews.filter((r): r is GameReview => !!r).map((r) => [r.gameId, r])),
        refreshedAt: await getSetting<number>('gamesRefreshedAt', 0),
      })
    }
    load()
    const evs = [GAMES_EVENT, REVIEWS_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, load))
    return () => evs.forEach((e) => window.removeEventListener(e, load))
  }, [])

  if (!data) return <section className="card h-48 animate-pulse" aria-busy="true" />

  if (!data.links.length)
    return (
      <section className="card border-2 border-dashed border-brand/40">
        <ConnectAccounts />
      </section>
    )

  const refresh = async () => {
    setRefreshing(true)
    try {
      await refreshLinkedGames(true)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <section className="card p-0 sm:p-0" aria-labelledby="recent-title">
      <div className="flex items-center gap-2 px-4 pb-2 pt-4 sm:px-5">
        <div className="min-w-0">
          <h2 id="recent-title" className="text-xl">
            {t('Tus últimas partidas')}
          </h2>
          <p className="truncate text-xs text-gray-400">
            {data.links.map((l) => `${l.id === 'lichess' ? 'Lichess' : 'Chess.com'}: ${l.username}`).join(' · ')}
            {data.refreshedAt > 0 && ` · ${t('actualizado {ago}', { ago: timeAgo(data.refreshedAt) })}`}
          </p>
        </div>
        <button
          className="btn btn-ghost ml-auto min-h-9 px-2"
          onClick={refresh}
          disabled={refreshing}
          aria-label={t('Buscar partidas nuevas')}
          title={data.refreshedAt ? t('Actualizado {ago}', { ago: timeAgo(data.refreshedAt) }) : t('Buscar partidas nuevas')}
        >
          <span className={refreshing ? 'animate-spin' : ''}>
            <Icon name="refresh" size={18} />
          </span>
        </button>
      </div>
      {data.games.length > 0 && (
        <div className="flex items-center gap-1.5 px-4 pb-3 sm:px-5" aria-label={t('Resultados recientes')}>
          {/* Mismo orden que la lista: la más reciente, primero. */}
          {data.games.map((g, i) => {
            const r = RESULT[outcomeOf(g)]
            return (
              <span key={g.id} title={i === 0 ? `${r.label} (${t('la más reciente')})` : r.label} className={`grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-xs font-black animate-pop ${r.badge} ${i === 0 ? 'ring-2 ring-gray-100 ring-offset-2 ring-offset-gray-800' : ''}`} style={{ animationDelay: `${i * 60}ms` }}>
                {r.label[0]}
              </span>
            )
          })}
        </div>
      )}
      {data.games.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-gray-400">{t('Aún no hay partidas. Juega una en Lichess o Chess.com y aparecerá aquí.')}</p>
      ) : (
        <ul className="divide-y divide-gray-700 border-t border-gray-700">
          {data.games.map((g) => (
            <li key={g.id}>
              <GameRow game={g} review={data.reviews.get(g.id)} analyzing={queue.running && queue.current === g.id} onOpen={() => onOpen(g.id)} />
            </li>
          ))}
        </ul>
      )}
      <button className="flex w-full items-center justify-center gap-1 border-t border-gray-700 py-3 text-sm font-semibold text-brand hover:bg-gray-700" onClick={onAll}>
        Ver todas ({data.total}) y tus mejores partidas
        <Icon name="arrow" size={16} />
      </button>
    </section>
  )
}
