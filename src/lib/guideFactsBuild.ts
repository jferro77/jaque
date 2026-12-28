import { Chess } from './chessjs.ts'
import { fenAfterSans, guideParts, guideTurn, prefix, sansOf, type Guide, type GuideStats } from './guide.ts'
import type { GuideFacts } from './guideFacts.ts'
import { DEPTHS } from './guideProgress.ts'

/** Cómo se calcula la ficha sincera (scripts/guide-facts.ts y el validador). La app solo lee el resultado. */

const normSan = (s: string) => s.replace(/[+#]/g, '')

/** Parte de los rivales (0–1) que hace justo esas jugadas entre dos medias jugadas, si tú sigues la guía. */
function rivalOdds(g: Guide, stats: GuideStats, san: string, from: number, to: number): number {
  const sans = sansOf(san)
  let p = 1
  for (let i = from; i <= to; i++) {
    if (guideTurn(g.color, i)) continue
    const at = stats.pos[prefix(san, i)]
    p *= at?.n ? (at.moves.find((m) => m[0] === normSan(sans[i]))?.[1] ?? 0) / at.n : 0
  }
  return p
}

/** De cada 100 rivales que entran en la apertura, cuántos caen en un error que la guía castiga. */
export function trapOdds(g: Guide, stats: GuideStats): number {
  const start = sansOf(g.start).length
  const falls = new Set(g.lines.filter((l) => l.mistake !== undefined && l.mistake >= start && `${l.san} `.startsWith(`${g.start} `)).map((l) => prefix(l.san, l.mistake! + 1)))
  // Tras un error ya contado, el siguiente de la misma partida no suma.
  const first = [...falls].filter((k) => ![...falls].some((o) => o !== k && k.startsWith(`${o} `)))
  return 100 * first.reduce((sum, k) => sum + rivalOdds(g, stats, k, start, sansOf(k).length - 1), 0)
}

/** Piezas que le faltan al alumno al acabar la línea principal, de más a menos valiosa. */
export function givenUp(g: Guide): string {
  const diff: Record<string, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 }
  for (const row of new Chess(fenAfterSans(g.lines[0].san)).board())
    for (const sq of row) if (sq && sq.type !== 'k') diff[sq.type] += (sq.color === 'w') === (g.color === 'white') ? 1 : -1
  // Alfil por caballo es un cambio, no algo que des.
  if (diff.b * diff.n < 0) {
    const swap = Math.sign(diff.b) * Math.min(Math.abs(diff.b), Math.abs(diff.n))
    diff.b -= swap
    diff.n += swap
  }
  return Object.entries(diff)
    .map(([k, n]) => k.repeat(Math.max(0, -n)))
    .join('')
}

/** Posiciones con tus jugadas de la guía, desde la que define la apertura: de ellas sale `worst`. */
export function guidePositions(g: Guide): { fen: string; san: string }[] {
  const start = sansOf(g.start).length
  const out = new Map<string, { fen: string; san: string }>()
  for (const l of g.lines) {
    if (!`${l.san} `.startsWith(`${g.start} `)) continue
    const c = new Chess()
    for (const [i, san] of sansOf(l.san).entries()) {
      const fen = c.fen()
      c.move(san)
      if (i >= start - 1 && guideTurn(g.color, i)) out.set(c.fen().split(' ').slice(0, 4).join(' '), { fen, san })
    }
  }
  return [...out.values()]
}

export function guideFacts(g: Guide, stats: GuideStats, worst: number): GuideFacts {
  const [w, d, b] = stats.results
  return {
    results: g.color === 'white' ? [w, d, b] : [b, d, w],
    band: stats.band,
    reach: Math.round(100 * rivalOdds(g, stats, g.start, g.reachFrom ?? 2, sansOf(g.start).length - 1)),
    gives: givenUp(g),
    worst,
    traps: Math.round(trapOdds(g, stats)),
    parts: DEPTHS.map((d) => guideParts(g, d).length) as GuideFacts['parts'],
  }
}
