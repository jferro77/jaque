import { useEffect, useState, type ReactNode } from 'react'
import Icon from '../../ui/Icon'
import { Medal } from './medals'
import { hardest } from '../../lib/achievements'
import { XP_EVENT, type XpAward } from './store'
import { buzz } from '../../lib/haptics'
import { t } from '../../i18n'
import { ItemArt } from '../collection/look'
import { itemTitle } from '../collection/labels'

interface Toast {
  id: number
  text: string
  tone: 'xp' | 'goal' | 'achievement'
  icon?: ReactNode
  /** NEW-013: medalla de temporada (reto semanal). */
  season?: boolean
  /** Diversión F7: desbloqueable de la vitrina. */
  item?: boolean
  /** Varios logros a la vez por el historial: al tocarlo se abren los logros. */
  bulk?: boolean
}

/** Cuánto se queda cada aviso (ms). */
const DURATION: Record<Toast['tone'], number> = { xp: 1800, goal: 3200, achievement: 4500 }

let nextId = 1

/**
 * Avisos de XP, objetivo y logros. Se enseñan de uno en uno (en cola), por encima de las ventanas, para que dé
 * tiempo a leerlos; tocar un aviso pasa al siguiente. B-11: bajo la cabecera tapaban el título de la lección recién
 * terminada (y abajo, los botones). En móvil van sobre la propia cabecera, compactos; en escritorio, arriba a la derecha.
 */
export default function Toasts({ onAchievements }: { onAchievements?: () => void }) {
  const [queue, setQueue] = useState<Toast[]>([])
  const head = queue[0]

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<XpAward | undefined>).detail
      if (!d) return
      const add: Toast[] = []
      if (d.amount > 0) add.push({ id: nextId++, text: `+${d.amount} XP`, tone: 'xp' })
      // La racha no lleva aviso: se enciende la llama de la cabecera y el móvil vibra.
      const season = d.achievements.some((a) => a.id.startsWith('season:'))
      if (d.streak || d.goalReached || d.achievements.length || d.items?.length) buzz(d.streak || season ? 'success' : 'light')
      if (d.goalReached) add.push({ id: nextId++, text: t('¡Objetivo diario cumplido!'), tone: 'goal', icon: <Icon name="target" size={24} /> })
      if (d.bulk) add.push({ id: nextId++, text: d.achievements.length === 1 ? d.achievements[0].name : t('{n} logros nuevos', { n: d.achievements.length }), tone: 'achievement', icon: <Medal a={hardest(d.achievements)} at={1} size={44} />, bulk: true })
      else for (const a of d.achievements) add.push({ id: nextId++, text: a.name, tone: 'achievement', icon: <Medal a={a} at={1} size={44} />, season: a.id.startsWith('season:') })
      // Diversión F7: si además se sube de nivel, los desbloqueables salen en la celebración (`LevelUp`).
      if (!d.levels?.length) for (const i of d.items ?? []) add.push({ id: nextId++, text: itemTitle(i), tone: 'achievement', icon: <ItemArt item={i} size={40} />, item: true })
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
    <div className="pointer-events-none fixed inset-x-3 top-[calc(0.25rem+env(safe-area-inset-top))] z-[70] flex justify-center lg:inset-x-auto lg:right-6 lg:top-6" aria-live="polite">
      {head &&
        (head.tone === 'xp' ? (
          <button key={head.id} className="pointer-events-auto animate-pop rounded-full bg-gray-100 px-4 py-2 text-base font-black text-gray-900 shadow-xl" onClick={next}>
            {head.text}
          </button>
        ) : (
          <button
            key={head.id}
            className="pointer-events-auto flex w-full max-w-sm animate-pop items-center gap-3 rounded-[16px] border-2 border-brand bg-gray-800 px-3 py-1.5 text-left shadow-2xl lg:p-3"
            onClick={() => {
              if (head.bulk) onAchievements?.()
              next()
            }}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full lg:h-12 lg:w-12 ${head.tone === 'goal' ? 'bg-brand-soft text-brand' : ''}`} aria-hidden="true">
              {head.icon}
            </span>
            <span className="min-w-0 flex-1">
              {head.tone === 'achievement' && <span className="block text-xs font-bold text-brand">{head.bulk ? t('Por lo que ya has jugado') : head.item ? t('¡Desbloqueado!') : head.season ? t('¡Medalla de temporada!') : t('¡Logro desbloqueado!')}</span>}
              <span className="block text-base font-black text-gray-100">{head.text}</span>
            </span>
            {queue.length > 1 && <span className="shrink-0 rounded-full bg-gray-700 px-2 py-0.5 text-xs font-bold text-gray-200">+{queue.length - 1}</span>}
          </button>
        ))}
    </div>
  )
}
