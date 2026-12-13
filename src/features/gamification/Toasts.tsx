import { useEffect, useState } from 'react'
import { XP_EVENT, type XpAward } from './store'
import { buzz } from '../../lib/haptics'

interface Toast {
  id: number
  text: string
  tone: 'xp' | 'goal' | 'achievement'
}

const TONE: Record<Toast['tone'], string> = {
  xp: 'bg-gray-100 text-gray-900',
  goal: 'bg-ok text-gray-900',
  achievement: 'bg-brand text-on-brand',
}

let nextId = 1

/** Avisos flotantes: XP ganada, objetivo cumplido, racha y logros. */
export default function Toasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<XpAward | undefined>).detail
      if (!d) return
      const add: Toast[] = []
      if (d.amount > 0) add.push({ id: nextId++, text: `+${d.amount} XP`, tone: 'xp' })
      // La racha no lleva aviso: se enciende la llama de la cabecera y el móvil vibra.
      if (d.streak || d.goalReached || d.achievements.length) buzz(d.streak ? 'success' : 'light')
      if (d.goalReached) add.push({ id: nextId++, text: '¡Objetivo diario cumplido!', tone: 'goal' })
      for (const a of d.achievements) add.push({ id: nextId++, text: `${a.icon} Logro: ${a.name}`, tone: 'achievement' })
      if (!add.length) return
      setToasts((t) => [...t, ...add].slice(-5))
      const ids = new Set(add.map((x) => x.id))
      window.setTimeout(() => setToasts((t) => t.filter((x) => !ids.has(x.id))), add.some((x) => x.tone === 'achievement') ? 5000 : 2500)
    }
    window.addEventListener(XP_EVENT, on)
    return () => window.removeEventListener(XP_EVENT, on)
  }, [])
  return (
    <div className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`animate-pop rounded-full px-4 py-2 text-sm font-bold shadow-lg ${TONE[t.tone]}`}>
          {t.text}
        </div>
      ))}
    </div>
  )
}
