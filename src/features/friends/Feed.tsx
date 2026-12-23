import { useState, type ReactNode } from 'react'
import { locale, t } from '../../i18n'
import { speedName, timeAgo } from '../../lib/format'
import { achievementOf, eloOf, groupFeed, type BrilliantItem, type EloMark, type FeatItem, type FeedGroup, type FeedItem } from '../../lib/friendFeed'
import type { FriendCard } from '../../lib/friends'
import { localSan } from '../../lib/notation'
import { tierOf } from '../../lib/playerLevel'
import { CLASS_INFO } from '../../lib/review'
import { LevelBadge } from '../../ui/game'
import RichIcon from '../../ui/RichIcon'
import MiniBoard from '../board/MiniBoard'
import { Medal } from '../gamification/medals'
import MoveBadge from '../review/MoveBadge'
import { SITE_NAMES } from './sites'

const PAGE = 6
/** Medallas que se dibujan cuando hay varios logros el mismo día; el resto, «+n». */
const MAX_MEDALS = 3

const SITE_COLOR: Record<EloMark['site'], string> = { lichess: 'var(--color-calc)', chesscom: 'var(--color-ok)', jaque: 'var(--color-gold)' }

/** «hace 2 h · 23 dic»; de hace más de una semana, solo la fecha. */
function when(at: number): string {
  const ago = timeAgo(at)
  const date = new Date(at).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
  return Date.now() - at < 7 * 86_400_000 ? `${ago} · ${date}` : ago
}

/** Posición tras el brillante, vista por quien lo hizo, con la jugada marcada en sus casillas. */
export const BrilliantBoard = ({ item, size }: { item: BrilliantItem; size: number }) => (
  <MiniBoard fen={item.after} orientation={item.fen.split(' ')[1] === 'w' ? 'white' : 'black'} size={size} marks={[item.uci.slice(0, 2), item.uci.slice(2, 4)]} />
)

/** Dibujo de un logro suelto (tablón y aviso). */
export function FeatArt({ item, size }: { item: FeatItem; size: number }) {
  if (item.kind === 'achievement') return <Medal a={achievementOf(item.value)!} at={item.at} size={size} />
  if (item.kind === 'elo') {
    const { site } = eloOf(item.value)!
    return <RichIcon name={site === 'lichess' ? 'knight' : site === 'chesscom' ? 'pawn' : 'king'} color={SITE_COLOR[site]} size={size} />
  }
  const tier = tierOf(Number(item.value))
  return <LevelBadge level={Number(item.value)} glyph={tier.glyph} color={tier.color} size={size} />
}

/** Titular, lo importante en grande, detalle, dibujo y color de cada tarjeta. */
function look({ me, items }: FeedGroup): { title: string; big: ReactNode; sub?: string; art: ReactNode; color: string } {
  const [i] = items
  if (i.kind === 'brilliant')
    return {
      title: me ? t('Has hecho un brillante') : t('Ha hecho un brillante'),
      big: (
        <>
          <MoveBadge cls="brilliant" size={28} /> {localSan(i.san)}
        </>
      ),
      sub: i.rival && t('contra {name}', { name: i.rival }),
      art: <BrilliantBoard item={i} size={124} />,
      color: CLASS_INFO.brilliant.color,
    }
  if (i.kind === 'elo') {
    const { site, speed, elo } = eloOf(i.value)!
    const where = t('de Elo en {site}', { site: SITE_NAMES[site] })
    return { title: me ? t('Has llegado a') : t('Ha llegado a'), big: elo, sub: speed ? `${where} · ${speedName(speed)}` : where, art: <FeatArt item={i} size={84} />, color: SITE_COLOR[site] }
  }
  if (i.kind === 'level')
    return { title: me ? t('Has subido de nivel') : t('Ha subido de nivel'), big: t('Nivel {n}', { n: i.value }), art: <FeatArt item={i} size={84} />, color: tierOf(Number(i.value)).color }
  const n = items.length
  const feats = items as FeatItem[]
  if (n === 1) {
    const a = achievementOf(i.value)!
    return { title: me ? t('Has conseguido un logro') : t('Ha conseguido un logro'), big: a.name, sub: a.description, art: <FeatArt item={i} size={84} />, color: 'var(--color-gold)' }
  }
  const more = n - MAX_MEDALS
  return {
    title: me ? t('Has conseguido') : t('Ha conseguido'),
    big: t('{n} logros', { n }),
    sub: feats.map((f) => achievementOf(f.value)!.name).join(' · '),
    art: (
      <span className="flex items-center">
        {feats.slice(0, MAX_MEDALS).map((f, k) => (
          <span key={f.id} className={k ? '-ml-4' : ''}>
            <FeatArt item={f} size={52} />
          </span>
        ))}
        {more > 0 && <span className="figure ml-1 text-gray-300">+{more}</span>}
      </span>
    ),
    color: 'var(--color-gold)',
  }
}

/**
 * El tablón: una tarjeta por novedad. Arriba quién y cuándo (abre su perfil); debajo, una banda con el color de lo que ha
 * hecho, el titular en grande y su dibujo. La banda de un brillante abre la partida en esa jugada.
 */
export default function Feed({ items, cards, onFriend }: { items: FeedItem[]; cards: FriendCard[]; onFriend: (id: string, game?: string, ply?: number) => void }) {
  const [shown, setShown] = useState(PAGE)
  const groups = groupFeed(items)
  return (
    <div className="space-y-3" data-testid="friends-feed">
      {groups.slice(0, shown).map((g) => {
        const card = cards.find((c) => c.user_id === g.userId)
        const tier = tierOf(card?.level ?? 1)
        const { title, big, sub, art, color } = look(g)
        const [first] = g.items
        return (
          <article key={g.id} className="overflow-hidden rounded-[12px] bg-gray-900">
            <button className="flex w-full items-center gap-3 px-3 py-2 text-left" onClick={() => onFriend(g.userId)}>
              <LevelBadge level={card?.level ?? 1} glyph={tier.glyph} color={tier.color} frame={card?.frame} size={42} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-extrabold leading-tight">{g.me ? t('{name} (tú)', { name: g.name }) : g.name}</span>
                <span className="block text-xs font-semibold text-gray-400">{when(g.at)}</span>
              </span>
            </button>
            <button
              className="g-feed-band"
              style={{ ['--c' as string]: color }}
              onClick={() => (first.kind === 'brilliant' ? onFriend(first.userId, first.game, first.ply + 1) : onFriend(g.userId))}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-snug">{title}</span>
                <span className="figure my-0.5 flex items-center gap-2 text-2xl leading-tight [overflow-wrap:anywhere]">{big}</span>
                {sub && <span className="line-clamp-2 text-sm font-semibold leading-snug [overflow-wrap:anywhere]">{sub}</span>}
              </span>
              <span className="shrink-0">{art}</span>
            </button>
          </article>
        )
      })}
      {groups.length > shown && (
        <button className="btn w-full" onClick={() => setShown(shown + PAGE)}>
          {t('Ver más')}
        </button>
      )}
    </div>
  )
}
