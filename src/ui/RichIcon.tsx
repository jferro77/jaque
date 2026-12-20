import { useId } from 'react'
import { RICH_DETAILS, RICH_PATHS, type RichIconName } from './richIconPaths'
import { useTheme, type ThemeId } from './theme'

export type { RichIconName }

/**
 * Icono detallado del kit de juego: silueta rellena + sombra interna + brillo + detalles propios (gemas en la corona,
 * herrajes en el cofre, núcleo en la llama…). Variante por tema:
 * - **Arcade**: degradado de luz a sombra, filo claro y halo de neón.
 * - **Cuaderno**: contorno de tinta y sombra desplazada (pegatina).
 * Para glifos pequeños de interfaz (≤ 20 px) sigue valiendo `Icon` (trazo); este es para protagonistas.
 */
export default function RichIcon({
  name,
  color,
  size = 32,
  theme,
  label,
  className = '',
}: {
  name: RichIconName
  /** Color de la silueta (p. ej. `var(--color-tactics)` o un hex). */
  color: string
  size?: number
  /** Fuerza la variante de un tema (vista previa); por defecto, el actual. */
  theme?: ThemeId
  label?: string
  className?: string
}) {
  const current = useTheme()
  const t = theme ?? current
  const neon = t === 'arcade'
  const uid = useId().replace(/:/g, '')
  const base = RICH_PATHS[name]
  const ink = '#3b2a1f'
  const fill = name === 'chest' ? (neon ? '#8a4b22' : '#b36a33') : color
  const tok: Record<string, string> = {
    gem: neon ? '#22e0ff' : '#e5643a',
    gem2: neon ? '#ff3d9a' : '#4f9fc2',
    gold: neon ? '#ffd23f' : '#f7c948',
  }
  return (
    <svg
      viewBox="-1.5 -1.5 27 27"
      width={size}
      height={size}
      className={`shrink-0 overflow-visible ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <clipPath id={`${uid}c`}>
          <path d={base} />
        </clipPath>
        {neon && (
          <>
            <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.6" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.4" />
            </linearGradient>
            <filter id={`${uid}f`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="1.1" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </>
        )}
      </defs>
      {!neon && <path d={base} fill={ink} transform="translate(1.1 1.4)" />}
      <g filter={neon ? `url(#${uid}f)` : undefined}>
        <path d={base} fill={fill} />
      </g>
      <g clipPath={`url(#${uid}c)`}>
        {neon && <rect x="-2" y="-2" width="28" height="28" fill={`url(#${uid}g)`} />}
        <path d="M27 5L27 27L3 27Z" fill="#000" opacity={neon ? 0.24 : 0.2} />
        <ellipse cx="7.5" cy="6" rx="7.5" ry="4.2" transform="rotate(-28 7.5 6)" fill="#fff" opacity={neon ? 0.35 : 0.45} />
      </g>
      {RICH_DETAILS[name].map(([d, f, o, s, so], i) =>
        f === 'none' ? (
          <path key={i} d={d} fill="none" stroke={tok[s ?? ''] ?? s} strokeOpacity={so ?? o} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path key={i} d={d} fill={tok[f] ?? f} opacity={o} />
        ),
      )}
      {neon ? (
        <path d={base} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="0.6" strokeLinejoin="round" />
      ) : (
        <path d={base} fill="none" stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
      )}
    </svg>
  )
}
