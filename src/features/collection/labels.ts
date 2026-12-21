import { t } from '../../i18n'
import type { Item, ItemKind, Need } from '../../lib/collection'

/** Diversión F7: cómo se nombra cada desbloqueable. */

export const KIND_LABEL: Record<ItemKind, string> = {
  board: 'Tableros',
  pieces: 'Piezas',
  coach: 'Atuendo del entrenador',
  frame: 'Marcos',
}
export const kindLabel = (k: ItemKind) => t(KIND_LABEL[k])

/** Lo que pide un desbloqueable, en una frase corta («Nivel 10», «Racha de 7 días»…). */
export function needLabel(n: Need): string {
  switch (n.stat) {
    case 'level':
      return t('Nivel {n}', { n: n.goal })
    case 'lessonsCompleted':
      return t('{n} lecciones', { n: n.goal })
    case 'longestStreak':
      return t('Racha de {n} días', { n: n.goal })
    case 'puzzlesSolved':
      return t('{n} puzzles', { n: n.goal })
    case 'goalDays':
      return t('Objetivo diario {n} días', { n: n.goal })
    case 'achievements':
      return t('{n} logros', { n: n.goal })
    case 'freezesUsed':
      return t('Salva la racha con un congelador')
    case 'openingLines':
      return t('{n} repasos de aperturas', { n: n.goal })
  }
}

/** Nombre con el tipo delante («Tablero Mármol»), para avisos fuera de la vitrina. */
export function itemTitle(i: Item): string {
  const kind = { board: t('Tablero'), pieces: t('Piezas'), coach: t('Atuendo'), frame: t('Marco') }[i.kind]
  return `${kind} · ${t(i.name)}`
}
