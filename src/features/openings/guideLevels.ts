import { t } from '../../i18n'
import type { Depth } from '../../lib/guideProgress'
import type { Risk } from '../../lib/guideFacts'
import type { RichIconName } from '../../ui/RichIcon'

/** Los tres niveles de una guía: cómo se llaman y cómo se ven. */
export const LEVELS: Record<Depth, { name: string; hint: string; icon: RichIconName; color: string }> = {
  1: { name: t('La idea'), hint: t('Lo justo para jugarla hoy'), icon: 'bulb', color: 'var(--color-openings)' },
  2: { name: t('Saber defenderme'), hint: t('Todo lo que te suelen jugar'), icon: 'castle', color: 'var(--color-strategy)' },
  3: { name: t('Dominarla'), hint: t('También las respuestas raras'), icon: 'crown', color: 'var(--color-gold)' },
}

/** El riesgo de una apertura (`riskOf`). */
export const RISK: Record<Risk, { word: string; color: string }> = {
  1: { word: t('Poco'), color: 'var(--color-ok)' },
  2: { word: t('Medio'), color: 'var(--color-gold)' },
  3: { word: t('Alto'), color: 'var(--color-coral)' },
}
