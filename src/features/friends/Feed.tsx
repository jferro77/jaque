import { t } from '../../i18n'
import type { FeedItem } from '../../lib/friendFeed'
import { timeAgo } from '../../lib/format'
import { localSan } from '../../lib/notation'
import MiniBoard from '../board/MiniBoard'
import MoveBadge from '../review/MoveBadge'

/** El tablón: quién ha hecho un brillante, con la posición en miniatura. Tocar una entrada abre su perfil. */
export default function Feed({ items, onFriend }: { items: FeedItem[]; onFriend: (id: string) => void }) {
  return (
    <ul className="max-h-[380px] space-y-1.5 overflow-y-auto" data-testid="friends-feed">
      {items.map((i) => (
        <li key={i.id}>
          <button className="flex w-full items-center gap-3 rounded-[12px] bg-gray-900 p-2 text-left" onClick={() => onFriend(i.userId)}>
            <MiniBoard fen={i.fen} orientation={i.fen.split(' ')[1] === 'b' ? 'black' : 'white'} size={64} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold leading-snug [overflow-wrap:anywhere]">{i.me ? t('Has hecho un brillante') : t('{name} ha hecho un brillante', { name: i.name })}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-400">
                <MoveBadge cls="brilliant" size={18} />
                <span className="figure text-gray-100">{localSan(i.san)}</span>· {timeAgo(i.at)}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
