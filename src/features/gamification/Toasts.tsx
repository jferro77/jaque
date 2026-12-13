import { useEffect, useState } from 'react'
import { XP_EVENT, type XpAward } from './store'
import { buzz } from '../../lib/haptics'

interface Toast {
  id: number
  text: string
  tone: 'xp' | 'goal' | 'achievement'
  icon?: string
}

/** Cuánto se queda cada aviso (ms). */
const DURATION: Record<Toast['tone'], number> = { xp: 1800, goal: 3200, achievement: 4500 }

let nextId = 1

/**
 * Avisos de XP, objetivo y logros. Se enseñan de uno en uno (en cola), arriba y por encima de las
 * ventanas, para que dé tiempo a leerlos; tocar un aviso pasa al siguiente.
 */
export default function Toasts() {
  const [queue, setQueue] = useState<Toast[]>([])
  const head = queue[0]

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<XpAward | undefined>).detail
      if (!d) return
      const add: Toast[] = []
      if (d.amount > 0) add.push({ id: nextId++, text: `+${d.amount} XP`, tone: 'xp' })
      // La racha no lleva aviso: se enciende la llama de la cabecera y el móvil vibra.
      if (d.streak || d.goalReached || d.achievements.length) buzz(d.streak ? 'success' : 'light')
      if (d.goalReached) add.push({ id: nextId++, text: '¡Objetivo diario cumplido!', tone: 'goal', icon: '🎯' })
      for (const a of d.achievements) add.push({ id: nextId++, text: a.name, tone: 'achievement', icon: a.icon })
      if (add.length) setQueue((q) => [...q, ...add])
    }
    window.addEventListener(XP_EVENT, on)
    return () => window.removeEventListener(XP_EVENT, on)
  }, [])

  useEffect(() => {
    if (!head) return
    const t = window.setTimeout(() => setQueue((q) => q.slice(1)), DURATION[head.tone])
    return () => window.clearTimeout(t)
  }, [head])

  const next = () => setQueue((q) => q.slice(1))
  return (
    <div className="pointer-events-none fixed inset-x-4 top-[calc(4rem+env(safe-area-inset-top))] z-[70] flex justify-center lg:top-6" aria-live="polite">
      {head &&
        (head.tone === 'xp' ? (
          <button key={head.id} className="pointer-events-auto animate-pop rounded-full bg-gray-100 px-4 py-2 text-base font-black text-gray-900 shadow-xl" onClick={next}>
            {head.text}
          </button>
        ) : (
          <button
            key={head.id}
            className="pointer-events-auto flex w-full max-w-sm animate-pop items-center gap-3 rounded-[18px] border-2 border-brand bg-gray-800 p-3 text-left shadow-2xl"
            onClick={next}
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-soft text-2xl" aria-hidden="true">
              {head.icon}
            </span>
            <span className="min-w-0 flex-1">
              {head.tone === 'achievement' && <span className="block text-xs font-bold text-brand">¡Logro desbloqueado!</span>}
              <span className="block text-base font-black text-gray-100">{head.text}</span>
            </span>
            {queue.length > 1 && <span className="shrink-0 rounded-full bg-gray-700 px-2 py-0.5 text-xs font-bold text-gray-200">+{queue.length - 1}</span>}
          </button>
        ))}
    </div>
  )
}
