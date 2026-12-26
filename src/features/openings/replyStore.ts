import { Chess } from '../../lib/chessjs'
import { playUci, sanLineToUci, type Color } from '../../lib/chess'
import { db, type ImportedGame, type JaqueDB } from '../../lib/db'
import { countReplies, rivalReplies, type ReplyRecord } from '../../lib/deviations'
import { lineId, lineSteps, localSan } from '../../lib/openings'

/** Medias jugadas de cada partida que se miran (como las desviaciones propias). */
const PLIES = 30

/** Suma a `repReplies` lo que te jugó el rival en estas partidas mientras seguían tu repertorio (NEW-009). */
export async function recordReplies(games: ImportedGame[], d: JaqueDB = db): Promise<void> {
  const lines = await d.repertoire.toArray()
  if (!lines.length || !games.length) return
  const existing = new Map((await d.repReplies.toArray()).map((r): [string, ReplyRecord] => [r.id, r]))
  const changed = new Map<string, ReplyRecord>()
  for (const g of games) {
    if (g.startFen) continue
    try {
      const uci = sanLineToUci(new Chess().fen(), g.moves.slice(0, PLIES))
      for (const r of countReplies(existing, g.id, rivalReplies(uci, g.userColor, lines), g.playedAt)) changed.set(r.id, r)
    } catch {
      /* partida con jugadas raras: se ignora */
    }
  }
  if (changed.size) await d.repReplies.bulkPut([...changed.values()])
}

const BACKFILL_KEY = 'jaque:rep-replies-v1'

/** Una vez por dispositivo: cuenta las partidas ya analizadas antes de NEW-009. */
export async function backfillReplies(): Promise<void> {
  try {
    if (localStorage.getItem(BACKFILL_KEY)) return
  } catch {
    return
  }
  const ids = new Set((await db.reviews.toCollection().primaryKeys()) as string[])
  if (!(await db.repertoire.count())) return // sin repertorio no hay nada que contar todavía
  const games = (await db.games.toArray()).filter((g) => ids.has(g.id))
  await recordReplies(games)
  localStorage.setItem(BACKFILL_KEY, '1')
}

/** Guarda una línea en el repertorio (flujo de «Añadir una línea», también para responder a un hueco). */
export async function addRepertoireLine(l: { name: string; eco: string; color: Color; uci: string[]; repId?: string }): Promise<string> {
  const id = lineId(l.color, l.uci)
  await db.repertoire.put({ id, name: l.name, eco: l.eco, color: l.color, uci: l.uci, addedAt: Date.now(), ...(l.repId ? { repId: l.repId } : {}) })
  return id
}

export function fenOf(uci: string[]): string {
  const c = new Chess()
  for (const u of uci) playUci(c, u)
  return c.fen()
}

/** «2.c3» / «1…c5»: la última jugada de la línea, con su número. */
export function lastMoveLabel(uci: string[], color: Color): string {
  const steps = lineSteps(uci, color)
  const i = steps.length - 1
  return `${Math.floor(i / 2) + 1}${i % 2 === 0 ? '.' : '…'}${localSan(steps[i].san)}`
}

