import { useEffect, useState } from 'react'
import Icon from './Icon'
import { applyUpdate, UPDATE_EVENT, updateReady } from '../lib/pwaUpdate'
import { t } from '../i18n'

/** Aviso de versión nueva: se aplica cuando el usuario quiere (o al volver a abrir la app). */
export default function UpdateToast() {
  const [show, setShow] = useState(updateReady)

  useEffect(() => {
    const on = () => setShow(true)
    window.addEventListener(UPDATE_EVENT, on)
    return () => window.removeEventListener(UPDATE_EVENT, on)
  }, [])

  if (!show) return null
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md items-center gap-3 rounded-[16px] bg-gray-800 p-3 shadow-2xl ring-1 ring-gray-600 animate-rise lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
        <Icon name="refresh" size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{t('Hay una versión nueva')}</span>
        <span className="block text-xs text-gray-400">{t('Actualiza cuando acabes lo que estás haciendo.')}</span>
      </span>
      <button className="btn btn-primary min-h-9 px-3" onClick={applyUpdate}>
        {t('Actualizar')}
      </button>
      <button className="btn btn-ghost min-h-9 px-2" aria-label={t('Cerrar aviso')} onClick={() => setShow(false)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
