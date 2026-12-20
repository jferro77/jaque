import { useEffect, useRef, useState, type ReactNode } from 'react'
import RichIcon, { type RichIconName } from './RichIcon'
import { juice, prefersReducedMotion } from './juice'
import { t } from '../i18n'
import { tweenValue } from './tween'
import { healthPct, healthTone, type HealthTone } from '../lib/memory'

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

// ── Diversión F6 · Salud de lo aprendido ───────────────────────────────────────────────────────────────────────

const TONE_COLOR: Record<HealthTone, string> = { fresh: 'var(--color-ok)', fading: 'var(--color-gold)', cracked: 'var(--color-flame)' }

/**
 * Medidor de memoria: anillo con el % de lo que recuerdas. Al bajar pierde color (dorado) y se agrieta (llama).
 * `value` 0–1 o `null` (sin nada que recordar aún).
 */
export function MemoryMeter({ value, size = 112, label = t('Memoria') }: { value: number | null; size?: number; label?: string }) {
  const h = value ?? 1
  const tone = healthTone(h)
  const pct = healthPct(h)
  const r = 40
  const c = 2 * Math.PI * r
  return (
    <div
      className={`g-memory is-${tone}`}
      style={{ width: size, height: size, ['--sat' as string]: String(0.3 + 0.7 * h) }}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === null ? undefined : pct}
      aria-label={label}
      data-testid="memory-meter"
      data-tone={tone}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="g-memory-track" fill="none" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={TONE_COLOR[tone]}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - h)}
          className="g-memory-arc"
        />
      </svg>
      <span className="relative grid place-items-center leading-none">
        <RichIcon name={tone === 'cracked' ? 'crack' : 'bulb'} color={TONE_COLOR[tone]} size={Math.round(size * 0.24)} />
        <span className="figure mt-0.5" style={{ fontSize: Math.round(size * 0.22) }}>
          {value === null ? '—' : `${pct}%`}
        </span>
      </span>
    </div>
  )
}

/**
 * Salud de un área (lecciones, aperturas, errores): icono y barra que pierden color al olvidar; por debajo del 60 %
 * el icono se agrieta. `due` = pendientes (insignia).
 */
export function HealthBar({ value, color, icon, label, due = 0, onClick }: { value: number; color: string; icon: RichIconName; label: string; due?: number; onClick?: () => void }) {
  const tone = healthTone(value)
  const body = (
    <>
      <span className="g-health-icon relative">
        <RichIcon name={icon} color={color} size={30} />
        {due > 0 && <span className="g-health-due figure">{due}</span>}
      </span>
      <span className="min-w-0 flex-1 space-y-1 text-left">
        <span className="flex items-center justify-between gap-2 text-sm font-bold">
          <span className="truncate">{label}</span>
          <span className="figure tabular-nums text-gray-300">{healthPct(value)}%</span>
        </span>
        <GlowBar value={value} color={color} label={label} />
      </span>
    </>
  )
  const cls = `g-health is-${tone}`
  const style = { ['--sat' as string]: String(0.25 + 0.75 * value) }
  return onClick ? (
    <button className={`${cls} w-full transition-transform active:scale-[0.98]`} style={style} onClick={onClick} data-tone={tone}>
      {body}
    </button>
  ) : (
    <div className={cls} style={style} data-tone={tone}>
      {body}
    </div>
  )
}

/** Etiqueta «¡Rescate!» de un ejercicio a punto de olvidarse (vale más XP si sale a la primera). */
export function RescueTag() {
  return (
    <span className="g-rescue-tag" data-testid="rescue-tag">
      <RichIcon name="buoy" color="var(--color-ok)" size={18} />
      {t('¡Rescate!')}
    </span>
  )
}
