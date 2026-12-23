import { useRef, type CSSProperties, type ReactNode } from 'react'
import SpeakButton from './SpeakButton'
import Icon, { type IconName } from './Icon'
import RichIcon from './RichIcon'
import { richFor } from './art/iconMap'
import Coach from './Coach'
import type { CoachMood } from './coachPrefs'
import { heroGlow, pillarSoft as soft } from '../features/lessons/look'


export interface TabItem<T extends string> {
  id: T
  label: string
  icon: IconName
  /** Contador opcional (p. ej. repasos pendientes). */
  badge?: number
}

/**
 * Pestañas grandes con glifo («Nocturno»): la activa se rellena con el color del pilar de la pantalla.
 * Si no caben, pasan a otra fila.
 */
export function IconTabs<T extends string>({
  items,
  active,
  onPick,
  color,
  label,
}: {
  items: TabItem<T>[]
  active: T
  onPick: (id: T) => void
  color: string
  label: string
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {items.map((it) => {
        const on = it.id === active
        return (
          <button
            key={it.id}
            role="tab"
            data-tour={`tab-${it.id}`}
            aria-selected={on}
            className={`g-tab ${on ? 'is-on' : ''} flex min-h-11 shrink-0 items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-3.5 text-[14px] font-extrabold sm:gap-2 sm:pl-2 sm:pr-4 sm:text-[15px] transition-[background-color,transform] active:scale-[0.97] ${on ? 'text-gray-900' : 'text-gray-200 hover:brightness-110'}`}
            style={on ? ({ '--c': color, background: 'var(--g-tab-on)', boxShadow: `0 3px 0 ${soft(color, 55)}` } as CSSProperties) : { background: soft(color, 10), boxShadow: `inset 0 0 0 1.5px ${soft(color, 28)}` }}
            onClick={() => onPick(it.id)}
          >
            <span
              className="grid h-7 w-7 place-items-center rounded-full sm:h-8 sm:w-8"
              style={on ? { background: 'rgb(255 255 255 / 0.28)' } : { background: soft(color, 20), color }}
              aria-hidden="true"
            >
              <Icon name={it.icon} size={17} />
            </span>
            {it.label}
            {!!it.badge && (
              <span className={`min-w-6 rounded-full px-1.5 text-center text-xs tabular-nums ${on ? 'bg-gray-900/25' : 'text-gray-900'}`} style={on ? undefined : { background: color }}>
                {it.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** El entrenador comenta: retrato con gesto según la situación y bocadillo con el texto. */
export function CoachSays({
  mood,
  title,
  tone,
  children,
  size = 52,
}: {
  mood: CoachMood
  title?: ReactNode
  /** Color del borde del bocadillo (acierto, error…); por defecto, neutro. */
  tone?: 'ok' | 'bad' | 'brand'
  children?: ReactNode
  size?: number
}) {
  const bubble = useRef<HTMLDivElement>(null)
  const ring = tone === 'ok' ? 'border-ok bg-ok-soft' : tone === 'bad' ? 'border-coral bg-coral-soft' : tone === 'brand' ? 'border-brand bg-brand-soft' : 'border-gray-700 bg-gray-800'
  return (
    <div className="flex items-start gap-3" role="status">
      <div className="flex shrink-0 flex-col items-center gap-2">
        <Coach mood={mood} size={size} key={mood} className="animate-pop" />
        {/* NEW-012: el entrenador lee el bocadillo (se oculta si no hay voz del idioma). */}
        <SpeakButton text={() => bubble.current?.innerText ?? ''} size={32} />
      </div>
      <div ref={bubble} className={`min-w-0 flex-1 animate-rise rounded-[18px] rounded-tl-[6px] border-2 px-4 py-3 shadow-[var(--shadow-card)] ${ring}`}>
        {title && <p className="font-display text-lg font-bold leading-snug text-gray-50">{title}</p>}
        {children && <div className={`${title ? 'mt-1 ' : ''}space-y-2 text-[15px] text-gray-200`}>{children}</div>}
      </div>
    </div>
  )
}

/**
 * Tarjeta héroe «Nocturno»: noche índigo con el brillo y el glifo del pilar. Las cifras van en lima fija
 * (el campo es oscuro en ambos modos).
 */
export function HeroCard({ color, icon, children, className = '' }: { color: string; icon: IconName; children: ReactNode; className?: string }) {
  return (
    <div
      className={`g-herocard relative overflow-hidden rounded-[var(--radius-lg)] bg-brand-field p-5 text-white shadow-[var(--shadow-card)] ${className}`}
      style={{ backgroundImage: heroGlow(color), ['--c' as string]: color }}
    >
      <span className="pointer-events-none absolute -bottom-6 -right-4 opacity-25" style={{ color }} aria-hidden="true">
        <Icon name={icon} size={130} />
      </span>
      <div className="relative">{children}</div>
    </div>
  )
}

/** Losa de glifo con el color del pilar (como `PillarTile`, pero con cualquier icono). */
export function GlyphTile({ icon, color, size = 44 }: { icon: IconName; color: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[30%]"
      style={{ width: size, height: size, color, background: soft(color), boxShadow: `inset 0 0 0 1.5px ${soft(color, 40)}` }}
      aria-hidden="true"
    >
      <TileGlyph icon={icon} color={color} size={size} />
    </span>
  )
}

/** Glifo de una losa: el icono rico equivalente si lo hay (rediseño dic. 2026), si no el de trazo. */
export function TileGlyph({ icon, color, size }: { icon: IconName; color: string; size: number }) {
  const rich = richFor(icon)
  return rich ? <RichIcon name={rich} color={color} size={Math.round(size * 0.66)} /> : <Icon name={icon} size={Math.round(size * 0.56)} />
}

/** Título de sección con su glifo (Ajustes, Progreso…). */
export function SectionHead({ icon, color, children }: { icon: IconName; color: string; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-lg">
      <GlyphTile icon={icon} color={color} size={34} />
      <span className="min-w-0">{children}</span>
    </h2>
  )
}
