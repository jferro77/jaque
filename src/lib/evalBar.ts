import { decimal } from './format.ts'
import { winProb, type Score } from './review.ts'

/** Cifra de la barra: «+1,3», «M3», «0,0». Desde el bando que va mejor (sin signo negativo). */
export function evalText(score: Score | null): string {
  if (!score) return '…'
  if (score.mate !== undefined) return score.mate === 0 ? '#' : `M${Math.abs(score.mate)}`
  const v = Math.abs((score.cp ?? 0) / 100)
  return v < 0.05 ? decimal(0) : `+${decimal(v)}`
}

/** Fracción del tablero que es de las blancas (0–1), con la misma curva que el análisis de partidas. */
export function whiteShare(score: Score | null): number {
  if (!score) return 0.5
  if (score.mate === 0) return 0.5
  // Con mate no se llena del todo: se sigue viendo de quién es el otro lado.
  return Math.min(0.97, Math.max(0.03, winProb(score)))
}
