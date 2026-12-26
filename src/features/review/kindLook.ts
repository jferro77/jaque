import type { GameKind } from '../../lib/gameKind'
import { t } from '../../i18n'
import type { RichIconName } from '../../ui/RichIcon'

export const KIND_LOOK: Record<GameKind, { icon: RichIconName; label: string }> = {
  normal: { icon: 'friends', label: t('Normales') },
  bot: { icon: 'robot', label: t('Contra bot') },
  chess960: { icon: 'dice', label: '960' },
  odds: { icon: 'scales', label: t('Con ventaja') },
  position: { icon: 'puzzle', label: t('Otra posición') },
}
