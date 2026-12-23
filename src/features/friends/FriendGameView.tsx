import { useEffect, useMemo, useRef, useState } from 'react'
import { t } from '../../i18n'
import { speedName, timeAgo } from '../../lib/format'
import { replay, type FriendGame } from '../../lib/friendGames'
import { localSan } from '../../lib/notation'
import { openingName } from '../../lib/openingNames'
import Icon from '../../ui/Icon'
import Notice from '../../ui/Notice'
import { useHotkeys } from '../../ui/hotkeys'
import { useSyncState } from '../account/syncStore'
import Board from '../board/Board'
import { AccuracyRing } from '../review/GameRow'
import MoveBadge from '../review/MoveBadge'
import { loadFriendGame } from './feedStore'
import { errText } from './friendsStore'

/** Una partida de un amigo: se recorre jugada a jugada, con la nota de cada una si la tenía analizada. */
export default function FriendGameView({ userId, gameKey, initialPly = 0, onBack }: { userId: string; gameKey: string; initialPly?: number; onBack: () => void }) {
  const { user } = useSyncState()
  const myId = user?.id
  /** null = no existe. */
  const [data, setData] = useState<FriendGame | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    if (!myId) return
    let alive = true
    loadFriendGame(userId, gameKey).then(
      (g) => {
        if (!alive) return
        setData(g)
        setError(null)
      },
      (e) => alive && setError(errText(e)),
    )
    return () => {
      alive = false
    }
  }, [myId, userId, gameKey, tries])

  const leave = { label: t('Volver'), onClick: onBack, primary: true }
  if (!myId) return <Notice title={t('Inicia sesión para ver a tus amigos.')} actions={[leave]} />
  if (error) return <Notice title={error} actions={[{ label: t('Reintentar'), onClick: () => setTries(tries + 1), primary: true }, { ...leave, primary: false }]} />
  if (data === undefined) return <p className="text-gray-400">{t('Cargando…')}</p>
  if (!data) return <Notice title={t('Esta partida ya no está disponible.')} actions={[leave]} />
  return <Viewer data={data} initialPly={initialPly} onBack={onBack} />
}

function Viewer({ data: { game, review }, initialPly, onBack }: { data: FriendGame; initialPly: number; onBack: () => void }) {
  const line = useMemo(() => replay(game.moves), [game.moves])
  const last = line.length - 1
  const [at, setAt] = useState(Math.min(initialPly, last))
  const [flip, setFlip] = useState(false)
  const go = (n: number) => setAt(Math.max(0, Math.min(last, n)))
  useHotkeys({ arrowleft: () => go(at - 1), arrowright: () => go(at + 1), home: () => go(0), end: () => go(last), f: () => setFlip(!flip) })
  // La jugada actual, a la vista dentro de la lista (sin mover la página).
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-current]')
    if (el && list.current) list.current.scrollTop = el.offsetTop - list.current.clientHeight / 2
  }, [at])

  const cur = line[at]
  const cls = at > 0 ? review?.classes[at - 1] : undefined
  const bottom = (game.userColor === 'white') !== flip ? 'white' : 'black'
  const player = (side: 'white' | 'black') => {
    const rating = side === 'white' ? game.whiteRating : game.blackRating
    return (
      <div className="flex min-h-10 items-center gap-2 font-bold">
        <span className={`h-3.5 w-3.5 shrink-0 rounded-full border border-gray-500 ${side === 'white' ? 'bg-white' : 'bg-gray-950'}`} aria-hidden="true" />
        <span className="min-w-0 truncate">{side === 'white' ? game.white : game.black}</span>
        {rating && <span className="text-sm text-gray-400 tabular-nums">{rating}</span>}
        {review && (
          <span className="ml-auto">
            <AccuracyRing value={review[side].accuracy} size={36} />
          </span>
        )}
      </div>
    )
  }
  const nav = (label: string, icon: 'first' | 'prev' | 'next' | 'last', to: number, off: boolean) => (
    <button className="btn flex-1 px-1" onClick={() => go(to)} disabled={off} aria-label={label}>
      <Icon name={icon} size={20} />
    </button>
  )
  return (
    <div className="space-y-3" data-testid="friend-game">
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost -ml-2 px-2" onClick={onBack}>
          <Icon name="back" size={20} />
          {t('Volver')}
        </button>
        <span className="figure ml-auto text-xl">{game.result === '1/2-1/2' ? '½-½' : game.result}</span>
      </div>
      <h1 className="sr-only">
        {game.white} – {game.black}
      </h1>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
        <div className="space-y-2 md:w-[clamp(300px,calc(100dvh-290px),min(560px,55vw))]">
          {player(bottom === 'white' ? 'black' : 'white')}
          <Board fen={cur.fen} orientation={bottom} movable="none" lastMove={cur.uci} badge={cls && cur.uci ? { square: cur.uci.slice(2, 4), node: <MoveBadge cls={cls} size="fill" /> } : undefined} />
          {player(bottom)}
          <div className="flex gap-2">
            {nav(t('Primera posición'), 'first', 0, at === 0)}
            {nav(t('Jugada anterior'), 'prev', at - 1, at === 0)}
            {nav(t('Jugada siguiente'), 'next', at + 1, at === last)}
            {nav(t('Última posición'), 'last', last, at === last)}
            <button className="btn flex-1 px-1" onClick={() => setFlip(!flip)} aria-label={t('Girar el tablero')}>
              <Icon name="refresh" size={20} />
            </button>
          </div>
        </div>
        <section className="card space-y-3">
          <p className="text-sm text-gray-400">
            {speedName(game.speed)} · {timeAgo(game.playedAt)}
            {game.opening && ` · ${openingName(game.opening)}`}
          </p>
          <ol ref={list} className="relative grid max-h-72 grid-cols-[auto_1fr_1fr] items-center gap-x-2 gap-y-1 overflow-y-auto md:max-h-[60dvh]" aria-label={t('Jugadas de la partida')}>
            {line.slice(1).map((m, i) => (
              <li key={i} className="contents">
                {i % 2 === 0 && <span className="text-right text-sm text-gray-400 tabular-nums">{i / 2 + 1}.</span>}
                <button
                  className={`flex min-h-9 items-center gap-1.5 rounded-[8px] px-2 text-left font-semibold ${at === i + 1 ? 'bg-brand text-on-brand' : 'hover:bg-gray-700'}`}
                  aria-current={at === i + 1 ? 'step' : undefined}
                  onClick={() => go(i + 1)}
                >
                  {localSan(m.san!)}
                  {review?.classes[i] && <MoveBadge cls={review.classes[i]} size={16} />}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
