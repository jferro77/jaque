import { useEffect, type ReactNode } from 'react'
import Coach from '../../ui/Coach'
import type { CoachMood } from '../../ui/coachPrefs'
import type { MoveClass } from '../../lib/review'
import { buzz } from '../../lib/haptics'
import MoveBadge from './MoveBadge'

/** Entrenador con bocadillo: frase corta en el color de la clase y una línea de explicación. */
export function CoachBubble({ mood, shout, color, children }: { mood: CoachMood; shout: string; color?: string; children?: ReactNode }) {
  return (
    // En una columna estrecha el entrenador se oculta y el bocadillo ocupa todo el ancho.
    <div className="@container">
      <div className="flex items-start gap-2.5">
        <Coach mood={mood} size={52} className="hidden shrink-0 @[17rem]:block" />
        <div className="relative min-w-0 flex-1 rounded-[14px] bg-gray-900 px-3 py-2 before:absolute before:-left-1.5 before:hidden @[17rem]:before:block before:top-4 before:h-3 before:w-3 before:rotate-45 before:bg-gray-900">
          <p className="relative text-[17px] font-extrabold leading-tight" style={color ? { color } : undefined}>
            {shout}
          </p>
          {children && <div className="relative mt-1 text-sm leading-snug text-gray-200">{children}</div>}
        </div>
      </div>
    </div>
  )
}

const SPARKS = Array.from({ length: 14 }, (_, i) => ({
  a: (i * 360) / 14 + (i % 2) * 9,
  d: 70 + (i % 3) * 30,
  c: ['#22c3c9', '#ffd25c', '#ffffff', '#5be39a'][i % 4],
}))

/** Celebración sobre el tablero: insignia grande que salta y chispas (Brillante) o anillo (acierto al reintentar). */
export function BoardCelebration({ cls }: { cls: MoveClass }) {
  useEffect(() => {
    buzz('success')
  }, [])
  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center overflow-hidden" aria-hidden="true">
      {cls === 'brilliant' &&
        SPARKS.map((s, i) => (
          <span
            key={i}
            className="review-spark"
            style={
              {
                '--a': `${s.a}deg`,
                '--d': `${s.d}px`,
                background: s.c,
              } as React.CSSProperties
            }
          />
        ))}
      <span className="review-cheer">
        <MoveBadge cls={cls} size={96} />
      </span>
    </div>
  )
}
