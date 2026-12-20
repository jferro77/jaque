import { useEffect, useState } from 'react'
import { db, dueCards } from '../../lib/db'
import { memoryReport, type MemoryArea, type MemoryReport } from '../../lib/memory'
import type { RichIconName } from '../../ui/RichIcon'
import { SYNCED_EVENT } from '../account/syncStore'
import { XP_EVENT } from '../gamification/store'
import { t } from '../../i18n'

/** Diversión F6 · Lectura del medidor de memoria (IndexedDB) y su aspecto por área. */

export const AREA_LOOK: Record<MemoryArea, { icon: RichIconName; color: string; label: () => string }> = {
  lessons: { icon: 'map', color: 'var(--color-calc)', label: () => t('Lecciones') },
  openings: { icon: 'knight', color: 'var(--color-openings)', label: () => t('Aperturas') },
  errors: { icon: 'target', color: 'var(--color-tactics)', label: () => t('Tus errores') },
}

export interface MemoryView {
  report: MemoryReport
  /** Pendientes hoy (con el tope diario) que entran en la tanda mixta: lecciones y puzzles. */
  recallDue: number
  /** Jugadas de repertorio pendientes hoy («defiende tu repertorio»). */
  openingDue: number
  /** Errores de partidas pendientes (su propio entrenador). */
  mistakeDue: number
}

export async function loadMemory(now = new Date()): Promise<MemoryView> {
  const [cards, dl, dp, dop, dm] = await Promise.all([
    db.cards.toArray(),
    dueCards('lesson', now),
    dueCards('puzzle', now),
    dueCards('opening', now),
    dueCards('mistake', now),
  ])
  return { report: memoryReport(cards, now.getTime()), recallDue: dl.length + dp.length, openingDue: dop.length, mistakeDue: dm.length }
}

/** Medidor de memoria, que se relee tras ganar XP (un repaso) o sincronizar. */
export function useMemory() {
  const [m, setM] = useState<MemoryView | null>(null)
  useEffect(() => {
    let alive = true
    const read = () => loadMemory().then((v) => alive && setM(v), (e) => console.error('[jaque] Memoria:', e))
    void read()
    const evs = [XP_EVENT, SYNCED_EVENT]
    evs.forEach((e) => window.addEventListener(e, read))
    return () => {
      alive = false
      evs.forEach((e) => window.removeEventListener(e, read))
    }
  }, [])
  return m
}
