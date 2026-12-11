import { useEffect, useState } from 'react'
import { XP_EVENT, type XpAward } from './store'

interface Toast {
  id: number
  text: string
  tone: 'xp' | 'goal' | 'streak' | 'achievement'
}

const TONE: Record<Toast['tone'], string> = {
  xp: 'bg-gray-700',
  goal: 'bg-green-700',
  streak: 'bg-orange-700',
  achievement: 'bg-yellow-700',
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
      if (d.streak) add.push({ id: nextId++, text: `🔥 Racha: ${d.streak} ${d.streak === 1 ? 'día' : 'días'}`, tone: 'streak' })
      if (d.goalReached) add.push({ id: nextId++, text: '🎯 ¡Objetivo diario cumplido!', tone: 'goal' })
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
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`rounded px-3 py-2 text-sm font-semibold shadow-lg ${TONE[t.tone]}`}>
          {t.text}
        </div>
      ))}
    </div>
  )
}
