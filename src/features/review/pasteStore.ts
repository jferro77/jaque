import { db, type ImportedGame } from '../../lib/db'
import { refreshGameStats } from '../../lib/gameStatsCache'
import { sameGame, type PastedGame } from '../../lib/pgnImport'
import { GAMES_EVENT } from '../account/links'
import { REVIEWS_EVENT, runAnalysis, storeReview } from './analysisQueue'

/** Partidas pegadas en PGN: guardarlas como una más, no repetirlas y quitarlas. */

/** Tus nombres: los de las cuentas conectadas y los que usaste en partidas pegadas antes. */
export async function myNames(): Promise<string[]> {
  const [links, pasted] = await Promise.all([db.links.toArray(), db.games.where('source').equals('pgn').toArray()])
  return [...links.map((l) => l.username), ...pasted.map((g) => (g.userColor === 'white' ? g.white : g.black))].filter((n) => n !== '?')
}

/** La misma partida, si ya llegó sola de una cuenta conectada. */
export async function alreadyImported(g: PastedGame): Promise<ImportedGame | undefined> {
  return db.games.filter((x) => x.source !== 'pgn' && sameGame(x, g)).first()
}

/** Guarda la partida y la analiza. Pegarla otra vez cambia el color o el tipo de rival, sin duplicarla. */
export async function savePasted(g: PastedGame, userColor: 'white' | 'black', bot: boolean): Promise<string> {
  const { botColor: _, bot: _bot, ...rest } = g
  const game: ImportedGame = { ...rest, userColor, ...(bot && { bot: true }) }
  await db.games.put(game)
  // Con el otro color, los fallos que se entrenan son los del otro bando.
  const review = await db.reviews.get(game.id)
  if (review) await storeReview(game, review)
  await refreshGameStats()
  window.dispatchEvent(new Event(GAMES_EVENT))
  if (!review) void runAnalysis([game.id])
  return game.id
}

export async function removePasted(id: string): Promise<void> {
  await db.transaction('rw', [db.games, db.reviews, db.gameEvals, db.mistakes, db.cards, db.variations], async () => {
    const mistakes = (await db.mistakes.where('gameId').equals(id).primaryKeys()) as string[]
    await db.cards.bulkDelete(mistakes.map((m) => `mistake:${m}`))
    await db.mistakes.bulkDelete(mistakes)
    await Promise.all([db.reviews.delete(id), db.gameEvals.delete(id), db.variations.delete(id), db.games.delete(id)])
  })
  await refreshGameStats()
  window.dispatchEvent(new Event(GAMES_EVENT))
  window.dispatchEvent(new Event(REVIEWS_EVENT))
}
