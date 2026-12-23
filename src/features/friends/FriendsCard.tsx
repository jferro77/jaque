import { useCallback, useEffect, useId, useState } from 'react'
import { t } from '../../i18n'
import { aliasProblem, groupGoal, parseFriendCode, weekBoard, type FriendCard } from '../../lib/friends'
import type { FeedItem } from '../../lib/friendFeed'
import { weekStart } from '../../lib/ghost'
import { tierOf } from '../../lib/playerLevel'
import { shareText } from '../../lib/share'
import { dayKey } from '../../lib/xp'
import { GameButton, GlowBar, LevelBadge } from '../../ui/game'
import Icon from '../../ui/Icon'
import RichIcon from '../../ui/RichIcon'
import { juice } from '../../ui/juice'
import { useSyncState } from '../account/syncStore'
import MoveBadge from '../review/MoveBadge'
import { addFriend, errText, leaveFriends, loadCards, publishCard, refreshCard, removeFriend, setShareFeats, setShareGames } from './friendsStore'
import { loadFeed, publishMine } from './feedStore'
import Feed from './Feed'

/** Brillantes y logros que se piden para el tablón (salen agrupados y por páginas). */
const FEED_SIZE = 100

/**
 * Diversión F7 · Competición (b): **amigos**. Publicas tu semana con un alias y compartes tu código; quien lo añade
 * aparece en la clasificación de la semana (personas reales, nunca rivales simulados) y en la meta común.
 */
export default function FriendsCard({ onAccount, onFriend }: { onAccount: () => void; onFriend: (id: string, game?: string, ply?: number) => void }) {
  const { configured, user } = useSyncState()
  const [mine, setMine] = useState<FriendCard | null>(null)
  const [friends, setFriends] = useState<FriendCard[]>([])
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [alias, setAlias] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [shared, setShared] = useState(false)
  const aliasId = useId()
  const codeId = useId()
  const myId = user?.id

  const load = useCallback(async () => {
    if (!myId) return
    try {
      const r = await loadCards(myId)
      setMine(r.mine)
      setFriends(r.friends)
      setState('ready')
      if (r.mine) {
        const cards = [r.mine, ...r.friends]
        const board = () => loadFeed(cards, myId, FEED_SIZE).then(setFeed)
        void board().catch(() => {})
        // Al abrir, tus cifras y tus brillantes se ponen al día.
        void refreshCard(myId)
          .then(() => publishMine(myId))
          .then(() => loadCards(myId))
          .then((x) => setMine(x.mine))
          .then(board)
          .catch(() => {})
      }
    } catch (e) {
      setError(errText(e))
      setState('error')
    }
  }, [myId])
  useEffect(() => {
    // Lee del servidor (sistema externo); el estado se pone al llegar la respuesta.
    const id = setTimeout(() => void load(), 0)
    return () => clearTimeout(id)
  }, [load])

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
      await load()
      return true
    } catch (e) {
      setError(errText(e))
      juice('wrong')
      return false
    } finally {
      setBusy(false)
    }
  }

  const head = <h2 className="text-lg">{t('Con tus amigos')}</h2>

  if (!configured || !user)
    return (
      <section className="card space-y-3" data-testid="friends-card">
        {head}
        <p className="text-sm text-gray-300">{t('Inicia sesión para competir con tus amigos: cada uno añade al otro con un código.')}</p>
        <button className="btn" onClick={onAccount}>
          {t('Ir a Cuenta')}
        </button>
      </section>
    )
  if (state === 'loading') return <section className="card h-40 animate-pulse" aria-busy="true" data-testid="friends-card" />
  if (state === 'error')
    return (
      <section className="card space-y-3" data-testid="friends-card">
        {head}
        <p className="text-sm text-gray-300">{error}</p>
        <button className="btn" onClick={() => void load()}>
          {t('Reintentar')}
        </button>
      </section>
    )

  if (!mine) {
    const problem = alias ? aliasProblem(alias) : 'short'
    return (
      <section className="card space-y-3" data-testid="friends-card">
        {head}
        <p className="text-sm text-gray-300">
          {t('Elige un alias y comparte tu semana. Tus amigos verán solo tu alias, tu nivel y tus cifras de esta semana (XP, días, lecciones y puzzles).')}
        </p>
        <label htmlFor={aliasId} className="block text-sm font-bold">
          {t('Tu alias')}
        </label>
        <input id={aliasId} className="w-full rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2" maxLength={24} value={alias} onChange={(e) => setAlias(e.target.value)} autoComplete="nickname" />
        {error && <p className="text-sm font-semibold text-red-400">{error}</p>}
        <GameButton disabled={busy || !!problem} onClick={() => void run(() => publishCard(user.id, null, alias))}>
          {t('Compartir mi semana')}
        </GameButton>
      </section>
    )
  }

  const week = weekStart(dayKey())
  const rows = weekBoard([mine, ...friends], user.id, week)
  const goal = groupGoal(rows)
  const parsed = parseFriendCode(code)
  return (
    <section className="card space-y-4" data-testid="friends-card">
      {head}
      <div className="flex items-center gap-3 rounded-[12px] bg-gray-900 p-3">
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{t('Tu código')}</span>
          <span className="figure block text-2xl tracking-[0.2em]" data-testid="friend-code">
            {mine.code}
          </span>
        </span>
        <button
          className="btn shrink-0"
          onClick={() =>
            void shareText(t('Juega conmigo en Jaque: añádeme con el código {code}', { code: mine.code }), 'Jaque').then((r) => setShared(r === 'shared' || r === 'copied'))
          }
        >
          <Icon name="share" size={18} />
          {shared ? t('¡Listo!') : t('Compartir')}
        </button>
      </div>
      {friends.length > 0 && (
        <div className="space-y-1.5">
          <p className="flex justify-between text-sm font-bold">
            <span>{t('Meta común de la semana')}</span>
            <span className="tabular-nums text-gray-400">
              {goal.total}/{goal.goal} XP
            </span>
          </p>
          <GlowBar value={goal.progress} color="var(--color-ok)" label={t('Meta común de la semana')} />
        </div>
      )}
      <ol className="space-y-1.5" aria-label={t('Clasificación de la semana')} data-testid="friends-board">
        {rows.map((r) => {
          const tier = tierOf(r.card.level)
          return (
            <li key={r.card.user_id} className={`flex items-center gap-3 rounded-[12px] p-2 ${r.me ? 'bg-brand-soft' : 'bg-gray-900'}`}>
              <span className="figure w-6 text-center text-lg">{r.rank}</span>
              <LevelBadge level={r.card.level} glyph={tier.glyph} color={tier.color} frame={r.card.frame} size={36} />
              <button className="min-w-0 flex-1 text-left" onClick={() => onFriend(r.card.user_id)} aria-label={t('Ver el perfil de {name}', { name: r.card.name })}>
                <span className="block truncate font-extrabold">{r.me ? t('{name} (tú)', { name: r.card.name }) : r.card.name}</span>
                <span className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-gray-400">
                  <span>{r.days === 1 ? t('1 día') : t('{n} días', { n: r.days })}</span>
                  {r.card.share_games && r.card.elo && <span className="tabular-nums">Elo {r.card.elo}</span>}
                  {r.card.share_games && (
                    <span className="flex items-center gap-1 tabular-nums">
                      <MoveBadge cls="brilliant" size={14} /> {r.card.brilliants}
                    </span>
                  )}
                </span>
              </button>
              <span className="figure shrink-0 tabular-nums">{r.xp} XP</span>
              {!r.me && (
                <button
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-gray-400 hover:bg-gray-700"
                  aria-label={t('Quitar a {name}', { name: r.card.name })}
                  disabled={busy}
                  onClick={() => {
                    if (confirm(t('¿Quitar a {name} de tus amigos?', { name: r.card.name }))) void run(() => removeFriend(r.card.user_id))
                  }}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </li>
          )
        })}
      </ol>
      {!mine.share_games && (
        <div className="space-y-2 rounded-[12px] border-2 border-brand bg-brand-soft p-3" data-testid="share-games">
          <p className="flex items-center gap-2 font-extrabold">
            <MoveBadge cls="brilliant" size={22} /> {t('Presume de tus partidas')}
          </p>
          <p className="text-sm text-gray-300">{t('Tus amigos verán tu Elo en Jaque, tus brillantes, tus logros y tus últimas 300 partidas, con el nombre de los jugadores.')}</p>
          <button className="btn btn-primary" disabled={busy} onClick={() => void run(() => setShareGames(user.id, true)).then((ok) => ok && juice('star'))}>
            {t('Compartirlos')}
          </button>
        </div>
      )}
      {mine.share_games && mine.share_feats === false && (
        <div className="space-y-2 rounded-[12px] border-2 border-brand bg-brand-soft p-3" data-testid="share-feats">
          <p className="flex items-center gap-2 font-extrabold">
            <RichIcon name="trophy" size={24} /> {t('Presume de tus logros')}
          </p>
          <p className="text-sm text-gray-300">{t('Saldrá en el tablón cuando subas de Elo (en Jaque, Lichess o Chess.com) o de nivel y cuando consigas un logro.')}</p>
          <button className="btn btn-primary" disabled={busy} onClick={() => void run(setShareFeats).then((ok) => ok && juice('star'))}>
            {t('Compartirlos')}
          </button>
        </div>
      )}
      {feed.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-base font-extrabold">{t('Tablón')}</h3>
          <Feed items={feed} cards={[mine, ...friends]} onFriend={onFriend} />
        </div>
      )}
      {friends.length === 0 && <p className="text-sm text-gray-300">{t('Aún no tienes amigos aquí. Comparte tu código o escribe el de alguien.')}</p>}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (parsed)
            void run(() => addFriend(parsed)).then((ok) => {
              if (ok) {
                setCode('')
                juice('correct')
              }
            })
        }}
      >
        <label htmlFor={codeId} className="sr-only">
          {t('Código de un amigo')}
        </label>
        <input
          id={codeId}
          className="min-w-0 flex-1 rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2 uppercase tracking-[0.15em]"
          placeholder={t('Código de un amigo')}
          maxLength={9}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoCapitalize="characters"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary shrink-0" disabled={busy || !parsed}>
          {t('Añadir')}
        </button>
      </form>
      {error && <p className="text-sm font-semibold text-red-400">{error}</p>}
      {mine.share_games && (
        <button
          className="block text-sm font-semibold text-gray-400 underline-offset-4 hover:underline"
          disabled={busy}
          onClick={() => {
            if (confirm(t('¿Dejar de compartir tu Elo, tus brillantes, tus logros y tus partidas? Tus amigos dejarán de verlos.'))) void run(() => setShareGames(user.id, false))
          }}
        >
          {t('Ocultar mi Elo y mis partidas')}
        </button>
      )}
      <button
        className="block text-sm font-semibold text-gray-400 underline-offset-4 hover:underline"
        disabled={busy}
        onClick={() => {
          if (confirm(t('¿Dejar de jugar con amigos? Se borran tu tarjeta y tus amistades.'))) void run(() => leaveFriends())
        }}
      >
        {t('Dejar de compartir')}
      </button>
    </section>
  )
}
