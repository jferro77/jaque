import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../i18n'
import { trapFocus } from './focus'
import Icon from './Icon'
import RichIcon, { type RichIconName } from './RichIcon'

/** Diálogo con título y un formulario dentro: Escape, la ✕ o tocar fuera lo cierran y el foco vuelve a donde estaba. */
export default function FormDialog({ title, icon, onClose, children }: { title: string; icon: RichIconName; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const id = useId()
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    box.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
      else if (e.key === 'Tab') trapFocus(e, box.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [])
  return createPortal(
    <div className="fixed inset-0 z-[70] grid place-items-center p-3" onClick={onClose}>
      <div className="absolute inset-0 animate-fade bg-gray-950/70 backdrop-blur-sm" aria-hidden="true" />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-md space-y-3 overflow-y-auto rounded-[22px] bg-gray-800 p-4 shadow-2xl outline-none sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <RichIcon name={icon} size={32} />
          <h2 id={id} className="min-w-0 flex-1 text-xl leading-tight">{title}</h2>
          <button className="btn btn-ghost min-h-11 min-w-11 px-2" aria-label={t('Cerrar')} onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
