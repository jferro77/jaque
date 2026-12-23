import { useCallback, useEffect, useState } from 'react'
import { t } from '../../i18n'
import type { BrilliantItem } from '../../lib/friendFeed'
import type { FriendGame } from '../../lib/friendGames'
import type { FriendCard } from '../../lib/friends'
import { timeAgo } from '../../lib/format'
import { weekStart } from '../../lib/ghost'
import { localSan } from '../../lib/notation'
import { tierOf } from '../../lib/playerLevel'
import { dayKey } from '../../lib/xp'
import { LevelBadge } from '../../ui/game'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { CoachSays } from '../../ui/kit'
import { useSyncState } from '../account/syncStore'
import Board from '../board/Board'
import MoveBadge from '../review/MoveBadge'
import GameRow from '../review/GameRow'
import { loadBrilliants, loadFriendGames } from './feedStore'
import { errText, loadCards } from './friendsStore'

/** Brillantes que se dibujan de golpe (cada uno es un tablero) y los que se piden. */
const PAGE = 6
const MAX = 60
const GAMES_PAGE = 20

/** Perfil de un amigo: sus cifras frente a las tuyas y sus jugadas brillantes. Con tu propio id, lo que ven de ti. */
export default function FriendPage({ id, onBack, onGame }: { id: string; onBack: () => void; onGame: (key: string, ply?: number) => void }) {
  const { configured, user } = useSyncState()
  const myId = user?.id
  const [data, setData] = useState<{ card: FriendCard | null; mine: FriendCard | null; items: BrilliantItem[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [shown, setShown] = useState(PAGE)

  const [games, setGames] = useState<FriendGame[]>([])
  const [moreGames, setMoreGames] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!myId) return
    try {
      const { mine, friends } = await loadCards(myId)
      const card = id === myId ? mine : (friends.find((f) => f.user_id === id) ?? null)
      const [items, first] = card?.share_games ? await Promise.all([loadBrilliants([card], myId, MAX, id), loadFriendGames(id, 0, GAMES_PAGE)]) : [[], []]
      setGames(first)
      setMoreGames(first.length === GAMES_PAGE)
      setData({ card, mine, items })
      setError(null)
    } catch (e) {
      setError(errText(e))
    }
  }, [id, myId])
  useEffect(() => {
    // Lee del servidor (sistema externo); el estado se pone al llegar la respuesta.
    const timer = setTimeout(() => void load(), 0)
    return () => clearTimeout(timer)
  }, [load])

  const nextGames = async () => {
    setBusy(true)
    try {
      const page = await loadFriendGames(id, games.length, GAMES_PAGE)
      setGames((g) => [...g, ...page.filter((x) => !g.some((y) => y.key === x.key))])
      setMoreGames(page.length === GAMES_PAGE)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }

  const back = (
    <button className="btn btn-ghost -ml-2 px-2" onClick={onBack}>
      <Icon name="back" size={20} />
      {t('Volver')}
    </button>
  )
  if (error) return <Notice title={error} actions={[{ label: t('Reintentar'), onClick: () => void load(), primary: true }, { label: t('Volver'), onClick: onBack }]} />
  if (!configured || !user) return <Notice title={t('Inicia sesión para ver a tus amigos.')} actions={[{ label: t('Volver'), onClick: onBack, primary: true }]} />
  if (!data) return <p className="text-gray-400">{t('Cargando…')}</p>
  const { card, mine, items } = data
  if (!card) return <Notice title={t('Esta persona ya no está entre tus amigos.')} actions={[{ label: t('Volver'), onClick: onBack, primary: true }]} />

  const me = card.user_id === myId
  const week = weekStart(dayKey())
  const thisWeek = (c: FriendCard, n: number) => (c.week === week ? n : 0)
  const tier = tierOf(card.level)
  /** null = no lo comparte o aún no hay datos. */
  const rows: { label: string; of: (c: FriendCard) => number | null }[] = [
    { label: t('Nivel'), of: (c) => c.level },
    { label: t('Elo en Jaque'), of: (c) => (c.share_games ? c.elo : null) },
    { label: t('Brillantes'), of: (c) => (c.share_games ? c.brilliants : null) },
    { label: t('XP esta semana'), of: (c) => thisWeek(c, c.xp) },
    { label: t('Días esta semana'), of: (c) => thisWeek(c, c.days) },
    { label: t('Lecciones esta semana'), of: (c) => thisWeek(c, c.lessons) },
    { label: t('Puzzles esta semana'), of: (c) => thisWeek(c, c.puzzles) },
  ]
  const cell = (n: number | null, wins: boolean) => <td className={`figure w-20 py-2 text-center text-lg tabular-nums ${wins ? 'text-brand' : ''}`}>{n ?? '—'}</td>
  return (
    <div className="mx-auto max-w-3xl space-y-5" data-testid="friend-page">
      {back}
      <header className="flex items-center gap-4">
        <LevelBadge level={card.level} glyph={tier.glyph} color={tier.color} frame={card.frame} size={72} />
        <h1 className="page-title min-w-0 [overflow-wrap:anywhere]">{me ? t('{name} (tú)', { name: card.name }) : card.name}</h1>
      </header>
      <section className="card">
        <table className="w-full">
          <thead>
            <tr className="text-sm text-gray-400">
              <th className="sr-only">{t('Cifra')}</th>
              <th className="max-w-20 truncate font-bold">{card.name}</th>
              {!me && mine && <th className="font-bold">{t('Tú')}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {rows.map(({ label, of }) => {
              const a = of(card)
              const b = !me && mine ? of(mine) : null
              return (
                <tr key={label}>
                  <th scope="row" className="py-2 text-left font-semibold">
                    {label}
                  </th>
                  {cell(a, a !== null && b !== null && a > b)}
                  {!me && mine && cell(b, a !== null && b !== null && b > a)}
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl">
          <MoveBadge cls="brilliant" size={26} /> {t('Jugadas brillantes')}
        </h2>
        {items.length === 0 ? (
          <CoachSays mood="explica">
            <p>{!card.share_games ? t('No comparte sus partidas.') : t('Aún no hay ninguna. Un sacrificio correcto aparecerá aquí.')}</p>
          </CoachSays>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="friend-brilliants">
            {items.slice(0, shown).map((i) => (
              <li key={i.id}>
                <button className="block w-full" onClick={() => onGame(i.game, i.ply + 1)} aria-label={t('Ver la jugada {san}', { san: localSan(i.san) })}>
                  <span className="pointer-events-none block">
                    <Board fen={i.fen} orientation={i.fen.split(' ')[1] === 'b' ? 'black' : 'white'} arrows={[i.uci]} />
                  </span>
                </button>
                <p className="mt-1 flex items-center gap-1.5 text-sm">
                  <MoveBadge cls="brilliant" size={16} /> <span className="figure">{localSan(i.san)}</span>
                  <span className="text-gray-400">· {timeAgo(i.at)}</span>
                </p>
                {i.rival && <p className="truncate text-sm text-gray-400">{t('contra {name}', { name: i.rival })}</p>}
              </li>
            ))}
          </ul>
        )}
        {items.length > shown && (
          <button className="btn w-full" onClick={() => setShown(shown + PAGE)}>
            {t('Ver más')}
          </button>
        )}
      </section>
      {card.share_games && (
        <section className="space-y-3">
          <h2 className="text-xl">{t('Partidas')}</h2>
          {games.length === 0 ? (
            <p className="text-sm text-gray-300">{t('Aún no hay partidas.')}</p>
          ) : (
            <ul className="card divide-y divide-gray-700 overflow-hidden !p-0" data-testid="friend-games">
              {games.map((g) => (
                <li key={g.key}>
                  <GameRow game={g.game} review={g.review} onOpen={() => onGame(g.key)} />
                </li>
              ))}
            </ul>
          )}
          {moreGames && (
            <button className="btn w-full" disabled={busy} onClick={() => void nextGames()}>
              {t('Ver más')}
            </button>
          )}
        </section>
      )}
    </div>
  )
}
