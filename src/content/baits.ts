import type { Color } from '../lib/chess'
import { baitOf, fenAfterSans, inOpening, type Guide, type GuideTrap } from '../lib/guide'
import { GUIDES } from './guideIndex'
import { loadGuide } from './guides'

/**
 * ¿Es esa jugada el cebo de una trampa de alguna guía de tu color? `before`: las jugadas anteriores (SAN). Solo abre las guías de la
 * apertura a la que se ha llegado; si no se pueden leer (sin conexión), null.
 */
export async function findBait(color: Color, before: string[], san: string): Promise<{ guide: Guide; trap: GuideTrap } | null> {
  const path = [...before, san].join(' ').replace(/[+#]/g, '')
  const plain = (s: string) => s.replace(/[+#]/g, '')
  const near = GUIDES.filter((g) => g.color === color && inOpening({ start: plain(g.start), starts: g.starts?.map(plain) }, path))
  let fen = ''
  for (const { id } of near) {
    const guide = (await loadGuide(id).catch(() => null))?.guide
    if (!guide?.traps?.length) continue
    const trap = baitOf(guide, (fen ||= fenAfterSans(before.join(' '))), san)
    if (trap) return { guide, trap }
  }
  return null
}
