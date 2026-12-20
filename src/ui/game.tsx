import { useEffect, useRef, useState, type ReactNode } from 'react'
import RichIcon, { type RichIconName } from './RichIcon'
import { juice, prefersReducedMotion } from './juice'
import { t } from '../i18n'
import { tweenValue } from './tween'

/*
 * Kit de piezas de juego (Diversión, Fase 3). Cada pieza se pinta según el tema (Arcade / Cuaderno) con las clases
 * `.g-*` de `src/index.css`. Muestra interna: `?v=kit`. Reglas de uso en la skill `jaque-ui`.
 */

/** Botón grande de juego: la acción principal de una pantalla (una por pantalla). */
export function GameButton({
  children,
  icon,
  variant = 'primary',
  onClick,
  disabled,
  type = 'button',
  className = '',
}: {
  children: ReactNode
  icon?: RichIconName
  variant?: 'primary' | 'ghost'
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
  className?: string
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`g-btn ${variant === 'ghost' ? 'g-btn-ghost' : ''} ${className}`}
      onClick={(e) => {
        juice('tap', { el: e.currentTarget })
        onClick?.()
      }}
    >
      <span className="g-btn-face">
        {icon && (
          <span className="g-btn-chip" aria-hidden="true">
            <RichIcon name={icon} color="currentColor" size={18} />
          </span>
        )}
        <span>{children}</span>
      </span>
    </button>
  )
}

/** Barra de progreso con brillo: el relleno avanza con transición y una franja de luz lo recorre. */
export function GlowBar({ value, color = 'var(--color-brand)', label, className = '' }: { value: number; color?: string; label?: string; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100)
  return (
    <div className={`g-bar ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <i style={{ width: `${pct}%`, color, background: color }} />
    </div>
  )
}

/** Número que cuenta hasta su valor nuevo (XP, puntos). `target` lo marca como destino de `flyXp`. */
export function XpCounter({ value, target = false, suffix = 'XP', className = '' }: { value: number; target?: boolean; suffix?: string; className?: string }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = from.current
    from.current = value
    if (start === value) return
    const t0 = performance.now()
    // Con movimiento reducido salta al valor en el primer fotograma.
    const ms = prefersReducedMotion() ? 1 : Math.min(1200, 300 + Math.abs(value - start) * 8)
    let raf = 0
    const step = (now: number) => {
      const p = (now - t0) / ms
      setShown(tweenValue(start, value, p))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return (
    <span className={`g-xp figure ${className}`} data-xp-target={target || undefined} aria-label={`${value} ${suffix}`}>
      <RichIcon name="bolt" color="var(--color-gold)" size={20} />
      <span aria-hidden="true">
        {shown} <small>{suffix}</small>
      </span>
    </span>
  )
}

/** Insignia de 0–3 estrellas: la central más grande y alta; entran estampadas (C) o con destello (B). */
export function StarBadge({ stars, size = 44, animate = true }: { stars: number; size?: number; animate?: boolean }) {
  return (
    <div className={`g-stars ${animate ? 'is-anim' : ''}`} role="img" aria-label={t('{n} de 3 estrellas', { n: stars })}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`g-star ${i < stars ? 'is-on' : ''}`} style={{ '--i': i, '--r': `${[-12, 0, 12][i]}deg` } as React.CSSProperties}>
          <RichIcon name="star" color={i < stars ? 'var(--color-gold)' : 'var(--color-gray-600)'} size={i === 1 ? Math.round(size * 1.3) : size} />
        </span>
      ))}
    </div>
  )
}

/**
 * Cofre con contenido visible (nada de botín opaco): cerrado se balancea; al abrirlo salta, suena, cae confeti y el
 * contenido sube por encima.
 */
export function Chest({ open, contents, onOpen, size = 96 }: { open: boolean; contents: ReactNode; onOpen?: () => void; size?: number }) {
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={ref}
      type="button"
      className={`g-chest ${open ? 'is-open' : ''}`}
      aria-label={open ? t('Cofre abierto') : t('Abrir el cofre')}
      disabled={open}
      onClick={() => {
        juice('chest', { el: ref.current })
        onOpen?.()
      }}
    >
      <span className="g-chest-rays" aria-hidden="true" />
      <RichIcon name="chest" color="#b36a33" size={size} />
      <span className="g-chest-loot">{contents}</span>
    </button>
  )
}

/** Combo ×N (aciertos seguidos). Se muestra desde ×2; sube de color con la racha. Salta al cambiar. */
export function ComboBadge({ combo }: { combo: number }) {
  if (combo < 2) return null
  const tier = combo >= 6 ? 'hot' : combo >= 4 ? 'warm' : 'base'
  return (
    <span key={combo} className={`g-combo g-combo-${tier} figure`} role="status" aria-label={t('Combo ×{n}', { n: combo })}>
      {tier === 'hot' && <RichIcon name="flame" color="var(--color-flame)" size={18} />}×{combo}
    </span>
  )
}
