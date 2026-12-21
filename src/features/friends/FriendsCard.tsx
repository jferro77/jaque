import { useCallback, useEffect, useId, useState } from 'react'
import { t } from '../../i18n'
import { aliasProblem, groupGoal, parseFriendCode, weekBoard, type FriendCard } from '../../lib/friends'
import { weekStart } from '../../lib/ghost'
import { tierOf } from '../../lib/playerLevel'
import { shareText } from '../../lib/share'
import { dayKey } from '../../lib/xp'
import { GameButton, GlowBar, LevelBadge } from '../../ui/game'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { useSyncState } from '../account/syncStore'
import { addFriend, FRIENDS_ON_KEY, FriendsFail, leaveFriends, loadCards, publishCard, refreshCard, removeFriend, type FriendsError } from './friendsStore'

const ERRORS: Record<FriendsError, string> = {
  'no-server': 'Los amigos necesitan conexión con el servidor de Jaque.',
  'not-ready': 'El servidor aún no tiene preparada la parte de amigos.',
  'not-found': 'No hay nadie con ese código.',
  self: 'Ese es tu propio código.',
  'no-card': 'Primero comparte tu semana.',
  limit: 'Ya tienes 50 amigos, el máximo.',
  network: 'No se pudo conectar. Inténtalo de nuevo.',
}
const errText = (e: unknown) => t(ERRORS[e instanceof FriendsFail ? e.kind : 'network'])

/**
 * Diversión F7 · Competición (b): **amigos**. Publicas tu semana con un alias y compartes tu código; quien lo añade
 * aparece en la clasificación de la semana (personas reales, nunca rivales simulados) y en la meta común.
 */
export default function FriendsCard({ onAccount }: { onAccount: () => void }) {
  const { configured, user } = useSyncState()
  const [mine, setMine] = useState<FriendCard | null>(null)
  const [friends, setFriends] = useState<FriendCard[]>([])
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
        localStorage.setItem(FRIENDS_ON_KEY, myId)
        // Al abrir, tus cifras de la semana se ponen al día.
        void refreshCard(myId)
          .then(() => loadCards(myId))
          .then((x) => setMine(x.mine))
          .catch(() => {})
      } else localStorage.removeItem(FRIENDS_ON_KEY)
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
              <span className="min-w-0 flex-1">
                <span className="block truncate font-extrabold">{r.me ? t('{name} (tú)', { name: r.card.name }) : r.card.name}</span>
                <span className="block text-xs font-semibold text-gray-400">{r.days === 1 ? t('1 día') : t('{n} días', { n: r.days })}</span>
              </span>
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
      <button
        className="text-sm font-semibold text-gray-400 underline-offset-4 hover:underline"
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
