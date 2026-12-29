import { existsSync, readFileSync } from 'node:fs'
import { Chess } from 'chess.js'
import { normSan } from './explorer.ts'

/** Partida extraída por scripts/guide-stats.ts: resultado (w, b, d) y primeras jugadas, sin signos de jaque. */
export type GuideGame = { result: string; sans: string[] }
export type Replies = { n: number; /** Partidas en las que hubo otra jugada. */ moved: number; white: number; draws: number; moves: { san: string; n: number; white: number }[] }

/** Con `part`, solo ese trozo de las partidas en orden alfabético: las parecidas caen juntas y se cuentan mucho antes. */
export function readGuideGames(id: string, part = 0, parts = 1): GuideGame[] | null {
  const file = `.cache/guides/${id}.txt`
  if (!existsSync(file)) return null
  const text = readFileSync(file, 'utf8')
  if (parts === 1) return parseGuideGames(text)
  const lines = text.split('\n').filter(Boolean).map((l) => l.slice(2) + '|' + l[0]).sort()
  const at = (i: number) => Math.floor((lines.length * i) / parts)
  return parseGuideGames(lines.slice(at(part), at(part + 1)).map((l) => `${l.at(-1)} ${l.slice(0, -2)}`).join('\n'))
}

export const parseGuideGames = (text: string): GuideGame[] =>
  text.split('\n').filter(Boolean).map((l) => ({ result: l[0], sans: l.slice(2).split(' ').filter(Boolean) }))

const key = (c: Chess) => c.fen().split(' ').slice(0, 4).join(' ')

/** Lo que no tiene vuelta atrás: los peones que siguen en casa (un bit cada uno) y cuántas piezas quedan. */
function past(k: string) {
  const rows = k.slice(0, k.indexOf(' ')).split('/')
  let home = 0
  for (const [row, pawn, from] of [[rows[6], 'P', 0], [rows[1], 'p', 8]] as const) {
    let file = 0
    for (const ch of row) {
      if (ch === pawn) home |= 1 << (from + file)
      file += Number(ch) || 1
    }
  }
  return { home, left: rows.join('').replace(/\d/g, '').length }
}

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
  // Los prefijos se repiten mucho: con las partidas en orden alfabético, de una a la siguiente solo se deshace lo que cambia
  // (guardar cada prefijo visto se comía 10 GB en las aperturas con medio millón de partidas).
  const c = new Chess()
  const keys = [key(c)]
  // Si desde aquí ya no se puede llegar a ninguna posición pedida, el resto de la partida sobra.
  const goals = [...wanted.keys()].map(past)
  const alive = new Map<string, boolean>()
  const canReach = (k: string) => {
    const { home, left } = past(k)
    const id = `${home} ${left}`
    let yes = alive.get(id)
    if (yes === undefined) alive.set(id, (yes = goals.some((g) => (g.home & home) === g.home && g.left <= left)))
    return yes
  }
  const done: string[] = [] // jugadas hechas en `c`
  const order = games.map((g) => ({ g, path: g.sans.join(' ') })).sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
  for (const { g } of order) {
    const max = Math.min(g.sans.length, deepest)
    let same = 0
    while (same < done.length && same < max && done[same] === g.sans[same]) same++
    while (done.length > same) {
      c.undo()
      done.pop()
    }
    for (let i = 0; i <= max; i++) {
      if (i > done.length) {
        try {
          c.move(g.sans[i - 1])
        } catch {
          break
        }
        done.push(g.sans[i - 1])
        keys[i] = key(c)
      }
      const k = keys[i]
      const r = wanted.get(k)
      if (!r) {
        if (!canReach(k)) break
        continue
      }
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
