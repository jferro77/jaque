import { t } from '../../i18n'
import type { Depth } from '../../lib/guideProgress'
import type { Risk } from '../../lib/guideFacts'
import type { Mastery } from '../../lib/openingBook'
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

/** Cómo llevas una respuesta (`lineMastery`). `one`: de una sola; `many`: junto a una cifra. */
export const MASTERY: Record<Mastery, { one: string; many: string; icon: RichIconName; color: string }> = {
  solid: { one: t('Dominada'), many: t('Dominadas'), icon: 'crown', color: 'var(--color-gold)' },
  weak: { one: t('Floja'), many: t('Flojas'), icon: 'crack', color: 'var(--color-coral)' },
  new: { one: t('Sin ver'), many: t('Sin ver'), icon: 'eye', color: 'var(--color-gray-500)' },
}
