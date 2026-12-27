import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'

vi.mock('../account/links', () => ({ GAMES_EVENT: 'jaque:games' }))
const run = vi.fn()
vi.mock('./analysisQueue', () => ({ REVIEWS_EVENT: 'jaque:reviews', runAnalysis: run, storeReview: vi.fn() }))
vi.stubGlobal('window', new EventTarget())

const { db } = await import('../../lib/db')
const { memoryRemote, sync } = await import('../../lib/sync')
const { removePasted, saveOwn, syncPasted } = await import('./pasteStore')
type ImportedGame = import('../../lib/types').ImportedGame

const game: ImportedGame = { id: 'pgn:a', source: 'pgn', hand: true, playedAt: 1, speed: '', white: 'Tú', black: 'Rival', userColor: 'white', result: '1-0', moves: ['e4', 'e5'], event: 'Open' }
/** Otro dispositivo con la misma cuenta: la base de datos vacía. */
const otherDevice = () => Promise.all(db.tables.map((t) => t.clear()))

beforeEach(async () => {
  run.mockClear()
  await otherDevice()
})

it('una partida apuntada llega a otro dispositivo, y sus correcciones y su baja también', async () => {
  const remote = memoryRemote()
  await saveOwn(game)
  expect(run).toHaveBeenCalledWith(['pgn:a'])
  await sync(remote)

  await otherDevice()
  await sync(remote)
  await syncPasted()
  expect(await db.games.toArray()).toEqual([game])

  await db.settings.put({ key: 'game:pgn:a', value: { ...game, black: 'Otro' }, updatedAt: Date.now() + 1 })
  await syncPasted()
  expect((await db.games.get('pgn:a'))?.black).toBe('Otro')

  await removePasted('pgn:a')
  await sync(remote)
  await otherDevice()
  await db.games.put(game)
  await sync(remote)
  await syncPasted()
  expect(await db.games.count()).toBe(0)
})

it('las que se guardaron antes de esto también se suben; las importadas, no', async () => {
  await db.games.bulkPut([game, { ...game, id: 'lichess:b', source: 'lichess' }])
  await syncPasted()
  expect((await db.settings.toArray()).map((s) => s.key)).toEqual(['game:pgn:a'])
})
