import { useId, type CSSProperties } from 'react'
import { GAME_ICONS, type GameIconName } from './art/gameIcons'
import type { RichIconName } from './art/names'
import { useTheme, type ThemeId } from './theme'
import './art/art.css'

export type { RichIconName }

const isGame = (n: string): n is GameIconName => n in GAME_ICONS
const C_LINE = 'var(--c-line, #3b2a1f)'
const C_SHADE = 'var(--c-shade, #3b2a1f)'

/**
 * Icono rico de Jaque (rediseño dic. 2026, con sets de licencia libre; créditos en Ajustes › Acerca de):
 * - **Objetos** (estrella, llama, trofeo, cofre de regalo, corona…): Fluent Emoji de Microsoft (MIT), a color y con
 *   volumen, servidos como ficheros sueltos (`public/art/`, `scripts/build-art.ts`). `color` tiñe el halo de neón.
 * - **Piezas de ajedrez y cofres** (`pawn`…`king`, `chest`, `chestOpen`): siluetas de game-icons.net (CC BY 3.0)
 *   pintadas aquí con el `color` que les pasas, degradado de luz, sombra y brillo.
 * Acabado por tema: Arcade = halo de neón; Cuaderno = contorno de tinta y sombra desplazada (pegatina).
 * `muted` (o un color de la rampa de grises) lo apaga: bloqueado, por hacer, estrella sin ganar.
 */
export default function RichIcon({
  name,
  color = 'var(--color-brand)',
  size = 32,
  theme,
  label,
  muted,
  className = '',
}: {
  name: RichIconName
  /** Color de la pieza/cofre, y del halo en los objetos (p. ej. `var(--color-tactics)`). */
  color?: string
  size?: number
  /** Fuerza la variante de un tema (vista previa); por defecto, el actual. */
  theme?: ThemeId
  label?: string
  /** Apagado (gris): bloqueado o por hacer. Por defecto, si `color` es un gris de la rampa. */
  muted?: boolean
  className?: string
}) {
  const current = useTheme()
  const t = theme ?? current
  const off = muted ?? color.includes('--color-gray')
  const style = { '--ri-c': color.startsWith('currentColor') ? 'var(--color-brand)' : color, '--ri-s': `${size}px` } as CSSProperties
  const cls = `rich-icon is-${t} ${off ? 'is-muted' : ''} ${className}`
  const a11y = { role: label ? 'img' : undefined, 'aria-label': label, 'aria-hidden': label ? undefined : true }
  if (!isGame(name))
    return (
      <img
        src={`${import.meta.env.BASE_URL}art/${name}.svg`}
        width={size}
        height={size}
        alt={label ?? ''}
        draggable={false}
        decoding="async"
        className={`shrink-0 ${cls}`}
        style={style}
        data-icon={name}
        {...(label ? {} : { 'aria-hidden': true })}
      />
    )
  return <GamePiece name={name} color={color} size={size} neon={t === 'arcade'} cls={cls} style={style} a11y={a11y} />
}

function GamePiece({
  name,
  color,
  size,
  neon,
  cls,
  style,
  a11y,
}: {
  name: GameIconName
  color: string
  size: number
  neon: boolean
  cls: string
  style: CSSProperties
  a11y: Record<string, unknown>
}) {
  const uid = useId().replace(/:/g, '')
  const d = GAME_ICONS[name]
  const c = color === '#fff' || color === 'white' ? '#f6f3ff' : color
  const mix = (p: number, w: string) => `color-mix(in oklab, ${c} ${p}%, ${w})`
  // Contorno en px de pantalla pasado a la rejilla de 512.
  const u = 512 / size
  const ow = (neon ? Math.min(1.4, Math.max(0.6, size * 0.025)) : Math.min(3, Math.max(1.1, size * 0.045))) * u
  return (
    <svg viewBox="-36 -36 584 584" width={size} height={size} className={`shrink-0 overflow-visible ${cls}`} style={style} data-icon={name} {...a11y}>
      <defs>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" style={{ stopColor: mix(55, '#fff') }} />
          <stop offset="0.5" style={{ stopColor: c }} />
          <stop offset="1" style={{ stopColor: mix(62, '#000') }} />
        </linearGradient>
        <clipPath id={`${uid}c`}>
          <path d={d} />
        </clipPath>
      </defs>
      {!neon && <path d={d} style={{ fill: C_SHADE }} transform={`translate(${1.4 * u} ${1.8 * u})`} />}
      <path d={d} fill={`url(#${uid}g)`} />
      <g clipPath={`url(#${uid}c)`}>
        {/* Volumen de pieza torneada: sombra a la derecha, brillo vertical a la izquierda. */}
        <rect x="300" y="0" width="300" height="512" style={{ fill: mix(45, '#000') }} opacity="0.35" />
        <rect x="170" y="0" width="34" height="512" fill="#fff" opacity="0.28" />
        <ellipse cx="190" cy="120" rx="120" ry="70" transform="rotate(-30 190 120)" fill="#fff" opacity="0.16" />
      </g>
      <path d={d} fill="none" style={{ stroke: neon ? mix(35, '#fff') : C_LINE }} strokeWidth={ow} strokeLinejoin="round" />
    </svg>
  )
}
