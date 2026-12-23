import { describe, expect, it } from 'vitest'
import { fromFriendGame, replay, toFriendGame } from './friendGames'
import type { MoveClass, PlayerSummary } from './review'
import type { ImportedGame } from './types'

const game: ImportedGame = { id: 'lichess:x', source: 'lichess', playedAt: 1_700_000_000_000, speed: 'blitz', white: 'ana', black: 'rival', whiteRating: 1500, userColor: 'white', result: '1-0', opening: 'Italian Game', moves: ['e4', 'e5', 'Nf3'] }
const side = (accuracy: number) => ({ accuracy }) as PlayerSummary

describe('partidas de amigos', () => {
  it('ida y vuelta: jugadas, notas y resumen de cada bando', () => {
    const classes: MoveClass[] = ['book', 'blunder', 'brilliant']
    const row = toFriendGame('u', 'k', game, { moves: classes.map((cls) => ({ cls })), white: side(91.4), black: side(40) })!
    expect(JSON.stringify(row)).not.toContain('lichess:x')
    const back = fromFriendGame(row)
    expect(back.game).toEqual({ ...game, id: 'friend:k', blackRating: undefined })
    expect(back.review?.classes).toEqual(classes)
    expect(back.review?.white).toMatchObject({ accuracy: 91, counts: { brilliant: 1, blunder: 0 } })
    expect(back.review?.black.counts.blunder).toBe(1)
  })
  it('sin analizar no hay resumen; vacías o larguísimas no se publican', () => {
    expect(fromFriendGame(toFriendGame('u', 'k', game)!).review).toBeUndefined()
    expect(toFriendGame('u', 'k', { ...game, moves: [] })).toBeNull()
    expect(toFriendGame('u', 'k', { ...game, moves: Array(1001).fill('e4') })).toBeNull()
  })
  it('la repetición se corta en la primera jugada imposible', () => {
    expect(replay(['e4', 'e5', 'Ke3', 'd4']).map((p) => p.uci)).toEqual([undefined, 'e2e4', 'e7e5'])
  })
})
