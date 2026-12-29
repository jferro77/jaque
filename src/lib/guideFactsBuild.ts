import { Chess } from './chessjs.ts'
import { guideParts, guideTurn, inOpening, prefix, sansOf, startsOf, type Guide, type GuideStats } from './guide.ts'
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
  const starts = startsOf(g)
  if (starts.length === 1) return trapsFrom(g, stats, g.start)
  // Con varios comienzos, cada uno pesa lo que se ve.
  const seen = starts.map((s) => rivalOdds(g, stats, s, g.reachFrom ?? 2, sansOf(s).length - 1))
  return starts.reduce((sum, s, i) => sum + seen[i] * trapsFrom(g, stats, s), 0) / (seen.reduce((a, b) => a + b, 0) || 1)
}

function trapsFrom(g: Guide, stats: GuideStats, from: string): number {
  const start = sansOf(from).length
  const falls = new Set(g.lines.filter((l) => l.mistake !== undefined && l.mistake >= start && `${l.san} `.startsWith(`${from} `)).map((l) => prefix(l.san, l.mistake! + 1)))
  // Tras un error ya contado, el siguiente de la misma partida no suma.
  const first = [...falls].filter((k) => ![...falls].some((o) => o !== k && k.startsWith(`${o} `)))
  return 100 * first.reduce((sum, k) => sum + rivalOdds(g, stats, k, start, sansOf(k).length - 1), 0)
}

const VALUE: Record<string, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 }

/** Piezas que le faltan al alumno en una posición, de más a menos valiosa; nada si en conjunto no va por detrás. */
function missing(c: Chess, color: Guide['color']): string {
  const diff: Record<string, number> = { q: 0, r: 0, b: 0, n: 0, p: 0 }
  for (const row of c.board()) for (const sq of row) if (sq && sq.type !== 'k') diff[sq.type] += (sq.color === 'w') === (color === 'white') ? 1 : -1
  // Alfil por caballo es un cambio, no algo que des.
  if (diff.b * diff.n < 0) {
    const swap = Math.sign(diff.b) * Math.min(Math.abs(diff.b), Math.abs(diff.n))
    diff.b -= swap
    diff.n += swap
  }
  if (Object.entries(diff).reduce((sum, [k, n]) => sum + n * VALUE[k], 0) >= 0) return ''
  return Object.entries(diff)
    .map(([k, n]) => k.repeat(Math.max(0, -n)))
    .join('')
}

/**
 * Lo que entrega el alumno en la línea principal: lo que más tiempo le falta después de mover (a igualdad, lo último), si
 * dura al menos dos jugadas suyas seguidas. Así un gambito cuenta aunque luego recupere el peón, y un cambio a medias no.
 */
export function givenUp(g: Guide): string {
  const c = new Chess()
  const runs: { what: string; turns: number }[] = []
  for (const [i, san] of sansOf(g.lines[0].san).entries()) {
    c.move(san)
    if (!guideTurn(g.color, i)) continue
    const what = missing(c, g.color)
    if (runs.at(-1)?.what === what) runs.at(-1)!.turns++
    else runs.push({ what, turns: 1 })
  }
  const given = runs.filter((r) => r.what && r.turns >= 2)
  const longest = Math.max(...given.map((r) => r.turns))
  return given.findLast((r) => r.turns === longest)?.what ?? ''
}

/** Posiciones con tus jugadas de la guía, desde la que define la apertura: de ellas sale `worst`. */
export function guidePositions(g: Guide): { fen: string; san: string }[] {
  const out = new Map<string, { fen: string; san: string }>()
  // De una línea a la siguiente solo se deshace lo que cambia: casi todas empiezan igual.
  const c = new Chess()
  const fens = [c.fen()]
  let last: string[] = []
  for (const l of g.lines) {
    if (!inOpening(g, l.san)) continue
    const start = sansOf(startsOf(g).find((s) => `${l.san} `.startsWith(`${s} `))!).length
    const sans = sansOf(l.san)
    let same = 0
    while (same < last.length && same < sans.length && last[same] === sans[same]) same++
    for (let i = last.length; i > same; i--) c.undo()
    for (let i = same; i < sans.length; i++) {
      c.move(sans[i])
      fens[i + 1] = c.fen()
    }
    for (let i = Math.max(0, start - 1); i < sans.length; i++) if (guideTurn(g.color, i)) out.set(fens[i + 1].split(' ').slice(0, 4).join(' '), { fen: fens[i], san: sans[i] })
    last = sans
  }
  return [...out.values()]
}

export function guideFacts(g: Guide, stats: GuideStats, worst: number): GuideFacts {
  const [w, d, b] = stats.results
  return {
    results: g.color === 'white' ? [w, d, b] : [b, d, w],
    band: stats.band,
    reach: Math.round(100 * startsOf(g).reduce((sum, s) => sum + rivalOdds(g, stats, s, g.reachFrom ?? 2, sansOf(s).length - 1), 0)),
    gives: givenUp(g),
    worst,
    traps: Math.round(trapOdds(g, stats)),
    parts: DEPTHS.map((d) => guideParts(g, d).length) as GuideFacts['parts'],
  }
}
