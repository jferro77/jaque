import type { PlayGoal } from '../../content/schema'
import type { PracticeReason } from '../../lib/practice'
import type { IconName } from '../../ui/Icon'
import { t } from '../../i18n'

/** Glifo de cada objetivo de práctica (NEW-002). */
export const GOAL_ICON: Record<PlayGoal, IconName> = { mate: 'crown', win: 'trophy', promote: 'star', draw: 'heart' }

/** Etiqueta corta del objetivo («Mate en 10 o menos»). */
export function goalLabel(goal: PlayGoal, maxMoves?: number): string {
  switch (goal) {
    case 'mate':
      return maxMoves ? t('Mate en {n} o menos', { n: maxMoves }) : t('Da mate')
    case 'win':
      return maxMoves ? t('Gana en {n} o menos', { n: maxMoves }) : t('Gana la partida')
    case 'promote':
      return maxMoves ? t('Corona en {n} o menos', { n: maxMoves }) : t('Corona un peón')
    case 'draw':
      return t('Aguanta {n} jugadas', { n: maxMoves ?? 0 })
  }
}

/** Título y explicación del entrenador al terminar. */
export function reasonText(r: PracticeReason, maxMoves?: number): { title: string; detail: string } {
  switch (r) {
    case 'mate':
      return { title: t('¡Jaque mate!'), detail: '' }
    case 'decisive':
      return { title: t('¡Ganado!'), detail: t('Su rey se ha quedado solo.') }
    case 'promoted':
      return { title: t('¡Has coronado!'), detail: '' }
    case 'held':
    case 'drawn':
      return { title: t('¡Tablas conseguidas!'), detail: '' }
    case 'stalemate':
      return { title: t('¡Ahogado!'), detail: t('El rey rival no tenía jugadas y no estaba en jaque: tablas.') }
    case 'threefold':
      return { title: t('Tablas por repetición'), detail: t('La misma posición se repitió tres veces.') }
    case 'fifty':
      return { title: t('Regla de las 50 jugadas'), detail: t('Demasiadas jugadas sin capturar ni mover peones.') }
    case 'insufficient':
      return { title: t('Sin material para dar mate'), detail: t('Lo que queda en el tablero no basta para ganar.') }
    case 'mated':
      return { title: t('Te han dado mate'), detail: '' }
    case 'moves':
      return { title: t('Se acabaron las jugadas'), detail: t('Tenías {n}. Busca el camino más directo.', { n: maxMoves ?? 0 }) }
    case 'lostWin':
      return { title: t('Se escapó la victoria'), detail: t('Con buen juego del rival, ya no se gana.') }
    case 'lost':
      return { title: t('Esta posición ya está perdida'), detail: t('El rival tiene ventaja ganadora.') }
    case 'promoHangs':
      return { title: t('La pieza nueva se pierde'), detail: t('El rival puede comérsela nada más coronar.') }
    case 'resign':
      return { title: t('Te has rendido'), detail: '' }
  }
}
