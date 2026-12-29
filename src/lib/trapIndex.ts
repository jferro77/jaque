import { FEW_GAMES, fenAfterSans, sansOf, trapKey, trapSan, trapShare, type Guide, type GuideStats } from './guide.ts'

/** Una trampa de las que pones tú, con lo justo para la lista de «Poner trampas» (las guías enteras no se cargan ahí). */
export interface TrapEntry {
  guide: string
  color: Guide['color']
  /** Parte de la guía que la abre. */
  part: string
  title: string
  titleEn: string
  /** Tablero tras el cebo, y el cebo. */
  fen: string
  bait: string
  ply: number
  /** Lo que cuesta el cebo, en centipeones. */
  cost: number
  /** Cuántos pican de cada 100, y en cuántas partidas se ha visto. */
  share: { pct: number; of: number } | null
}

/** La lista sale de las guías: la escribe scripts/guides/trap-index.ts y una prueba comprueba que está al día. */
export function trapIndex(guides: { guide: Guide; en: Record<string, string>; stats: GuideStats }[]): TrapEntry[] {
  const all = guides.flatMap(({ guide, en, stats }) =>
    (guide.traps ?? [])
      .filter((t) => !t.theirs)
      .map((t): TrapEntry => {
        const share = trapShare(stats, t)
        return {
          guide: guide.id,
          color: guide.color,
          part: trapKey(t),
          title: t.title,
          titleEn: en[t.title],
          fen: fenAfterSans(trapSan(t)),
          bait: t.bait,
          ply: sansOf(t.after).length,
          cost: Math.max(0, t.cost ?? 0),
          share: share && { pct: share.pct, of: share.of },
        }
      }),
  )
  // Primero las que se sabe que funcionan más; las que casi no se han visto, al final.
  const rank = (t: TrapEntry) => (t.share && t.share.of >= FEW_GAMES ? t.share.pct : -1)
  return all.sort((a, b) => rank(b) - rank(a) || a.cost - b.cost || a.guide.localeCompare(b.guide))
}

/** Las primeras de la lista, sin repetir apertura mientras se pueda. */
export function firstTraps(list: TrapEntry[], n: number): TrapEntry[] {
  const seen = new Set<string>()
  const one = list.filter((t) => !seen.has(t.guide) && seen.add(t.guide))
  return [...one, ...list.filter((t) => !one.includes(t))].slice(0, n)
}
