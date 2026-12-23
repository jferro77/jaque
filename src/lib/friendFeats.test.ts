import { describe, expect, it } from 'vitest'
import { eloFeat, levelFeats, SETTLE_GAMES, siteEloFeats } from './friendFeats'
import type { LinkedAccount } from './db'
import { eloOf, featsOf, groupFeed, newsOf, type FriendFeat } from './friendFeed'
import type { ImportedGame } from './types'

const cards = [
  { user_id: 'me', name: 'Yo' },
  { user_id: 'a', name: 'Ana' },
]
const feat = (user_id: string, kind: FriendFeat['kind'], value: string, at: string): FriendFeat => ({ user_id, kind, value, at, created_at: at })

describe('logros en el tablón', () => {
  it('niveles: fecha en la que se llegó, sin lo anterior a `since`', () => {
    // Nivel 2 a los 100 XP, 3 a los 225, 4 a los 375.
    const events = [{ at: 30, amount: 200 }, { at: 10, amount: 90 }, { at: 20, amount: 20 }, { at: 40, amount: 70 }]
    expect(levelFeats(events, 0).map((f) => [f.value, f.at])).toEqual([['2', 20], ['3', 30], ['4', 40]])
    expect(levelFeats(events, 25).map((f) => f.value)).toEqual(['3', '4'])
  })
  it('Elo: cada 50 puntos y solo si supera lo ya anunciado', () => {
    expect(eloFeat(1249, [], 1)).toMatchObject({ value: 'jaque:1200' })
    expect(eloFeat(1249, [1200], 1)).toBeNull()
    expect(eloFeat(1180, [1200, 1100], 1)).toBeNull()
    expect(eloFeat(1251, [1200], 1)).toMatchObject({ value: 'jaque:1250' })
  })
  it('Elo de Lichess y Chess.com: marcas superadas, por ritmo y con su fecha', () => {
    const g = (playedAt: number, elo: number, speed = 'blitz', source: ImportedGame['source'] = 'lichess', userColor: 'white' | 'black' = 'white') =>
      ({ playedAt, speed, source, userColor, whiteRating: userColor === 'white' ? elo : 9, blackRating: userColor === 'black' ? elo : 9 }) as ImportedGame
    // Una cuenta nueva: diez partidas a saltos, que no cuentan.
    const wild = (speed: string, source: ImportedGame['source']) => Array.from({ length: SETTLE_GAMES }, (_, i) => g(i / 100, i % 2 ? 1739 : 1200, speed, source))
    const games = [...wild('blitz', 'lichess'), ...wild('rapid', 'chesscom'), g(1, 1500, 'bullet'), g(2, 1600, 'bullet'), g(50, 1405), g(10, 1340), g(20, 1355, 'blitz', 'lichess', 'black'), g(30, 1320), g(40, 1360), g(10, 800, 'rapid', 'chesscom'), g(20, 990, 'rapid', 'jaque')]
    const links = [
      { id: 'chesscom', username: 'x', updatedAt: 60, ratings: { rapid: { rating: 852, games: 9 }, bullet: { rating: 1900, games: 1 } } },
    ] as unknown as LinkedAccount[]
    const of = (since: number) => siteEloFeats(games, links, since).map((f) => [f.value, f.at])
    expect(of(0)).toEqual([['lichess:blitz:1350', 20], ['lichess:blitz:1400', 50], ['chesscom:rapid:850', 60]])
    expect(of(45)).toEqual([['lichess:blitz:1400', 50], ['chesscom:rapid:850', 60]])
  })
  it('lee las marcas y descarta las inventadas', () => {
    expect(eloOf('lichess:blitz:1400')).toEqual({ site: 'lichess', speed: 'blitz', elo: 1400 })
    expect(eloOf('jaque:1250')).toEqual({ site: 'jaque', elo: 1250 })
    for (const v of ['1400', 'jaque:blitz:1400', 'lichess:1400', 'otra:blitz:1400', 'lichess:raro:1400', 'lichess:blitz:NaN']) expect(eloOf(v)).toBeNull()
  })
  it('tarjetas: logros del día juntos; de nivel y Elo, lo más alto por web y ritmo; fuera lo desconocido', () => {
    const at = '2026-12-22T11:00:00Z'
    const items = featsOf(
      [
        feat('a', 'level', '5', '2026-12-22T10:00:00Z'),
        feat('a', 'level', '6', at),
        feat('a', 'achievement', 'puzzles-1', at),
        feat('a', 'achievement', 'streak-1', '2026-12-22T10:30:00Z'),
        feat('me', 'elo', 'lichess:blitz:1400', '2026-12-22T09:00:00Z'),
        feat('me', 'elo', 'lichess:blitz:1350', '2026-12-22T08:00:00Z'),
        feat('me', 'elo', 'chesscom:blitz:1100', '2026-12-22T07:00:00Z'),
        feat('a', 'achievement', 'inventado', at),
        feat('a', 'elo', '1300', at),
        feat('z', 'elo', 'jaque:1300', at),
      ],
      cards,
      'me',
    )
    expect(groupFeed(items).map((g) => [g.name, g.kind, g.items.map((i) => i.kind !== 'brilliant' && i.value)])).toEqual([
      ['Ana', 'level', ['6']],
      ['Ana', 'achievement', ['puzzles-1', 'streak-1']],
      ['Yo', 'elo', ['lichess:blitz:1400']],
      ['Yo', 'elo', ['chesscom:blitz:1100']],
    ])
    expect(newsOf(items, Date.parse('2026-12-23T00:00:00Z'))).toMatchObject({ one: { name: 'Ana' }, count: 3, brilliants: false })
  })
})
