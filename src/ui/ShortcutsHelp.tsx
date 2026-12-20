import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon, { type IconName } from './Icon'
import { trapFocus } from './focus'
import { isEditableTarget } from '../lib/keys'
import { SHORTCUTS_EVENT } from './hotkeys'
import { t } from '../i18n'

interface Group {
  icon: IconName
  color: string
  title: string
  keys: [string[], string][]
}

const GROUPS = (): Group[] => [
  {
    icon: 'swords',
    color: 'var(--color-tactics)',
    title: t('Puzzles y errores'),
    keys: [
      [['P'], t('Pista')],
      [['S'], t('Ver solución')],
      [['Enter'], t('Siguiente')],
    ],
  },
  {
    icon: 'analysis',
    color: 'var(--color-analysis)',
    title: t('Análisis y partidas'),
    keys: [
      [['←', '→'], t('Jugada anterior / siguiente')],
      [[t('Inicio'), t('Fin')], t('Primera / última posición')],
      [['F'], t('Girar el tablero')],
    ],
  },
  {
    icon: 'play',
    color: 'var(--color-brand)',
    title: t('Jugar'),
    keys: [
      [['P'], t('Pista')],
      [['U'], t('Deshacer')],
    ],
  },
  {
    icon: 'check',
    color: 'var(--color-ok)',
    title: t('Confirmar jugada'),
    keys: [
      [['Enter'], t('Confirmar')],
      [['Esc'], t('Cancelar')],
    ],
  },
  {
    icon: 'lessons',
    color: 'var(--color-strategy)',
    title: t('Lecciones y ¿Cuál no pierde?'),
    keys: [
      [['Enter'], t('Continuar')],
      [['A', 'B'], t('Elegir A o B')],
    ],
  },
]

/** MEJ-008: ayuda de atajos de teclado. Se abre con `?` en cualquier pantalla (o desde Ajustes). */
export default function ShortcutsHelp() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const show = () => setOpen(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.altKey && !e.metaKey && !isEditableTarget(e.target)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener(SHORTCUTS_EVENT, show)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener(SHORTCUTS_EVENT, show)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return open ? createPortal(<Body onClose={() => setOpen(false)} />, document.body) : null
}

function Body({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'Tab') trapFocus(e, ref.current)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus()
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-gray-950/70 backdrop-blur-sm animate-fade" aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-[22px] bg-gray-800 p-5 shadow-2xl animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-2xl font-black text-brand" aria-hidden="true">
            ?
          </span>
          <h2 id="shortcuts-title" className="mr-auto text-xl font-extrabold">
            {t('Atajos de teclado')}
          </h2>
          <button ref={closeRef} className="grid h-9 w-9 place-items-center rounded-full bg-gray-700" onClick={onClose} aria-label={t('Cerrar')}>
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {GROUPS().map((g) => (
            <section key={g.title} className="rounded-[16px] bg-gray-900 p-3">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-extrabold">
                <span className="grid h-7 w-7 place-items-center rounded-full text-gray-900" style={{ background: g.color }} aria-hidden="true">
                  <Icon name={g.icon} size={16} />
                </span>
                {g.title}
              </h3>
              <dl className="space-y-1.5">
                {g.keys.map(([keys, what]) => (
                  <div key={what} className="flex items-center gap-2 text-sm">
                    <dt className="flex shrink-0 gap-1">
                      {keys.map((k) => (
                        <kbd key={k} className="min-w-8 rounded-[8px] border-b-[3px] border-gray-600 bg-gray-700 px-2 py-0.5 text-center font-display text-xs font-bold">
                          {k}
                        </kbd>
                      ))}
                    </dt>
                    <dd className="text-gray-300">{what}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-gray-400">
          <kbd className="rounded-[6px] bg-gray-700 px-1.5 font-bold">?</kbd> {t('abre y cierra esta ayuda')}
        </p>
      </div>
    </div>
  )
}
