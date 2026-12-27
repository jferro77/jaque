import { db, setSetting, type ImportedGame } from '../../lib/db'
import { refreshGameStats } from '../../lib/gameStatsCache'
import { sameGame, type PastedGame } from '../../lib/pgnImport'
import { stableStringify } from '../../lib/syncSpecs'
import { GAMES_EVENT } from '../account/links'
import { REVIEWS_EVENT, runAnalysis, storeReview } from './analysisQueue'

/**
 * Partidas pegadas en PGN o apuntadas a mano: guardarlas como una más, no repetirlas y quitarlas. No se pueden volver a
 * descargar de ningún sitio, así que cada una va también en su ajuste (`game:<id>`), que se sincroniza entre dispositivos.
 */
const KEY = 'game:'

/** Tus nombres: los de las cuentas conectadas y los que usaste en partidas pegadas antes. */
export async function myNames(): Promise<string[]> {
  const [links, pasted] = await Promise.all([db.links.toArray(), db.games.where('source').equals('pgn').toArray()])
  return [...links.map((l) => l.username), ...pasted.filter((g) => !g.hand).map((g) => (g.userColor === 'white' ? g.white : g.black))].filter((n) => n !== '?')
}

/** La misma partida, si ya llegó sola de una cuenta conectada. */
export async function alreadyImported(g: PastedGame): Promise<ImportedGame | undefined> {
  return db.games.filter((x) => x.source !== 'pgn' && sameGame(x, g)).first()
}

/** Guarda la partida y la analiza. Pegarla otra vez cambia el color o el tipo de rival, sin duplicarla. */
export function savePasted(g: PastedGame, userColor: 'white' | 'black', bot: boolean): Promise<string> {
  const { botColor: _, bot: _bot, ...rest } = g
  return saveOwn({ ...rest, userColor, ...(bot && { bot: true }) })
}

/** Guarda una partida tuya (nueva o corregida) y la analiza si hace falta. */
export async function saveOwn(game: ImportedGame): Promise<string> {
  await db.transaction('rw', [db.games, db.settings, db.syncMeta], async () => {
    await db.games.put(game)
    await setSetting(KEY + game.id, game)
  })
  const reviewed = await refreshReview(game)
  await refreshGameStats()
  window.dispatchEvent(new Event(GAMES_EVENT))
  if (!reviewed) void runAnalysis([game.id])
  return game.id
}

/** Con el otro color, los fallos que se entrenan son los del otro bando. */
async function refreshReview(game: ImportedGame): Promise<boolean> {
  const review = await db.reviews.get(game.id)
  if (review) await storeReview(game, review)
  return !!review
}

async function wipe(id: string): Promise<void> {
  await db.transaction('rw', [db.games, db.reviews, db.gameEvals, db.mistakes, db.cards, db.variations, db.syncMeta], async () => {
    const mistakes = (await db.mistakes.where('gameId').equals(id).primaryKeys()) as string[]
    await db.cards.bulkDelete(mistakes.map((m) => `mistake:${m}`))
    await db.mistakes.bulkDelete(mistakes)
    await Promise.all([db.reviews.delete(id), db.gameEvals.delete(id), db.variations.delete(id), db.games.delete(id)])
  })
}

async function changed() {
  await refreshGameStats()
  window.dispatchEvent(new Event(GAMES_EVENT))
  window.dispatchEvent(new Event(REVIEWS_EVENT))
}

export async function removePasted(id: string): Promise<void> {
  // Vacío en vez de borrado: así la baja llega también a los demás dispositivos.
  await setSetting(KEY + id, null)
  await wipe(id)
  await changed()
}

/** Pone al día las partidas de este dispositivo con las de los demás, y apunta las que se guardaron antes de sincronizarse. */
export async function syncPasted(): Promise<void> {
  const rows = await db.settings.where('key').startsWith(KEY).toArray()
  const local = new Map((await db.games.where('source').equals('pgn').toArray()).map((g) => [g.id, g]))
  let news = false
  for (const row of rows) {
    const id = row.key.slice(KEY.length)
    const had = local.get(id)
    const game = row.value as ImportedGame | null
    local.delete(id)
    if (!game) {
      if (!had) continue
      await wipe(id)
    } else {
      if (had && stableStringify(had) === stableStringify(game)) continue
      await db.games.put(game)
      await refreshReview(game)
    }
    news = true
  }
  for (const g of local.values()) if (!(await db.settings.get(KEY + g.id))) await setSetting(KEY + g.id, g)
  if (news) await changed()
}
