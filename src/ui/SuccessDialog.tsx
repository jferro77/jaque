import { useEffect, useRef, useState } from 'react'
import type { View } from '../lib/route'
import { CELEBRATE_EVENT, type Celebration } from './celebrate'
import Icon from './Icon'
import { t } from '../i18n'

/**
 * Ventana modal de éxito. Se cierra con «Continuar», Escape o tocando fuera.
 * Sin `onNavigate` (en la introducción) no ofrece ir a otra pantalla: se quedaría a medias.
 */
export default function SuccessDialog({ onNavigate }: { onNavigate?: (v: View) => void }) {
  const [queue, setQueue] = useState<Celebration[]>([])
  const primary = useRef<HTMLButtonElement>(null)
  const c = queue[0]
  const action = onNavigate ? c?.action : undefined

  useEffect(() => {
    const on = (e: Event) => setQueue((q) => [...q, (e as CustomEvent<Celebration>).detail])
    window.addEventListener(CELEBRATE_EVENT, on)
    return () => window.removeEventListener(CELEBRATE_EVENT, on)
  }, [])

  const close = () => setQueue((q) => q.slice(1))
  useEffect(() => {
    if (!c) return
    primary.current?.focus()
    const on = (e: KeyboardEvent) => e.key === 'Escape' && setQueue((q) => q.slice(1))
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [c])

  if (!c) return null
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4" onClick={close}>
      <div className="absolute inset-0 bg-gray-950/70 backdrop-blur-sm animate-fade" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="success-title"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-[22px] bg-gray-800 text-center shadow-2xl animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-brand-field px-6 pb-6 pt-8 text-white">
          <span className="success-burst" aria-hidden="true" />
          <span className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok text-gray-900 shadow-lg success-check">
            <Icon name={c.icon ?? 'check'} size={40} />
          </span>
          <h2 id="success-title" className="relative mt-4 text-2xl font-extrabold leading-tight">
            {c.title}
          </h2>
          {c.subtitle && <p className="relative mt-1 text-white/85">{c.subtitle}</p>}
        </div>
        <div className="space-y-4 p-5 text-left">
          {c.details && c.details.length > 0 && (
            <dl className="divide-y divide-gray-700 rounded-[12px] bg-gray-900">
              {c.details.map((d) => (
                <div key={d.label} className="flex items-baseline justify-between gap-3 px-4 py-2.5 text-sm">
                  <dt className="text-gray-400">{d.label}</dt>
                  <dd className="text-right font-semibold">{d.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {c.unlocks && c.unlocks.length > 0 && (
            <ul className="space-y-1.5 text-sm">
              {c.unlocks.map((u) => (
                <li key={u} className="flex items-start gap-2">
                  <span className="mt-0.5 text-ok">
                    <Icon name="check" size={16} />
                  </span>
                  {u}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2">
            {action && (
              <button
                ref={primary}
                className="btn btn-primary min-h-12 w-full text-base"
                onClick={() => {
                  onNavigate!(action.view)
                  close()
                }}
              >
                {action.label}
              </button>
            )}
            <button ref={action ? undefined : primary} className={`btn min-h-12 w-full text-base ${action ? 'btn-ghost' : 'btn-primary'}`} onClick={close}>
              {t('Continuar')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
