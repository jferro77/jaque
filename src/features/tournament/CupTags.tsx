import { t } from '../../i18n'
import { clockName } from '../../lib/pace'
import type { Tournament } from '../../lib/tournament'
import RichIcon, { type RichIconName } from '../../ui/RichIcon'

/** Ritmo y modalidad de un torneo, de un vistazo. Uno que no los dice no enseña nada. */
export default function CupTags({ cup, size = 20, className = '' }: { cup: Tournament; size?: number; className?: string }) {
  if (!cup.clock && !cup.variant && (cup.days ?? 1) < 2) return null
  return (
    <span className={`flex flex-wrap gap-1.5 ${className}`} data-testid="cup-tags">
      {cup.clock && <Tag icon="clock" size={size}>{clockName(cup.clock)}</Tag>}
      {(cup.variant || cup.clock) && <Tag icon={cup.variant ? 'dice' : 'king'} size={size}>{cup.variant ? '960' : t('Normal')}</Tag>}
      {(cup.days ?? 1) > 1 && <Tag icon="calendar" size={size}>{t('{n} días', { n: cup.days! })}</Tag>}
    </span>
  )
}

function Tag({ icon, size, children }: { icon: RichIconName; size: number; children: string }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-current/25 px-2.5 py-0.5 text-sm font-bold">
      <RichIcon name={icon} color="var(--color-gold)" size={size} />
      {children}
    </span>
  )
}
