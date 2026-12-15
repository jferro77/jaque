import type { Achievement } from '../../lib/achievements'
import type { IconName } from '../../ui/Icon'

/** El congelador va con la racha: solo tendría una medalla suelta. */
export const familyOf = (a: Achievement) => (a.id.startsWith('freeze') ? 'streak' : a.id.replace(/-\d+$/, ''))
export const tierOf = (a: Achievement) => Number(a.id.match(/-(\d+)$/)?.[1] ?? 1) - 1

/** Glifo y color «Nocturno» de cada familia de logros (en vez del emoji de los datos). */
export const FAMILY_LOOK: Record<string, { icon: IconName; color: string }> = {
  streak: { icon: 'flame', color: 'var(--color-flame)' },
  xp: { icon: 'star', color: 'var(--color-brand)' },
  puzzles: { icon: 'puzzles', color: 'var(--color-tactics)' },
  lessons: { icon: 'lessons', color: 'var(--color-endgames)' },
  daily: { icon: 'calendar', color: 'var(--color-strategy)' },
  goal: { icon: 'target', color: 'var(--color-middlegame)' },
  openings: { icon: 'branches', color: 'var(--color-openings)' },
  mistakes: { icon: 'refresh', color: 'var(--color-calc)' },
  rush: { icon: 'clock', color: 'var(--color-tactics)' },
  survival: { icon: 'heart', color: 'var(--color-coral)' },
  nofail: { icon: 'check', color: 'var(--color-ok)' },
  rating: { icon: 'progress', color: 'var(--color-analysis)' },
  games: { icon: 'games', color: 'var(--color-analysis)' },
  accuracy: { icon: 'eye', color: 'var(--color-endgames)' },
  brilliant: { icon: 'diamond', color: 'var(--color-calc)' },
  upset: { icon: 'crown', color: 'var(--color-strategy)' },
}

export const medalIcon = (a: Achievement): IconName => (a.id.startsWith('freeze') ? 'snow' : (FAMILY_LOOK[familyOf(a)]?.icon ?? 'trophy'))
