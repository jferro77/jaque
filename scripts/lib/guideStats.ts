import { existsSync, readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { normSan } from './explorer.ts'

/** Partida extraída por scripts/guide-stats.ts: resultado (w, b, d) y primeras jugadas, sin signos de jaque. */
export type GuideGame = { result: string; sans: string[] }
export type Replies = { n: number; /** Partidas en las que hubo otra jugada. */ moved: number; white: number; draws: number; moves: { san: string; n: number; white: number }[] }

export function readGuideGames(id: string): GuideGame[] | null {
  const file = `.cache/guides/${id}.txt`
  if (!existsSync(file)) return null
  return parseGuideGames(readFileSync(file, 'utf8'))
}

export const parseGuideGames = (text: string): GuideGame[] =>
  text.split('\n').filter(Boolean).map((l) => ({ result: l[0], sans: l.slice(2).split(' ').filter(Boolean) }))

const key = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

/** Qué se jugó en cada posición pedida (jugadas desde el inicio), aunque se llegara por otro orden. */
export function guideReplies(games: GuideGame[] | null, lines: string[][]): Map<string, Replies> {
  if (!games) throw new Error('Faltan las partidas de la guía: node scripts/guide-stats.ts extract …')
  const wanted = new Map<string, Replies>()
  const out = new Map<string, Replies>()
  let deepest = 0
  for (const sans of lines) {
    const c = new Chess()
    for (const s of sans) c.move(s)
    const k = key(c)
    if (!wanted.has(k)) wanted.set(k, { n: 0, moved: 0, white: 0, draws: 0, moves: [] })
    out.set(sans.join(' '), wanted.get(k)!)
    deepest = Math.max(deepest, sans.length)
  }
  // Los prefijos se repiten mucho: cada uno se juega una sola vez.
  const keyOf = new Map<string, string>([['', key(new Chess())]])
  for (const g of games) {
    const c = new Chess()
    let path = ''
    const max = Math.min(g.sans.length, deepest)
    let at = 0 // jugadas ya hechas en `c`
    for (let i = 0; i <= max; i++) {
      if (i > 0) path += (i > 1 ? ' ' : '') + g.sans[i - 1]
      let k = keyOf.get(path)
      if (k === undefined) {
        try {
          while (at < i) c.move(g.sans[at++])
        } catch {
          break
        }
        k = key(c)
        keyOf.set(path, k)
      }
      const r = wanted.get(k)
      if (!r) continue
      r.n++
      if (g.result === 'w') r.white++
      if (g.result === 'd') r.draws++
      const next = g.sans[i]
      if (!next) continue
      r.moved++
      const san = normSan(next)
      let m = r.moves.find((x) => x.san === san)
      if (!m) r.moves.push((m = { san, n: 0, white: 0 }))
      m.n++
      if (g.result === 'w') m.white++
    }
  }
  for (const r of wanted.values()) r.moves.sort((a, b) => b.n - a.n)
  return out
}

/** Suma lo contado en varias partes de las partidas. */
export function mergeReplies(parts: Map<string, Replies>[]): Map<string, Replies> {
  const out = new Map<string, Replies>()
  for (const k of parts[0]?.keys() ?? []) {
    const r: Replies = { n: 0, moved: 0, white: 0, draws: 0, moves: [] }
    for (const p of parts.map((x) => x.get(k)!)) {
      r.n += p.n
      r.moved += p.moved
      r.white += p.white
      r.draws += p.draws
      for (const m of p.moves) {
        const have = r.moves.find((x) => x.san === m.san)
        if (have) {
          have.n += m.n
          have.white += m.white
        } else r.moves.push({ ...m })
      }
    }
    r.moves.sort((a, b) => b.n - a.n || (a.san < b.san ? -1 : 1))
    out.set(k, r)
  }
  return out
}
