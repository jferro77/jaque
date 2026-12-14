import { describe, expect, it } from 'vitest'
import { familyOf, headToHead, MIN_TREND_GAMES, scoutReport, scoutTips } from './scout'
import type { ImportedGame } from './types'

let n = 0
function g(color: 'white' | 'black', moves: string[], result: ImportedGame['result'], opening?: string, rating = 1500): ImportedGame {
  n++
  return { id: `g${n}`, source: 'lichess', playedAt: n, speed: 'blitz', white: color === 'white' ? 'rival' : 'otro', black: color === 'black' ? 'rival' : 'otro', whiteRating: rating, blackRating: rating, userColor: color, result, opening, moves }
}

describe('scoutReport', () => {
  const games = [
    g('white', ['e4', 'e5'], '1-0', 'Italian Game: Giuoco Piano'),
    g('white', ['e4', 'c5'], '0-1', 'Sicilian Defense: Najdorf'),
    g('white', ['e4', 'e5'], '1/2-1/2', 'Italian Game'),
    g('white', ['d4', 'd5'], '1-0', "Queen's Gambit"),
    g('black', ['e4', 'c6'], '0-1', 'Caro-Kann Defense', 1600),
    g('black', ['d4', 'Nf6'], '1-0', "Indian Defense"),
    g('black', ['e4'], '1-0'),
  ]
  const r = scoutReport(games)

  it('aperturas por color con su puntuación', () => {
    expect(r.games).toBe(6)
    expect(r.white[0]).toEqual({ name: 'Apertura Italiana', games: 2, score: 75 })
    expect(r.black.map((o) => o.name)).toEqual(['Defensa Caro-Kann', 'Defensa India'])
  })

  it('primeras jugadas y respuestas a 1.e4 / 1.d4', () => {
    expect(r.firstMoves).toEqual([
      { san: 'e4', games: 3, pct: 75 },
      { san: 'd4', games: 1, pct: 25 },
    ])
    expect(r.vsE4).toEqual([{ san: 'c6', games: 1, pct: 100 }])
    expect(r.vsD4[0].san).toBe('Nf6')
  })

  it('puntuación total y rating más reciente', () => {
    expect(r.score).toBe(58)
    expect(r.rating).toBe(1500)
  })
})

describe('scoutTips (JQ-006)', () => {
  const many = (k: number, color: 'white' | 'black', mv: string[], res: ImportedGame['result'], op?: string) =>
    Array.from({ length: k }, () => g(color, mv, res, op))
  it('no afirma tendencias con menos de MIN_TREND_GAMES partidas con ese color', () => {
    const few = scoutReport([...many(MIN_TREND_GAMES - 1, 'white', ['e4', 'e5'], '0-1', 'Italian Game')])
    expect(few.firstMoves[0].pct).toBe(100)
    expect(scoutTips(few)).toEqual([])
  })
  it('con suficientes partidas sí da la jugada habitual y la apertura floja', () => {
    const r = scoutReport([
      ...many(MIN_TREND_GAMES, 'white', ['e4', 'e5'], '0-1', 'Italian Game'),
      ...many(MIN_TREND_GAMES, 'black', ['e4', 'c6'], '1-0', 'Caro-Kann Defense'),
    ])
    const tips = scoutTips(r)
    expect(tips).toHaveLength(3)
    expect(tips[0]).toMatch(/casi siempre abre 1\.e4 \(100 %\)/)
    expect(tips[1]).toMatch(/Caro-Kann/)
  })
})

describe('headToHead', () => {
  it('tus partidas contra ese rival, sin distinguir mayúsculas', () => {
    const mine: ImportedGame[] = [
      { ...g('white', ['e4'], '1-0'), white: 'yo', black: 'Rival' },
      { ...g('black', ['e4'], '1-0'), white: 'RIVAL', black: 'yo' },
      { ...g('white', ['e4'], '1-0'), white: 'yo', black: 'otro' },
    ]
    const h = headToHead(mine, 'rival')
    expect([h.games.length, h.wins, h.losses]).toEqual([2, 1, 1])
  })
})

describe('familyOf', () => {
  it('agrupa los nombres largos de Chess.com y respeta los de Lichess', () => {
    expect(familyOf('Four Knights Game Glek Variation')).toBe('Four Knights Game')
    expect(familyOf('Pirc Defense Modern Defense Geller System')).toBe('Pirc Defense')
    expect(familyOf('Sicilian Defense: Najdorf Variation')).toBe('Sicilian Defense')
    expect(familyOf('Ruy Lopez')).toBe('Ruy Lopez')
    expect(familyOf(undefined)).toBeNull()
  })
})
