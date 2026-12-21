import { PERFECT_MIN_EXERCISES, type DailyMission, type DailyMissionKind } from '../../lib/missions'
import type { RichIconName } from '../../ui/RichIcon'
import { t } from '../../i18n'

/** Diversión F5: icono, color y frase de cada misión diaria. */
export const DAILY_LOOK: Record<DailyMissionKind, { icon: RichIconName; color: string }> = {
  puzzles: { icon: 'puzzle', color: 'var(--color-tactics)' },
  lesson: { icon: 'book', color: 'var(--color-brand)' },
  practice: { icon: 'knight', color: 'var(--color-middlegame)' },
  combo: { icon: 'bolt', color: 'var(--color-gold)' },
  stars: { icon: 'star', color: 'var(--color-gold)' },
  review: { icon: 'repeat', color: 'var(--color-calc)' },
  openings: { icon: 'book', color: 'var(--color-openings)' },
  goal: { icon: 'target', color: 'var(--color-flame)' },
}

export function dailyTitle(m: Pick<DailyMission, 'kind' | 'total'>): string {
  switch (m.kind) {
    case 'puzzles':
      return t('Resuelve {n} puzzles', { n: m.total })
    case 'lesson':
      return t('Termina una lección')
    case 'practice':
      return t('Supera una práctica jugable')
    case 'combo':
      return t('Consigue un combo ×{n}', { n: m.total })
    case 'stars':
      return t('3 estrellas en {n}+ ejercicios', { n: PERFECT_MIN_EXERCISES })
    case 'review':
      return t('Repasa {n} ejercicios', { n: m.total })
    case 'openings':
      return t('Repasa {n} jugadas de tu repertorio', { n: m.total })
    case 'goal':
      return t('Cumple tu objetivo diario')
  }
}

/** Etiqueta corta bajo el anillo. */
export const dailyShort = (m: DailyMission) => (m.total > 1 && m.kind !== 'combo' ? `${m.done}/${m.total}` : m.kind === 'combo' ? `×${m.total}` : m.complete ? '✓' : '0/1')
