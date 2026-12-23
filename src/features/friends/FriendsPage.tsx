import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { t } from '../../i18n'
import { aliasProblem, groupGoal, parseFriendInput, weekBoard, type BoardRow, type FriendCard } from '../../lib/friends'
import type { FeedItem } from '../../lib/friendFeed'
import { weekStart } from '../../lib/ghost'
import { isNative } from '../../lib/native'
import { tierOf } from '../../lib/playerLevel'
import { shareText } from '../../lib/share'
import { dayKey } from '../../lib/xp'
import { GameButton, GlowBar, LevelBadge, ScreenTitle } from '../../ui/game'
import Icon from '../../ui/Icon'
import { CoachSays } from '../../ui/kit'
import RichIcon from '../../ui/RichIcon'
import { confetti, juice } from '../../ui/juice'
import SessionSection from '../account/sections/SessionSection'
import { useSyncState } from '../account/syncStore'
import MoveBadge from '../review/MoveBadge'
import { addFriend, errText, joinFriends, leaveFriends, loadCards, refreshCard, removeFriend, setShareGames, suggestedName } from './friendsStore'
import { loadFeed, publishMine } from './feedStore'
import Feed from './Feed'
import { clearInvite, inviteAppUrl, inviteUrl, pendingInvite } from './invite'

/** Brillantes y logros que se piden para el tablón (salen agrupados y por páginas). */
const FEED_SIZE = 100
/** Amigos a la vista en la clasificación; el resto, con «Ver más». */
const TOP = 5

const input = 'min-w-0 rounded-[12px] border-2 border-gray-700 bg-gray-900 px-3 py-2'
const quiet = 'block text-sm font-semibold text-gray-400 underline-offset-4 hover:underline'

type OnFriend = (id: string, game?: string, ply?: number) => void

/**
 * **Amigos**: invitas con un enlace (o tu código), y en cuanto os añadís os veis en el tablón y en la clasificación de
 * la semana. Personas reales, nunca rivales simulados. Compartir se acepta una vez, al entrar.
 */
export default function FriendsPage({ onFriend, onPrivacy }: { onFriend: OnFriend; onPrivacy: () => void }) {
  const { configured, user, ready } = useSyncState()
  const [invite, setInvite] = useState(pendingInvite)
  const dropInvite = () => {
    clearInvite()
    setInvite(null)
  }
  let body: ReactNode
  if (!configured) body = <p className="card text-sm text-gray-300">{t('Los amigos necesitan conexión con el servidor de Jaque.')}</p>
  else if (!ready) body = <div className="card h-40 animate-pulse" aria-busy="true" />
  else if (!user)
    body = (
      <div className="mx-auto max-w-2xl space-y-4">
        <CoachSays mood={invite ? 'celebra' : 'explica'} title={invite ? t('¡Te han invitado!') : undefined}>
          <p>{invite ? t('Entra con tu cuenta y ya podréis veros.') : t('Entra con tu cuenta para ver a tus amigos.')}</p>
        </CoachSays>
        {invite && !isNative() && /android/i.test(navigator.userAgent) && (
          <a className="btn w-full" href={inviteAppUrl(invite)}>
            {t('Abrir en la app de Jaque')}
          </a>
        )}
        <SessionSection onPrivacy={onPrivacy} />
      </div>
    )
  else body = <Friends key={user.id} myId={user.id} invite={invite} dropInvite={dropInvite} onFriend={onFriend} />
  return (
    <div className="space-y-5" data-testid="friends-card">
      <ScreenTitle icon="friends" color="var(--color-sky)" title={t('Amigos')} />
      {body}
    </div>
  )
}

function Friends({ myId, invite, dropInvite, onFriend }: { myId: string; invite: string | null; dropInvite: () => void; onFriend: OnFriend }) {
  const [mine, setMine] = useState<FriendCard | null>(null)
  const [friends, setFriends] = useState<FriendCard[]>([])
  const [feed, setFeed] = useState<FeedItem[] | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await loadCards(myId)
      setMine(r.mine)
      setFriends(r.friends)
      setState('ready')
      if (r.mine) {
        const cards = [r.mine, ...r.friends]
        const board = () => loadFeed(cards, myId, FEED_SIZE).then(setFeed)
        void board().catch(() => setFeed((f) => f ?? []))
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
  /** Añade a un amigo; la invitación pendiente se da por usada. */
  const add = async (code: string) => {
    const ok = await run(() => addFriend(code))
    if (ok) {
      dropInvite()
      juice('star')
      void confetti('small')
    }
    return ok
  }

  if (state === 'loading') return <div className="card h-40 animate-pulse" aria-busy="true" />
  if (state === 'error')
    return (
      <section className="card space-y-3">
        <p className="text-sm text-gray-300">{error}</p>
        <button className="btn" onClick={() => void load()}>
          {t('Reintentar')}
        </button>
      </section>
    )

  const problem = error && (
    <p role="alert" className="text-sm font-semibold text-red-400">
      {error}
    </p>
  )
  if (!mine)
    return (
      <Join
        invited={!!invite}
        busy={busy}
        error={problem}
        onJoin={async (name) => {
          const ok = await run(() => joinFriends(myId, name))
          // Si algo falla a medias, la tarjeta ya puede existir: se vuelve a leer.
          if (!ok) await load()
          else if (invite) await add(invite)
          else juice('star')
        }}
      />
    )

  const rows = weekBoard([mine, ...friends], myId, weekStart(dayKey()))
  // `undefined`: el servidor aún no sabe de logros.
  const hidden = !mine.share_games || mine.share_feats === false
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="space-y-5 lg:order-2">
        {invite && (
          <section className="card space-y-3 !border-brand" data-testid="friend-invite">
            <p className="flex items-center gap-3 font-display text-lg font-extrabold">
              <RichIcon name="gift" size={34} /> {t('¡Te han invitado!')}
            </p>
            <p className="text-sm text-gray-300">{t('Al aceptar, os veréis los dos en el tablón.')}</p>
            <div className="flex gap-2">
              <GameButton className="flex-1" disabled={busy} onClick={() => void add(invite)}>
                {t('Aceptar')}
              </GameButton>
              <button className="btn" onClick={dropInvite}>
                {t('Ahora no')}
              </button>
            </div>
            {problem}
          </section>
        )}
        <Invite code={mine.code} main={!invite} busy={busy} onAdd={add} error={!invite && problem} />
        {hidden && (
          <section className="card space-y-2 !border-brand" data-testid="share-games">
            <p className="flex items-center gap-2 font-extrabold">
              <RichIcon name="trophy" size={24} /> {t('Sal tú también en el tablón')}
            </p>
            <Sees />
            <button className="btn btn-primary" disabled={busy} onClick={() => void run(() => setShareGames(myId, true)).then((ok) => ok && juice('star'))}>
              {t('Activar')}
            </button>
          </section>
        )}
        {friends.length > 0 && <Week rows={rows} busy={busy} onFriend={onFriend} onRemove={(c) => void run(() => removeFriend(c.user_id))} />}
        <details className="px-1">
          <summary className="cursor-pointer text-sm font-semibold text-gray-400">{t('Privacidad')}</summary>
          <div className="mt-3 space-y-3">
            {mine.share_games && (
              <button
                className={quiet}
                disabled={busy}
                onClick={() => {
                  if (confirm(t('¿Dejar de compartir tu Elo, tus brillantes, tus logros y tus partidas? Tus amigos dejarán de verlos.'))) void run(() => setShareGames(myId, false))
                }}
              >
                {t('Ocultar mi Elo y mis partidas')}
              </button>
            )}
            <button
              className={quiet}
              disabled={busy}
              onClick={() => {
                if (confirm(t('¿Dejar de jugar con amigos? Se borran tu tarjeta y tus amistades.'))) void run(() => leaveFriends())
              }}
            >
              {t('Salir de Amigos')}
            </button>
          </div>
        </details>
      </div>
      <section className="card space-y-3" data-tour="friends-feed">
        <h2 className="text-lg">{t('Tablón')}</h2>
        {!feed ? (
          <div className="h-40 animate-pulse rounded-[12px] bg-gray-900" aria-busy="true" />
        ) : feed.length ? (
          <Feed items={feed} cards={[mine, ...friends]} onFriend={onFriend} />
        ) : (
          <div className="flex items-center gap-4 rounded-[12px] bg-gray-900 p-4">
            <MoveBadge cls="brilliant" size={40} />
            <p className="text-sm font-semibold text-gray-300">{t('Aquí saldrán los brillantes, las subidas de Elo y los logros de todos.')}</p>
          </div>
        )}
      </section>
    </div>
  )
}

/** Qué ven los amigos: se enseña siempre antes de activar compartir. */
const Sees = () => (
  <p className="text-sm text-gray-300">
    {t('Tus amigos verán tu nivel, tu semana, tu Elo, tus brillantes, tus logros y tus últimas 300 partidas, con el nombre de los jugadores. Nadie más.')}
  </p>
)

/** Entrar en Amigos: un nombre y un botón. */
function Join({ invited, busy, error, onJoin }: { invited: boolean; busy: boolean; error: ReactNode; onJoin: (name: string) => Promise<void> }) {
  const [name, setName] = useState('')
  const id = useId()
  useEffect(() => {
    void suggestedName().then((n) => setName((now) => now || n))
  }, [])
  return (
    <form
      className="card mx-auto max-w-2xl space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!busy && !aliasProblem(name)) void onJoin(name)
      }}
    >
      <CoachSays mood="celebra" title={invited ? t('¡Te han invitado!') : undefined}>
        <p>{t('¿Cómo quieres que te vean tus amigos?')}</p>
      </CoachSays>
      <label htmlFor={id} className="sr-only">
        {t('Tu nombre')}
      </label>
      <input id={id} className={`${input} w-full text-lg font-bold`} placeholder={t('Tu nombre')} maxLength={24} value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <Sees />
      {error}
      <GameButton type="submit" className="w-full" disabled={busy || !!aliasProblem(name)}>
        {invited ? t('Aceptar la invitación') : t('Empezar')}
      </GameButton>
    </form>
  )
}

/** Invitar con un enlace y, por si acaso, el código a mano. */
function Invite({ code, main, busy, onAdd, error }: { code: string; main: boolean; busy: boolean; onAdd: (code: string) => Promise<boolean>; error: ReactNode }) {
  const [text, setText] = useState('')
  const [sent, setSent] = useState<'shared' | 'copied' | null>(null)
  const id = useId()
  const parsed = parseFriendInput(text)
  const share = async () => {
    const r = await shareText(`${t('¿Nos vemos en Jaque? Añádeme con este enlace:')} ${inviteUrl(code)}`, 'Jaque')
    setSent(r === 'shared' || r === 'copied' ? r : null)
  }
  return (
    <section className="card space-y-4" data-tour="friends-invite">
      <GameButton icon="friends" variant={main ? 'primary' : 'ghost'} className="w-full" onClick={() => void share()}>
        {t('Invitar a un amigo')}
      </GameButton>
      <p className="text-center text-sm text-gray-300" role="status">
        {sent === 'copied' ? (
          <b className="text-ok">{t('Enlace copiado: pégalo donde quieras.')}</b>
        ) : (
          <>
            {t('Tu código')}: <b className="figure tracking-[0.15em] text-gray-100" data-testid="friend-code">{code}</b>
          </>
        )}
      </p>
      <form
        className="flex gap-2 border-t border-gray-700 pt-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (parsed) void onAdd(parsed).then((ok) => ok && setText(''))
        }}
      >
        <label htmlFor={id} className="sr-only">
          {t('Código o enlace de un amigo')}
        </label>
        <input id={id} className={`${input} flex-1`} placeholder={t('Código o enlace de un amigo')} value={text} onChange={(e) => setText(e.target.value)} autoCapitalize="characters" autoComplete="off" />
        <button type="submit" className="btn btn-primary shrink-0" disabled={busy || !parsed}>
          {t('Añadir')}
        </button>
      </form>
      {error}
    </section>
  )
}

/** Clasificación de la semana y meta común. */
function Week({ rows, busy, onFriend, onRemove }: { rows: BoardRow[]; busy: boolean; onFriend: OnFriend; onRemove: (c: FriendCard) => void }) {
  const [all, setAll] = useState(false)
  const goal = groupGoal(rows)
  return (
    <section className="card space-y-3" data-tour="friends-board">
      <h2 className="text-lg">{t('Esta semana')}</h2>
      <ol className="space-y-1.5" aria-label={t('Clasificación de la semana')} data-testid="friends-board">
        {rows.slice(0, all ? undefined : TOP).map((r) => {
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
                    if (confirm(t('¿Quitar a {name} de tus amigos?', { name: r.card.name }))) onRemove(r.card)
                  }}
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </li>
          )
        })}
      </ol>
      {rows.length > TOP && !all && (
        <button className="btn w-full" onClick={() => setAll(true)}>
          {t('Ver más')}
        </button>
      )}
      <div className="space-y-1.5">
        <p className="flex justify-between text-sm font-bold">
          <span>{t('Meta común de la semana')}</span>
          <span className="tabular-nums text-gray-400">
            {goal.total}/{goal.goal} XP
          </span>
        </p>
        <GlowBar value={goal.progress} color="var(--color-ok)" label={t('Meta común de la semana')} />
      </div>
    </section>
  )
}
