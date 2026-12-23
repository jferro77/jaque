import { useState } from 'react'
import { locale, t } from '../../i18n'
import { achievementOf, groupFeed, type BrilliantItem, type FeatItem, type FeedGroup, type FeedItem } from '../../lib/friendFeed'
import type { FriendCard } from '../../lib/friends'
import { localSan } from '../../lib/notation'
import { tierOf } from '../../lib/playerLevel'
import { dayKey } from '../../lib/xp'
import { LevelBadge } from '../../ui/game'
import MiniBoard from '../board/MiniBoard'
import { Medal } from '../gamification/medals'
import MoveBadge from '../review/MoveBadge'

const PAGE = 6
/** Tableros o medallas que se dibujan en una entrada; el resto, «+n». */
const MAX_ART = 3
/** Un color por amigo (franja de la entrada), para distinguirlos de un vistazo. El tuyo es el de la marca. */
const COLORS = ['var(--color-tactics)', 'var(--color-calc)', 'var(--color-endgames)', 'var(--color-openings)', 'var(--color-strategy)', 'var(--color-middlegame)']

const DAY = 86_400_000
function dayTitle(day: string): string {
  const now = Date.now()
  if (day === dayKey(new Date(now))) return t('Hoy')
  if (day === dayKey(new Date(now - DAY))) return t('Ayer')
  return new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })
}

function whatText({ me, kind, items }: FeedGroup): string {
  const n = items.length
  const value = kind === 'brilliant' ? '' : (items[0] as FeatItem).value
  if (kind === 'elo') return me ? t('Has llegado a {n} de Elo', { n: value }) : t('Ha llegado a {n} de Elo', { n: value })
  if (kind === 'level') return me ? t('Has subido al nivel {n}', { n: value }) : t('Ha subido al nivel {n}', { n: value })
  if (kind === 'achievement') {
    if (n === 1) return me ? t('Has conseguido un logro') : t('Ha conseguido un logro')
    return me ? t('Has conseguido {n} logros', { n }) : t('Ha conseguido {n} logros', { n })
  }
  if (n === 1) return me ? t('Has hecho un brillante') : t('Ha hecho un brillante')
  return me ? t('Has hecho {n} brillantes', { n }) : t('Ha hecho {n} brillantes', { n })
}

/** Posición tras el brillante, vista por quien lo hizo, con el «!!» en su casilla. */
export function BrilliantBoard({ item, size }: { item: BrilliantItem; size: number }) {
  const white = item.fen.split(' ')[1] === 'w'
  const file = item.uci.charCodeAt(2) - 97
  const rank = Number(item.uci[3]) - 1
  const sq = size / 8
  const badge = Math.round(size * 0.24)
  const x = ((white ? file : 7 - file) + 1) * sq - badge / 2
  const y = (white ? 7 - rank : rank) * sq - badge / 2
  const inside = (v: number) => Math.max(0, Math.min(size - badge, v))
  return (
    <span className="relative block shrink-0" style={{ width: size, height: size }}>
      <MiniBoard fen={item.after} orientation={white ? 'white' : 'black'} size={size} />
      <span className="absolute z-10" style={{ left: inside(x), top: inside(y) }}>
        <MoveBadge cls="brilliant" size={badge} />
      </span>
    </span>
  )
}

/** Dibujo de un logro suelto (tablón y aviso). */
export function FeatArt({ item, size }: { item: FeatItem; size: number }) {
  if (item.kind === 'achievement') return <Medal a={achievementOf(item.value)!} at={item.at} size={size} />
  if (item.kind === 'elo') return <span className="figure shrink-0 text-2xl tabular-nums text-brand">{item.value}</span>
  const tier = tierOf(Number(item.value))
  return <LevelBadge level={Number(item.value)} glyph={tier.glyph} color={tier.color} size={size} />
}

/**
 * El tablón, por días: arriba quién (su emblema, su nombre y su color) y debajo qué ha hecho. Lo del mismo tipo y día va
 * junto. El nombre abre su perfil y cada tablero, su partida.
 */
export default function Feed({ items, cards, onFriend }: { items: FeedItem[]; cards: FriendCard[]; onFriend: (id: string, game?: string, ply?: number) => void }) {
  const [shown, setShown] = useState(PAGE)
  const groups = groupFeed(items)
  const visible = groups.slice(0, shown)
  const friends = cards.filter((c) => !groups.some((g) => g.me && g.userId === c.user_id)).map((c) => c.user_id).sort()
  return (
    <div className="space-y-2" data-testid="friends-feed">
      {visible.map((g, i) => {
        const card = cards.find((c) => c.user_id === g.userId)
        const tier = tierOf(card?.level ?? 1)
        const more = g.items.length - MAX_ART
        return (
          <div key={g.id} className="space-y-2">
            {g.day !== visible[i - 1]?.day && <h4 className="pt-1 text-xs font-bold uppercase tracking-wide text-gray-400">{dayTitle(g.day)}</h4>}
            <article
              className={`space-y-2 rounded-[12px] border-l-4 p-3 ${g.me ? 'bg-brand-soft' : 'bg-gray-900'}`}
              style={{ borderLeftColor: g.me ? 'var(--color-brand)' : COLORS[friends.indexOf(g.userId) % COLORS.length] }}
            >
              <div className="flex items-center gap-3">
                <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => onFriend(g.userId)}>
                  <LevelBadge level={card?.level ?? 1} glyph={tier.glyph} color={tier.color} frame={card?.frame} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-extrabold leading-tight">{g.me ? t('Tú') : g.name}</span>
                    <span className="block text-sm font-semibold leading-snug text-gray-300">{whatText(g)}</span>
                  </span>
                </button>
                {(g.kind === 'elo' || g.kind === 'level') && <FeatArt item={g.items[0] as FeatItem} size={48} />}
              </div>
              {g.kind === 'brilliant' && (
                <div className="flex items-end gap-2">
                  {(g.items as BrilliantItem[]).slice(0, MAX_ART).map((b) => (
                    <button key={b.id} onClick={() => onFriend(b.userId, b.game, b.ply + 1)} aria-label={t('Ver la jugada {san}', { san: localSan(b.san) })}>
                      <BrilliantBoard item={b} size={80} />
                      <span className="figure mt-1 block text-center text-sm">{localSan(b.san)}</span>
                    </button>
                  ))}
                  {more > 0 && <span className="figure self-center text-lg text-gray-400">+{more}</span>}
                </div>
              )}
              {g.kind === 'achievement' && (
                <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {(g.items as FeatItem[]).slice(0, MAX_ART).map((f) => (
                    <li key={f.id} className="flex items-center gap-2 text-sm font-bold">
                      <FeatArt item={f} size={40} />
                      {achievementOf(f.value)!.name}
                    </li>
                  ))}
                  {more > 0 && <li className="figure text-lg text-gray-400">+{more}</li>}
                </ul>
              )}
            </article>
          </div>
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
