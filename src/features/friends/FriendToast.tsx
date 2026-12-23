import { useEffect, useState } from 'react'
import { t } from '../../i18n'
import { achievementOf, eloOf, type FriendNews } from '../../lib/friendFeed'
import { localSan } from '../../lib/notation'
import Icon from '../../ui/Icon'
import { juice } from '../../ui/juice'
import { GAMES_EVENT } from '../account/links'
import { useSyncState } from '../account/syncStore'
import { ANALYZED_EVENT } from '../review/analysisQueue'
import { BrilliantBoard, FeatArt } from './Feed'
import { SITE_NAMES } from './sites'
import { watchFriends } from './feedStore'

function eloText(name: string, value: string): string {
  const { site, elo } = eloOf(value)!
  return t('¡{name} ha llegado a {n} de Elo en {site}!', { name, n: elo, site: SITE_NAMES[site] })
}

function newsText({ one, count, brilliants, last }: FriendNews): string {
  if (!one) return brilliants ? t('Tus amigos han hecho {n} brillantes', { n: count }) : t('Tus amigos tienen {n} novedades', { n: count })
  const name = one.name
  if (count > 1) return brilliants ? t('¡{name} ha hecho {n} brillantes!', { name, n: count }) : t('{name} tiene {n} novedades', { name, n: count })
  if (last.kind === 'elo') return eloText(name, last.value)
  if (last.kind === 'level') return t('¡{name} ha subido al nivel {n}!', { name, n: last.value })
  if (last.kind === 'achievement') return t('¡{name} ha conseguido un logro!', { name })
  return t('¡{name} ha hecho un brillante!', { name })
}

/** Aviso cuando un amigo hace un brillante, sube de Elo o de nivel o consigue un logro. Bajo el de «Partida analizada», por si salen a la vez. */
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
      {news.last.kind === 'brilliant' ? <BrilliantBoard item={news.last} size={56} /> : <FeatArt item={news.last} size={56} />}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-snug [overflow-wrap:anywhere]">{newsText(news)}</span>
        {news.last.kind === 'brilliant' && <span className="figure mt-0.5 block text-sm">{localSan(news.last.san)}</span>}
        {news.last.kind === 'achievement' && <span className="mt-0.5 block text-sm">{achievementOf(news.last.value)!.name}</span>}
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
