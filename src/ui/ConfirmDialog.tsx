import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Icon, { type IconName } from './Icon'

interface Props {
  open: boolean
  title: string
  children?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  icon?: IconName
  destructive?: boolean
  typeToConfirm?: string
  /** Contenido extra bajo el texto (p. ej. un botón para exportar antes de borrar). */
  extra?: ReactNode
  onConfirm: () => void | Promise<void>
  onClose: () => void
}

/**
 * Diálogo de confirmación propio (sustituye a `confirm()`): modal accesible, foco inicial en Cancelar, Escape o
 * tocar fuera cierran y el foco vuelve al botón que lo abrió. Con `destructive` el botón de confirmar es coral;
 * con `typeToConfirm` hay que escribir esa palabra para poder confirmar.
 */
export default function ConfirmDialog({ open, ...props }: Props) {
  // Se monta al abrir (el texto escrito y el estado empiezan de cero cada vez) y va a <body>: dentro de una
  // tarjeta con transform o animación, `fixed` dejaría de cubrir la pantalla.
  return open ? createPortal(<DialogBody {...props} />, document.body) : null
}

function DialogBody({
  title,
  children,
  confirmLabel,
  cancelLabel = 'Cancelar',
  icon,
  destructive = false,
  typeToConfirm,
  extra,
  onConfirm,
  onClose,
}: Omit<Props, 'open'>) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const titleId = useId()
  const descId = useId()
  const inputId = useId()

  // onClose cambia en cada render del padre: se guarda en una ref para no reiniciar el efecto.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
      } else if (e.key === 'Tab') trapFocus(e, dialogRef.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      // El foco vuelve al botón de origen (si sigue en la página).
      const el = opener.current
      if (el?.isConnected) el.focus()
    }
  }, [])

  const blocked = busy || (typeToConfirm !== undefined && typed.trim().toUpperCase() !== typeToConfirm.toUpperCase())

  const confirm = async () => {
    if (blocked) return
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" onClick={() => !busy && onClose()}>
      <div className="absolute inset-0 bg-gray-950/70 backdrop-blur-sm animate-fade" aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={children ? descId : undefined}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-[22px] bg-gray-800 p-5 shadow-2xl animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          {(icon || destructive) && (
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${destructive ? 'bg-coral/15 text-coral' : 'bg-brand-soft text-brand'}`}>
              <Icon name={icon ?? 'trash'} size={24} />
            </span>
          )}
          <div className="min-w-0 space-y-1.5">
            <h2 id={titleId} className="text-lg font-extrabold leading-tight">
              {title}
            </h2>
            {children && (
              <div id={descId} className="space-y-1.5 text-sm text-gray-300">
                {children}
              </div>
            )}
          </div>
        </div>
        {extra && <div className="mt-3">{extra}</div>}
        {typeToConfirm && (
          <div className="mt-4 space-y-1">
            <label htmlFor={inputId} className="block text-sm font-semibold">
              Escribe <strong className="text-coral">{typeToConfirm}</strong> para confirmar
            </label>
            <input
              id={inputId}
              className="input w-full"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void confirm()}
            />
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button ref={cancelRef} className="btn" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </button>
          <button className={destructive ? 'btn btn-danger' : 'btn btn-primary'} disabled={blocked} onClick={() => void confirm()}>
            {busy ? 'Un momento…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Mantiene el foco con Tab dentro del diálogo. */
function trapFocus(e: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return
  const items = [...root.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
  if (!items.length) return
  const first = items[0]
  const last = items[items.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}
