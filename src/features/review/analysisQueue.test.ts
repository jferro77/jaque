import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { db } from '../../lib/db'
import { REVIEW_VERSION, type GameReview } from '../../lib/review'
import type { ImportedGame } from '../../lib/types'
import { pendingGames } from './analysisQueue'

it('actualizar la app no repite lo analizado: un análisis de otra versión también vale', async () => {
  const game = (id: string, playedAt: number): ImportedGame => ({ id, source: 'lichess', playedAt, speed: 'blitz', white: 'a', black: 'b', userColor: 'white', result: '1-0', moves: ['e4'] })
  await db.games.bulkPut([game('vieja', 1), game('actual', 2), game('nueva', 3)])
  await db.reviews.bulkPut([{ gameId: 'vieja', version: REVIEW_VERSION - 1 } as GameReview, { gameId: 'actual', version: REVIEW_VERSION } as GameReview])
  expect((await pendingGames(20)).map((g) => g.id)).toEqual(['nueva'])
})
