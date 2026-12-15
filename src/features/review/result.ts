import type { outcomeOf } from '../../lib/highlights'
import { t } from '../../i18n'
import type { IconName } from '../../ui/Icon'

export type Outcome = ReturnType<typeof outcomeOf>

/** Aspecto de cada resultado: color de la franja, la ficha y el texto. */
export const RESULT: Record<Outcome, { label: string; mark: string; icon?: IconName; badge: string; text: string; stripe: string; tint: string }> = {
  win: { label: t('Victoria'), mark: '✓', icon: 'check', badge: 'bg-ok text-gray-900', text: 'text-ok', stripe: 'bg-ok', tint: 'bg-ok-soft/40' },
  loss: { label: t('Derrota'), mark: '✕', icon: 'close', badge: 'bg-coral text-gray-900', text: 'text-coral', stripe: 'bg-coral', tint: 'bg-coral-soft/40' },
  draw: { label: t('Tablas'), mark: '½', badge: 'bg-gray-500 text-white', text: 'text-gray-300', stripe: 'bg-gray-500', tint: '' },
  unknown: { label: t('Sin terminar'), mark: '·', badge: 'bg-gray-700 text-gray-300', text: 'text-gray-400', stripe: 'bg-gray-600', tint: '' },
}
