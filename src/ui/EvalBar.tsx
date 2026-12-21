import { useState } from 'react'
import type { Score } from '../lib/review'
import { evalText, whiteShare } from '../lib/evalBar'
import { t } from '../i18n'

/**
 * Barra de ventaja junto al tablero, como en Chess.com: la parte blanca crece con la ventaja de las blancas.
 * `score` va desde las blancas (null = calculando). Con `orientation` negra, las blancas quedan arriba.
 * Se estira a la altura del tablero (colócala en un `flex` junto a él). Estilo por tema en `.g-evalbar`.
 */
export default function EvalBar({ score: now, orientation = 'white', className = '' }: { score: Score | null; orientation?: 'white' | 'black'; className?: string }) {
  // Mientras se calcula la posición nueva, la barra se queda donde estaba (atenuada) en vez de saltar al centro.
  const [held, setHeld] = useState(now)
  if (now && now !== held) setHeld(now)
  const score = now ?? held
  const waiting = !now
  const white = whiteShare(score)
  const whiteAhead = white >= 0.5
  const text = evalText(score)
  const flip = orientation === 'black'
  // La cifra va en el extremo del bando que va mejor.
  const atBottom = whiteAhead !== flip
  return (
    <div
      className={`g-evalbar ${flip ? 'is-flip' : ''} ${waiting ? 'is-wait' : ''} ${className}`}
      role="img"
      aria-label={
        !score
          ? t('Sin evaluación')
          : Math.abs(white - 0.5) < 0.01
            ? t('Posición igualada')
            : whiteAhead
              ? t('Ventaja de las blancas: {score}', { score: text })
              : t('Ventaja de las negras: {score}', { score: text })
      }
    >
      <div className="g-evalbar-white" style={{ height: `${white * 100}%` }} />
      <span className="g-evalbar-mid" aria-hidden="true" />
      <span className={`g-evalbar-num ${atBottom ? 'is-bottom' : 'is-top'} ${whiteAhead ? 'on-white' : 'on-black'}`} aria-hidden="true">
        {text}
      </span>
    </div>
  )
}
