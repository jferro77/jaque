import { describe, expect, it } from 'vitest'
import { gameStats, outcomeOf, periodSummary, type GameItem } from './highlights'
import type { GameReview, MoveClass, PlayerSummary } from './review'
import type { ImportedGame } from './types'

const NOW = Date.parse('2026-12-11T12:00:00Z')
const DAY = 86_400_000

function game(id: string, daysAgo: number, result: ImportedGame['result'], oppRating = 1500): ImportedGame {
  return { id, source: 'lichess', playedAt: NOW - daysAgo * DAY, speed: 'blitz', white: 'yo', black: 'rival', blackRating: oppRating, userColor: 'white', result, moves: [] }
}
function side(accuracy: number, brilliant = 0, performance = 1500): PlayerSummary {
  const counts = { brilliant } as Record<MoveClass, number>
  return { accuracy, performance, counts }
}
function item(g: ImportedGame, mine?: PlayerSummary): GameItem {
  return { game: g, review: mine ? ({ gameId: g.id, white: mine, black: side(50) } as GameReview) : undefined }
}

const items: GameItem[] = [
  item(game('a', 1, '1-0', 1400), side(92, 0, 1800)),
  item(game('b', 3, '0-1'), side(70, 2, 1200)),
  item(game('c', 20, '1-0', 1900), side(85, 1, 1600)),
  item(game('d', 200, '1-0', 2100), side(97, 3, 2200)),
  item(game('e', 2, '1/2-1/2')),
]

describe('periodSummary', () => {
  it('semana: solo las de los últimos 7 días', () => {
    const s = periodSummary(items, 'week', NOW)
    expect([s.games, s.wins, s.draws, s.losses, s.analyzed]).toEqual([3, 1, 1, 1, 2])
    expect(s.accuracy).toBe(81)
    expect(s.bestAccuracy?.item.game.id).toBe('a')
    expect(s.mostBrilliants?.item.game.id).toBe('b')
    expect(s.bestPerformance?.item.game.id).toBe('a')
    expect(s.bestWin?.item.game.id).toBe('a')
  })

  it('mes y siempre amplían el periodo', () => {
    expect(periodSummary(items, 'month', NOW).bestWin?.value).toBe(1900)
    const all = periodSummary(items, 'all', NOW)
    expect(all.bestAccuracy?.item.game.id).toBe('d')
    expect(all.mostBrilliants?.value).toBe(3)
  })

  it('sin brillantes no hay «más brillantes»; racha de victorias', () => {
    const s = periodSummary([item(game('x', 1, '1-0'), side(80)), item(game('y', 2, '1-0'), side(80))], 'week', NOW)
    expect(s.mostBrilliants).toBeUndefined()
    expect(s.winStreak).toBe(2)
  })

  it('resultado desde el punto de vista del jugador', () => {
    expect(outcomeOf({ ...game('z', 0, '0-1'), userColor: 'black' })).toBe('win')
    expect(outcomeOf(game('z', 0, '*'))).toBe('unknown')
  })
})

describe('gameStats', () => {
  it('estadísticas para los logros', () => {
    const won = { ...game('w', 1, '1-0', 1800), whiteRating: 1500 }
    expect(gameStats([item(won, side(91.7, 2)), item(game('l', 1, '0-1', 2000), side(60, 1)), item(game('n', 1, '1-0'))])).toEqual({
      gamesAnalyzed: 2,
      bestGameAccuracy: 91,
      brilliantsTotal: 3,
      bestUpset: 300,
    })
  })
})
