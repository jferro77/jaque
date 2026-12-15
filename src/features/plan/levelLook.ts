import { t } from '../../i18n'
import type { IconName } from '../../ui/Icon'

/** JQ-031: cada nivel, un glifo con color y una etiqueta corta (onboarding, resultado de la prueba). */
export const LEVEL_LOOK: Record<number, { icon: IconName; color: string; tag: string }> = {
  1: { icon: 'knight', color: 'var(--color-openings)', tag: t('Aprendes a mover') },
  2: { icon: 'swords', color: 'var(--color-tactics)', tag: t('Partidas completas') },
  3: { icon: 'rook', color: 'var(--color-strategy)', tag: t('Ganas en tu club') },
  4: { icon: 'trophy', color: 'var(--color-analysis)', tag: t('Torneos con rating') },
  5: { icon: 'crown', color: 'var(--color-calc)', tag: t('Juego fuerte') },
}
