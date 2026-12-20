import type { CoachMood } from '../../ui/coachPrefs'
import type { MoveClass } from '../../lib/review'
import { t } from '../../i18n'

/** Cara del entrenador según la clase de la jugada (tuya o del rival). */
export function coachMood(cls: MoveClass, mine: boolean): CoachMood {
  if (!mine) return cls === 'blunder' || cls === 'miss' || cls === 'mistake' ? 'pista' : 'explica'
  if (cls === 'brilliant' || cls === 'great') return 'celebra'
  if (cls === 'best' || cls === 'excellent') return 'acierto'
  if (cls === 'tricky') return 'pista'
  if (cls === 'inaccuracy' || cls === 'mistake') return 'corrige'
  if (cls === 'miss' || cls === 'blunder') return 'anima'
  return 'explica'
}

/** Frase corta del entrenador, en tono amable (la explicación detallada va debajo). */
export function coachShout(cls: MoveClass, mine: boolean): string {
  if (!mine) {
    if (cls === 'brilliant' || cls === 'great') return t('¡Buena del rival!')
    if (cls === 'tricky') return t('¡Ojo, trampa del rival!')
    if (cls === 'mistake' || cls === 'blunder' || cls === 'miss') return t('¡El rival falla!')
    return t('Juega el rival.')
  }
  const s: Record<MoveClass, string> = {
    brilliant: t('¡Brillante! Qué sacrificio.'),
    great: t('¡Gran jugada! La única buena.'),
    best: t('¡La mejor!'),
    excellent: t('¡Muy bien!'),
    good: t('Bien.'),
    book: t('De libro.'),
    tricky: t('¡Le pones una trampa!'),
    forced: t('No había otra.'),
    inaccuracy: t('Casi… había algo mejor.'),
    mistake: t('Ups, un error.'),
    miss: t('¡Se te escapó una ocasión!'),
    blunder: t('Error grave. ¡A todos nos pasa!'),
  }
  return s[cls]
}
