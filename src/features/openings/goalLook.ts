import { t } from '../../i18n'
import type { Goal } from '../../lib/openingPick'
import type { RichIconName } from '../../ui/RichIcon'

/** Lo que se quiere hacer con una apertura: cómo se llama y cómo se ve. */
export const GOAL_LOOK: Record<Goal, { name: string; icon: RichIconName; color: string }> = {
  trampas: { name: t('Poner trampas'), icon: 'bolt', color: 'var(--color-tactics)' },
  ataque: { name: t('Atacar al rey'), icon: 'swords', color: 'var(--color-coral)' },
  tranquilo: { name: t('Jugar tranquilo'), icon: 'castle', color: 'var(--color-strategy)' },
  poco: { name: t('Estudiar poco'), icon: 'clock', color: 'var(--color-gold)' },
}
