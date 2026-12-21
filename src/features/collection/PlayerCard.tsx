import { t } from '../../i18n'
import { almostThere, progress } from '../../lib/achievements'
import { itemProgress, nextItems } from '../../lib/collection'
import { GlowBar, LevelBadge } from '../../ui/game'
import { useEquipped } from '../../ui/cosmetics'
import Icon from '../../ui/Icon'
import { Medal } from '../gamification/medals'
import { useGami } from '../gamification/store'
import { freshCount } from './seen'
import { ItemArt } from './look'
import { itemTitle, needLabel } from './labels'

/**
 * Diversión F7: tarjeta de jugador (Inicio y Progreso). Emblema y barra del nivel, el próximo desbloqueable y
 * «¡Casi lo tienes!» con el logro más cerca. Cada fila abre su pantalla (vitrina o logros).
 */
export default function PlayerCard({ onCollection, onAchievements }: { onCollection: () => void; onAchievements: () => void }) {
  const g = useGami()
  const frame = useEquipped('frame')
  if (!g) return <section className="card h-[132px] animate-pulse" aria-busy="true" />
  const { level } = g
  const next = nextItems(g.collection, g.collect)[0]
  const almost = almostThere(g.stats, g.unlocked.keys())[0]
  const fresh = freshCount(g.collection.unlocked)
  return (
    <section className="card space-y-3" aria-label={t('Tu nivel')} data-testid="player-card">
      <button className="relative flex w-full items-center gap-4 text-left" onClick={onCollection} aria-label={t('Nivel {n}. Ver tu vitrina', { n: level.level })}>
        <LevelBadge level={level.level} glyph={level.tier.glyph} color={level.tier.color} frame={frame} size={68} />
        <span className="min-w-0 flex-1 space-y-1.5">
          <span className="flex items-baseline justify-between gap-2">
            <span className="figure text-2xl leading-none">{t('Nivel {n}', { n: level.level })}</span>
            <span className="text-sm font-bold text-gray-400">{t(level.tier.name)}</span>
          </span>
          <GlowBar value={level.progress} color={level.tier.color} label={t('Nivel {n}', { n: level.level })} />
          <span className="flex items-center justify-between gap-2 text-xs font-semibold text-gray-400 tabular-nums">
            {level.into}/{level.need} XP
            {fresh > 0 && (
              <span className="rounded-full bg-gold px-2 font-black text-[#2a1d05]" data-testid="collection-fresh">
                {t('{n} nuevos', { n: fresh })}
              </span>
            )}
          </span>
        </span>
      </button>
      {next?.need && (
        <button className="flex w-full items-center gap-3 rounded-[12px] bg-gray-900 p-2.5 text-left" onClick={onCollection}>
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden">
            <ItemArt item={next} size={42} level={level.level} />
          </span>
          <span className="min-w-0 flex-1 space-y-1">
            <span className="block text-xs font-bold uppercase tracking-wide text-gray-400">{t('Próximo premio')}</span>
            <span className="block truncate text-sm font-extrabold">{itemTitle(next)}</span>
            <GlowBar value={itemProgress(next, g.collect)} color="var(--color-gold)" label={needLabel(next.need)} />
          </span>
          <span className="shrink-0 text-xs font-bold text-gray-400">{needLabel(next.need)}</span>
        </button>
      )}
      {almost && (
        <button className="flex w-full items-center gap-3 rounded-[12px] bg-gray-900 p-2.5 text-left" onClick={onAchievements} data-testid="almost-there">
          <Medal a={almost} p={progress(almost, g.stats)} size={44} />
          <span className="min-w-0 flex-1 space-y-1">
            <span className="block text-xs font-bold uppercase tracking-wide text-brand">{t('¡Casi lo tienes!')}</span>
            <span className="block truncate text-sm font-extrabold">{almost.name}</span>
            <GlowBar value={progress(almost, g.stats)} color="var(--color-brand)" label={almost.description} />
          </span>
          <span className="shrink-0 text-xs font-bold text-gray-400 tabular-nums">
            {Math.min(g.stats[almost.stat], almost.goal)}/{almost.goal}
          </span>
        </button>
      )}
      <button className="flex w-full items-center justify-center gap-1.5 text-sm font-bold text-brand" onClick={onAchievements}>
        <Icon name="trophy" size={16} />
        {t('Todos tus logros')}
      </button>
    </section>
  )
}
