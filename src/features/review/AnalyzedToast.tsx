import { useEffect, useRef, useState } from 'react'
import { db } from '../../lib/db'
import { mySide, opponentOf } from '../../lib/highlights'
import Icon from '../../ui/Icon'
import { permissionState, showNotification } from '../gamification/notify'
import { announceAchievements } from '../gamification/store'
import { ANALYZED_EVENT } from './analysisQueue'
import { t } from '../../i18n'

interface Done {
  ids: string[]
  text: string
  sub: string
}

/**
 * Aviso al terminar de analizar partidas: una tarjeta con «Ver» (agrupa las que acaban seguidas) y,
 * si la app está en segundo plano y hay permiso, una notificación del sistema.
 */
export default function AnalyzedToast({ onOpen }: { onOpen: (gameId?: string) => void }) {
  const [done, setDone] = useState<Done | null>(null)
  const ids = useRef<string[]>([])
  const timer = useRef<number | undefined>(undefined)
  const hide = useRef<number | undefined>(undefined)

  useEffect(() => {
    const flush = async () => {
      const batch = ids.current
      ids.current = []
      announceAchievements()
      const games = (await db.games.bulkGet(batch)).filter((g) => !!g)
      const reviews = await db.reviews.bulkGet(batch)
      const scored = games.flatMap((g) => {
        const r = reviews.find((x) => x?.gameId === g.id)
        return r ? [{ g, s: mySide(g, r) }] : []
      })
      if (!scored.length) return
      const best = scored.reduce((a, b) => (b.s.accuracy > a.s.accuracy ? b : a))
      const one = scored.length === 1
      const text = one ? t('Partida analizada: vs {name}', { name: opponentOf(best.g).name }) : t('{n} partidas analizadas', { n: scored.length })
      const brill = scored.reduce((a, x) => a + x.s.counts.brilliant, 0)
      const sub = `${one ? t('Tu precisión') : t('La mejor')}: ${best.s.accuracy.toFixed(0)} %${brill ? ` · ${brill} ${brill === 1 ? t('brillante') : t('brillantes')}` : ''}`
      setDone({ ids: scored.map((x) => x.g.id), text, sub })
      window.clearTimeout(hide.current)
      hide.current = window.setTimeout(() => setDone(null), 9000)
      if (document.visibilityState === 'hidden' && permissionState() === 'granted') {
        showNotification(text, sub, one ? `game:${best.g.id}` : 'games', 'jaque-analyzed').catch(() => {})
      }
    }
    const on = (e: Event) => {
      ids.current.push((e as CustomEvent<string>).detail)
      // Las partidas que terminan seguidas (análisis automático) se juntan en un solo aviso.
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, 2500)
    }
    window.addEventListener(ANALYZED_EVENT, on)
    return () => {
      window.removeEventListener(ANALYZED_EVENT, on)
      window.clearTimeout(timer.current)
      window.clearTimeout(hide.current)
    }
  }, [])

  if (!done) return null
  // F9: en el móvil va arriba, bajo la cabecera: abajo tapaba el botón principal («Siguiente») de puzzles y lecciones.
  return (
    <div
      role="status"
      className="fixed inset-x-4 top-[calc(4.25rem+env(safe-area-inset-top))] z-40 mx-auto flex max-w-md items-center gap-3 rounded-[16px] bg-gray-800 p-3 shadow-2xl ring-1 ring-gray-600 animate-rise lg:top-auto lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
        <Icon name="games" size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{done.text}</span>
        <span className="block text-xs text-gray-400">{done.sub}</span>
      </span>
      <button
        className="btn btn-primary min-h-9 px-3"
        onClick={() => {
          onOpen(done.ids.length === 1 ? done.ids[0] : undefined)
          setDone(null)
        }}
      >
        {t('Ver')}
      </button>
      <button className="btn btn-ghost min-h-9 px-2" aria-label={t('Cerrar aviso')} onClick={() => setDone(null)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
