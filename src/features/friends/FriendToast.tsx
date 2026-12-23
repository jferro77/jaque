import { useEffect, useState } from 'react'
import { t } from '../../i18n'
import type { FriendNews } from '../../lib/friendFeed'
import { localSan } from '../../lib/notation'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { GAMES_EVENT } from '../account/links'
import { useSyncState } from '../account/syncStore'
import MiniBoard from '../board/MiniBoard'
import { ANALYZED_EVENT } from '../review/analysisQueue'
import MoveBadge from '../review/MoveBadge'
import { watchFriends } from './feedStore'

const newsText = (n: FriendNews) =>
  !n.one
    ? t('Tus amigos han hecho {n} brillantes', { n: n.count })
    : n.count === 1
      ? t('¡{name} ha hecho un brillante!', { name: n.one.name })
      : t('¡{name} ha hecho {n} brillantes!', { name: n.one.name, n: n.count })

/** Aviso cuando un amigo hace un brillante. Bajo el de «Partida analizada», por si salen a la vez. */
export default function FriendToast({ onOpen }: { onOpen: (friendId?: string) => void }) {
  const { user } = useSyncState()
  const [news, setNews] = useState<FriendNews | null>(null)
  const myId = user?.id
  useEffect(() => {
    if (!myId) return
    const stop = watchFriends(myId, [ANALYZED_EVENT, GAMES_EVENT], (n) => {
      setNews(n)
      juice('star')
    })
    return () => {
      stop()
      setNews(null)
    }
  }, [myId])
  useEffect(() => {
    if (!news) return
    const id = window.setTimeout(() => setNews(null), 10_000)
    return () => window.clearTimeout(id)
  }, [news])
  if (!news) return null
  return (
    <div
      role="status"
      data-testid="friend-toast"
      className="fixed inset-x-4 top-[calc(9rem+env(safe-area-inset-top))] z-40 mx-auto flex max-w-md items-center gap-3 rounded-[16px] border-2 border-brand bg-gray-800 p-3 shadow-2xl animate-pop lg:top-auto lg:bottom-28 lg:left-auto lg:right-6 lg:mx-0"
    >
      <MiniBoard fen={news.last.fen} orientation={news.last.fen.split(' ')[1] === 'b' ? 'black' : 'white'} size={56} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug [overflow-wrap:anywhere]">{newsText(news)}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm">
          <MoveBadge cls="brilliant" size={18} /> <span className="figure">{localSan(news.last.san)}</span>
        </span>
      </span>
      <button
        className="btn btn-primary min-h-9 px-3"
        onClick={() => {
          onOpen(news.one?.userId)
          setNews(null)
        }}
      >
        {t('Ver')}
      </button>
      <button className="btn btn-ghost min-h-9 px-2" aria-label={t('Cerrar aviso')} onClick={() => setNews(null)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
