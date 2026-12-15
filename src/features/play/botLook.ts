import type { IconName } from '../../ui/Icon'
import { t } from '../../i18n'

/** Aspecto de cada rival de «Jugar» (nombre, carácter, glifo y color del sistema «Nocturno»). */
export interface BotLook {
  name: string
  trait: string
  icon: IconName
  color: string
}

export const BOT_LOOK: Record<number, BotLook> = {
  1: { name: 'Pipo', trait: t('Aprende contigo'), icon: 'knight', color: 'var(--color-middlegame)' },
  2: { name: 'Bruna', trait: t('Ataca sin miedo'), icon: 'bolt', color: 'var(--color-endgames)' },
  3: { name: 'Nilo', trait: t('Busca la táctica'), icon: 'swords', color: 'var(--color-strategy)' },
  4: { name: 'Greta', trait: t('Sólida y paciente'), icon: 'rook', color: 'var(--color-calc)' },
  5: { name: 'Sombra', trait: t('No perdona nada'), icon: 'crown', color: 'var(--color-tactics)' },
}

export const botLook = (level: number): BotLook => BOT_LOOK[level] ?? BOT_LOOK[1]
