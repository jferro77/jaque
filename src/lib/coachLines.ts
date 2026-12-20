import { t } from '../i18n'

/**
 * MEJ-011: el entrenador no repite siempre la misma frase. Varias variantes por situación, elegidas al azar sin
 * repetir la anterior de esa situación.
 */
export type CoachSituation = 'correct' | 'wrong' | 'goOn' | 'streak'

const LINES: Record<CoachSituation, () => string[]> = {
  correct: () => [t('¡Correcto!'), t('¡Eso es!'), t('¡Muy bien visto!'), t('¡Exacto!'), t('¡Clavado!'), t('¡Perfecto!')],
  wrong: () => [
    t('No es la jugada. Inténtalo otra vez.'),
    t('Esa no. Mira otra vez el tablero.'),
    t('Casi… prueba otra idea.'),
    t('No funciona. ¿Qué amenaza el rival?'),
    t('Esa no es. Busca jaques, capturas y amenazas.'),
  ],
  goOn: () => [t('¡Bien! Sigue…'), t('¡Buena! ¿Y ahora?'), t('¡Eso es! Continúa.'), t('Vas bien, sigue.')],
  streak: () => [t('¡{n} seguidos!'), t('¡Racha de {n}!'), t('¡{n} de {n}, imparable!'), t('¡{n} sin fallar!')],
}

const last: Partial<Record<CoachSituation, number>> = {}

/** Índice al azar entre `n` que no repite `prev` (si hay más de una opción). */
export function pickIndex(n: number, prev: number | undefined, rnd: () => number = Math.random): number {
  if (n <= 1) return 0
  const i = Math.floor(rnd() * (n - (prev === undefined ? 0 : 1)))
  return prev !== undefined && i >= prev ? i + 1 : i
}

/** Frase del entrenador para la situación, distinta de la última que dijo en esa misma situación. */
export function coachLine(s: CoachSituation, vars?: Record<string, string | number>): string {
  const lines = LINES[s]()
  const i = pickIndex(lines.length, last[s])
  last[s] = i
  return vars ? Object.entries(vars).reduce((txt, [k, v]) => txt.replaceAll(`{${k}}`, String(v)), lines[i]) : lines[i]
}
