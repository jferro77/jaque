import { t } from '../../i18n'
import { paceOf, specName, type GameSpec } from '../../lib/pace'
import { TRAINS, type Tournament, type Train } from '../../lib/tournament'
import type { RichIconName } from '../../ui/RichIcon'

const GOLD = 'var(--color-gold)'

export const specOfCup = (c: Tournament): GameSpec => ({ clock: c.clock, v960: c.variant === 'chess960' })

/** Título de una partida del plan: «Partida 960 · 5+3». */
export const gameTitle = (s?: GameSpec) => (s ? t('Partida {what}', { what: specName(s) }) : t('Partida seria'))

export interface Pillar {
  icon: RichIconName
  color: string
  label: string
  train: Train
}

/** Lo que más pesa en el plan de un torneo según su ritmo, su modalidad y lo que elegiste practicar. */
export function pillarsOf(cup: Tournament): Pillar[] {
  const v960 = cup.variant === 'chess960'
  const pace = cup.clock && paceOf(cup.clock)
  const tactics = 'var(--color-tactics)'
  const lead: Pillar[] =
    pace === 'blitz'
      ? [{ icon: 'bolt', color: tactics, label: t('Táctica corta'), train: 'weakness' }]
      : pace === 'long'
        ? [
            { icon: 'brain', color: 'var(--color-calc)', label: t('Cálculo'), train: 'weakness' },
            { icon: 'castle', color: 'var(--color-endgames)', label: t('Finales'), train: 'weakness' },
          ]
        : pace === 'rapid'
          ? [
              { icon: 'bolt', color: tactics, label: t('Táctica corta'), train: 'weakness' },
              { icon: 'castle', color: 'var(--color-endgames)', label: t('Finales básicos'), train: 'weakness' },
            ]
          : [{ icon: 'target', color: tactics, label: t('Puntos débiles'), train: 'weakness' }]
  const openings: Pillar = v960
    ? { icon: 'dice', color: 'var(--color-openings)', label: t('Salidas de 960'), train: 'openings' }
    : { icon: 'book', color: 'var(--color-openings)', label: pace === 'blitz' ? t('Aperturas de memoria') : t('Aperturas'), train: 'openings' }
  const all = [...lead, openings, { icon: 'knight', color: GOLD, label: gameTitle(cup.clock || v960 ? specOfCup(cup) : undefined), train: 'game' } satisfies Pillar]
  const chosen = cup.train?.length ? cup.train : TRAINS
  return all.filter((p) => chosen.includes(p.train))
}
