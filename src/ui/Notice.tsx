import type { ReactNode } from 'react'
import Icon, { type IconName } from './Icon'

export interface NoticeAction {
  label: string
  onClick: () => void
  primary?: boolean
}

/**
 * Aviso en lugar del contenido de una pantalla: algo no existe o no se pudo cargar.
 * Siempre con una salida (Reintentar, Volver…), nunca un «Cargando…» eterno.
 */
export default function Notice({
  title,
  children,
  actions = [],
  icon = 'close',
  compact,
}: {
  title: string
  children?: ReactNode
  actions?: NoticeAction[]
  icon?: IconName
  /** Sin tarjeta ni icono (dentro de otra tarjeta o del hueco del tablero). */
  compact?: boolean
}) {
  return (
    <div role="alert" className={compact ? 'space-y-2 p-4 text-center' : 'card mx-auto max-w-lg space-y-3 text-center'}>
      {!compact && (
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-700 text-coral">
          <Icon name={icon} size={24} />
        </span>
      )}
      <p className={compact ? 'font-semibold text-gray-200' : 'text-xl font-bold'}>{title}</p>
      {children && <p className="text-sm text-gray-300">{children}</p>}
      {actions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {actions.map((a) => (
            <button key={a.label} className={`btn ${a.primary ? 'btn-primary' : ''}`} onClick={a.onClick}>
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

