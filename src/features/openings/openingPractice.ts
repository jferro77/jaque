import { liveQuery } from 'dexie'
import { useEffect, useMemo, useState } from 'react'
import { findBait } from '../../content/baits'
import { OPENINGS, startsOfRep } from '../../content/openingIndex'
import { REPERTOIRES } from '../../content/repertoireData'
import { isTrapRep, TRAP_REP } from '../../content/guideIndex'
import { getLang, t } from '../../i18n'
import { uciLineToSan } from '../../lib/chess'
import { Chess } from '../../lib/chessjs'
import { db, type RepertoireLine } from '../../lib/db'
import { guideTurn, sansOf, startsOf, type Guide, type GuideLine, type GuideStats } from '../../lib/guide'
import {
  englishLineName,
  explorerReplies,
  followBook,
  groupSlips,
  guideReplies,
  lineMastery,
  openingBook,
  repAsGuide,
  reviewedPlies,
  trapHit,
  type Book,
  type Mastery,
  type Replies,
  type Slip,
  type SlipGroup,
  type TrapHit,
} from '../../lib/openingBook'
import { fenKey, lineAsSaved } from '../../lib/repertoire'
import { openingCardId } from '../../lib/openings'
import { loadExplorer, plyLabel } from './explorerData'
import { repLine } from './guideStore'

/** Lo que hace falta para practicar una apertura (`lib/openingBook.ts`): su estado, lo que juega la gente y tus partidas. */

/** Una línea y cómo la llevas. */
export interface LineState {
  line: GuideLine
  /** Su id en el repertorio. */
  id: string
  state: Mastery
  health: number
  /** Desde cuándo está en tu repertorio. */
  since?: number
}

export interface Practice {
  book: Book
  lines: LineState[]
  stateOf: (line: GuideLine) => Mastery
}

const START = new Chess().fen()
const sanOf = (l: RepertoireLine) => uciLineToSan(START, l.uci).join(' ')
const shortName = (l: RepertoireLine) => l.name.split(' — ').slice(1).join(' — ') || l.name

/** Los nombres de los repertorios están en español: en inglés se queda lo que se entiende. */
function lineName({ name, from, san }: GuideLine): string {
  const main = name.startsWith('Principal')
  if (getLang() === 'es') return main ? name.replace('Principal', t('Línea principal')) : name
  const moves = englishLineName(name)
  return main ? [t('Línea principal'), moves].filter(Boolean).join(': ') : (moves ?? plyLabel(from, sansOf(san)[from]))
}

/** Un repertorio del curso con las respuestas que le hayas añadido; null si no existe. */
function repGuide(id: string, mine: RepertoireLine[]): Guide | null {
  const rep = REPERTOIRES.find((r) => r.id === id)
  if (!rep) return null
  const added = mine.filter((l) => l.repId === id).map((l) => ({ id: l.id, name: shortName(l), san: sanOf(l) }))
  const saved = new Set(added.map((l) => l.san))
  const lines = rep.lines.map((l) => lineAsSaved(l, (san) => saved.has(san)))
  const have = new Set(lines.map((l) => l.san))
  const es = getLang() === 'es'
  const guide = repAsGuide({
    ...rep,
    name: es ? rep.name : (OPENINGS.find((o) => o.reps?.includes(id))?.nameEn ?? rep.name),
    idea: es ? rep.idea : '',
    lines: [...lines, ...added.filter((l) => !have.has(l.san))],
  })
  return { ...guide, lines: guide.lines.map((l) => ({ ...l, name: lineName(l) })) }
}

const repIdOf = (g: Guide) => g.repId ?? `g:${g.id}`

/** Libro de una apertura con lo que el usuario le haya añadido. */
function bookOf(guide: Guide, mine: RepertoireLine[]): Book {
  const have = new Set(guide.lines.map((l) => l.san))
  const extra = guide.repId ? [] : mine.filter((l) => l.repId === repIdOf(guide)).map(sanOf)
  return openingBook(guide, guide.start ? startsOf(guide) : startsOfRep(repIdOf(guide)), extra.filter((s) => !have.has(s)))
}

async function readPractice(guide: Guide, mine: RepertoireLine[]): Promise<Practice> {
  const ids = guide.lines.map((l) => repLine(guide, l).id)
  const cards = new Map((await db.cards.where('ref').anyOf(ids).toArray()).map((c) => [c.id, c]))
  const byId = new Map(mine.map((l) => [l.id, l]))
  const lines = guide.lines.map((line, i): LineState => {
    const plies = reviewedPlies(guide.color, line, !!guide.repId)
    const own = plies.flatMap((p) => cards.get(openingCardId(ids[i], p)) ?? [])
    return { line, id: ids[i], ...lineMastery(own, plies.length), since: byId.get(ids[i])?.addedAt }
  })
  const state = new Map(lines.map((l) => [l.line.id, l.state]))
  return { book: bookOf(guide, mine), lines, stateOf: (l) => state.get(l.id) ?? 'weak' }
}

/** Cómo llevas una guía, o un repertorio por su id. Al día aunque cambie; undefined mientras se lee y null si no existe. */
export function usePractice(source: Guide | string): Practice | null | undefined {
  const [got, setGot] = useState<{ source: Guide | string; value: Practice | null }>()
  useEffect(() => {
    const sub = liveQuery(async () => {
      const mine = await db.repertoire.toArray()
      const guide = typeof source === 'string' ? repGuide(source, mine) : source
      return guide && readPractice(guide, mine)
    }).subscribe({
      next: (value) => setGot({ source, value }),
      error: (e) => console.error('[jaque] Practicar apertura:', e),
    })
    return () => sub.unsubscribe()
  }, [source])
  return got?.source === source ? got.value : undefined
}

/** Qué juega la gente: las frecuencias de la guía o, en un repertorio, las de su nivel. */
export async function loadReplies(book: Book, stats?: GuideStats): Promise<Replies> {
  if (stats) return guideReplies(stats)
  const level = REPERTOIRES.find((r) => r.id === book.guide.repId)?.level ?? 3
  return explorerReplies(book, (await loadExplorer(level)).pos)
}

/** Las frecuencias de un repertorio, si se pueden leer (sin conexión puede que no). */
export function useReplies(book: Book | undefined): Replies | undefined {
  const [r, setR] = useState<Replies>()
  useEffect(() => {
    let live = true
    if (book) loadReplies(book).then((v) => live && setR(v), () => {})
    return () => {
      live = false
    }
  }, [book])
  return r
}

// ── Tus partidas ───────────────────────────────────────────────────────────────────────────────────────────────

/** Posiciones ya calculadas en esta sesión (jugadas → clave). */
const positions = new Map<string, string>()
const MAX_POSITIONS = 30_000
/** Milisegundos seguidos de cálculo antes de dejar respirar a la pantalla. */
const SLICE_MS = 8

/** ¿Enseña esa jugada en esa posición alguna línea del repertorio? */
function taught(lines: RepertoireLine[]): (at: string, san: string) => boolean {
  const moves = new Set<string>()
  for (const l of lines) {
    const c = new Chess()
    for (const [i, san] of uciLineToSan(START, l.uci).entries()) {
      if (guideTurn(l.color, i)) moves.add(`${fenKey(c.fen())}|${san.replace(/[+#]/g, '')}`)
      c.move(san)
    }
  }
  return (at, san) => moves.has(`${at}|${san}`)
}

export interface YourGames {
  /** Partidas en las que llegaste a la apertura. */
  reached: number
  slips: SlipGroup[]
  /** Partidas en las que pusiste una trampa de la guía, y en cuántas picaron. */
  traps: { set: number; fell: number }
}

/** Si lo que parece una salida es el cebo de una trampa de cualquiera de las guías, no lo es. */
async function baitAt(game: Parameters<typeof followBook>[1], slip: Slip): Promise<{ guide: Guide; hit: TrapHit } | null> {
  const found = await findBait(game.userColor, game.moves.slice(0, slip.ply), slip.played)
  return found && { guide: found.guide, hit: trapHit(found.trap, game.moves, slip.ply) }
}

/** Dónde te saliste de esta apertura en tus partidas; undefined mientras se mira. */
export function useYourGames(book: Book | undefined): YourGames | undefined {
  const [found, setFound] = useState<YourGames>()
  // El libro se rehace con cada repaso; las partidas solo se vuelven a mirar si cambian sus jugadas.
  const key = book && `${book.guide.id}|${book.moves.size}`
  const stable = useMemo(() => book, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!stable) return
    let live = true
    void (async () => {
      const [games, mine] = await Promise.all([db.games.toArray(), db.repertoire.where('id').startsWith(`${stable.color[0]}:`).toArray()])
      const others = taught(mine.filter((l) => l.repId !== repIdOf(stable.guide)))
      if (positions.size > MAX_POSITIONS) positions.clear()
      const slips: { game: (typeof games)[number]; slip: Slip }[] = []
      let reached = 0
      const traps = { set: 0, fell: 0 }
      let since = performance.now()
      for (const game of games) {
        const f = followBook(stable, game, others, positions)
        if (f) reached++
        const hit = f?.trap ?? (f?.slip && (await baitAt(game, f.slip))?.hit)
        if (hit) {
          traps.set++
          if (hit.fell) traps.fell++
        } else if (f?.slip) slips.push({ game, slip: f.slip })
        if (performance.now() - since < SLICE_MS) continue
        await new Promise((ok) => setTimeout(ok))
        if (!live) return
        since = performance.now()
      }
      if (live) setFound({ reached, slips: groupSlips(slips), traps })
    })().catch((e) => console.error('[jaque] Partidas de la apertura:', e))
    return () => {
      live = false
    }
  }, [stable])
  return found
}

/** Dónde te saliste en una partida de una apertura que tienes en tu repertorio, o la trampa que pusiste. */
export type GameSlip = {
  /** `g:<guía>` o el id del repertorio. */
  repId: string
  name: string
} & ({ slip: Slip; trap?: undefined } | { trap: TrapHit; slip?: undefined })

export async function slipOfGame(game: Parameters<typeof followBook>[1]): Promise<GameSlip | null> {
  const mine = await db.repertoire.where('id').startsWith(`${game.userColor[0]}:`).toArray()
  const ids = [...new Set(mine.flatMap((l) => (l.repId ? (isTrapRep(l.repId) ? l.repId.slice(0, -TRAP_REP.length) : l.repId) : [])))]
  if (!ids.length) return null
  const known = taught(mine)
  let best: { repId: string; name: string; slip: Slip } | null = null
  for (const id of ids) {
    let guide: Guide | null | undefined
    if (id.startsWith('g:')) guide = (await import('../../content/guides').then((m) => m.loadGuide(id.slice(2))).catch(() => null))?.guide
    else guide = repGuide(id, mine)
    if (!guide) continue
    const book = bookOf(guide, mine)
    const f = followBook(book, game, known, positions)
    if (f?.trap) return { repId: id, name: guide.name, trap: f.trap }
    const slip = f?.slip
    // Solo si esa línea la tienes tú; de varias aperturas, la que más lejos siguió la partida.
    const own = slip && mine.some((l) => l.id === repLine(book.guide, slip.move.line).id)
    if (slip && own && (!best || slip.ply > best.slip.ply)) best = { repId: id, name: guide.name, slip }
  }
  const bait = best && (await baitAt(game, best.slip))
  return bait ? { repId: `g:${bait.guide.id}`, name: bait.guide.name, trap: bait.hit } : best
}

/** Parte de la dirección: jugar una línea de memoria desde una media jugada. */
export const recallPart = (line: Pick<GuideLine, 'id'>, from = 0) => `m:${line.id}${from ? `@${from}` : ''}`
export const SURPRISE_PART = 'sorpresa'

export function parseRecall(part: string, lines: GuideLine[]): { line: GuideLine; from: number } | null {
  const m = /^m:(.+?)(?:@(\d+))?$/.exec(part)
  const line = m && lines.find((l) => l.id === m[1])
  if (!line) return null
  const from = Number(m[2] ?? 0)
  return { line, from: from < sansOf(line.san).length - 1 ? from : 0 }
}
