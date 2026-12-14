import { describe, expect, it } from 'vitest'
import type { LinkedAccount } from './db'
import { DEFAULT_GLICKO } from './glicko'
import { CHESSCOM_TACTICS_OFFSET, estimateStrength, SEED_RD, seedPuzzleRating, strengthHistory, trimmedMean } from './strength'

const chesscom = (rating: number, games: number): LinkedAccount => ({ id: 'chesscom', username: 'yo', ratings: { rapid: { rating, games } }, updatedAt: 0 })
const lichess = (rating: number, games: number): LinkedAccount => ({ id: 'lichess', username: 'yo', ratings: { blitz: { rating, games } }, updatedAt: 0 })
const games = (perfs: number[]) => perfs.map((performance, i) => ({ performance, playedAt: 1000 - i }))

describe('estimateStrength', () => {
  it('sin datos (o solo puzzles provisionales) no estima nada', () => {
    expect(estimateStrength({ links: [], games: [] })).toBeNull()
    expect(estimateStrength({ links: [], games: [], puzzle: DEFAULT_GLICKO })).toBeNull()
  })

  it('una cuenta: su rating en la escala de la app (Lichess −300)', () => {
    const s = estimateStrength({ links: [lichess(1700, 50)], games: [] })!
    expect(s.rating).toBe(1400)
    expect(s.level.id).toBe(3)
    expect(s.fromGames).toBe(true)
    expect(s.parts[0].detail).toContain('1700')
  })

  it('combina cuenta y partidas analizadas según su peso', () => {
    // Cuenta peso 3 (≥ 30 partidas) a 1200; 20 partidas (peso 3) a 1600 → 1400.
    const s = estimateStrength({ links: [chesscom(1200, 40)], games: games(Array(20).fill(1600)) })!
    expect(s.rating).toBe(1400)
    expect(s.confidence).toBe('alta')
  })

  it('pocas partidas pesan poco; el puzzle solo cuenta si es fiable', () => {
    const s = estimateStrength({ links: [], games: games([1000, 1000]), puzzle: { rating: 1600, rd: 60, vol: 0.06 } })!
    // partidas: peso 0,3 a 1000; puzzles: peso 1 a 1600 → ≈ 1460
    expect(s.rating).toBe(1460)
    expect(s.confidence).toBe('baja')
  })

  it('la prueba de nivel cuenta mientras el rating de puzzles es provisional (A-02)', () => {
    const seeded = { rating: 1214, rd: SEED_RD, vol: 0.06 }
    const s = estimateStrength({ links: [], games: [], puzzle: seeded, placement: { rating: 1014 } })!
    expect(s.rating).toBe(1010)
    expect(s.parts.map((p) => p.kind)).toEqual(['placement'])
    expect(s.fromGames).toBe(false)
    expect(s.confidence).toBe('baja')
    // Con el rating de puzzles ya fiable, la prueba deja de contar (lo sembró ella).
    const later = estimateStrength({ links: [], games: [], puzzle: { rating: 1400, rd: 80, vol: 0.06 }, placement: { rating: 1014 } })!
    expect(later.parts.map((p) => p.kind)).toEqual(['puzzles'])
  })

  it('tendencia: últimas partidas frente a las anteriores', () => {
    const s = estimateStrength({ links: [], games: games([...Array(5).fill(1500), ...Array(5).fill(1300)]) })!
    expect(s.trend).toBe(200)
    expect(estimateStrength({ links: [], games: games([1500]) })!.trend).toBeNull()
  })
})

describe('trimmedMean', () => {
  it('quita los extremos con 5 o más valores', () => {
    expect(trimmedMean([1, 2, 3])).toBe(2)
    expect(trimmedMean([0, 10, 10, 10, 10, 10, 10, 10, 10, 1000])).toBe(10)
  })
})

describe('strengthHistory', () => {
  it('media móvil desde la tercera partida, en orden cronológico', () => {
    const h = strengthHistory([
      { performance: 1300, playedAt: 3 },
      { performance: 1000, playedAt: 1 },
      { performance: 1100, playedAt: 2 },
      { performance: 1600, playedAt: 4 },
    ], 3)
    expect(h).toEqual([
      { at: 3, rating: 1130, games: 3 },
      { at: 4, rating: 1330, games: 3 },
    ])
  })

  it('sin cuentas, el último punto coincide con el nivel estimado', () => {
    const perfs = games([1500, 1320, 1710, 1400, 1650, 1250, 1580, 1490, 1900, 1360, 1440, 1530, 1610, 1380, 1470, 1560, 1290, 1700, 1420, 1510, 1800, 1100])
    const h = strengthHistory(perfs)
    expect(h.at(-1)!.rating).toBe(estimateStrength({ links: [], games: perfs })!.rating)
  })
})

describe('seedPuzzleRating', () => {
  const base = { links: [], puzzleOffset: 200 }
  it('usa el rating de puzzles de Lichess antes que nada', () => {
    const s = seedPuzzleRating({
      ...base,
      links: [
        { id: 'chesscom', ratings: { puzzle: { rating: 2096 } } },
        { id: 'lichess', ratings: { puzzle: { rating: 1850 } } },
      ],
      gamesRating: 1900,
    })
    expect(s).toEqual({ rating: 1850, rd: SEED_RD, vol: 0.06 })
  })
  it('rebaja la táctica de Chess.com', () => {
    expect(seedPuzzleRating({ ...base, links: [{ id: 'chesscom', ratings: { puzzle: { rating: 2096 } } }] })?.rating).toBe(2096 - CHESSCOM_TACTICS_OFFSET)
  })
  it('sin puzzles externos usa las partidas, el test o el nivel elegido', () => {
    expect(seedPuzzleRating({ ...base, gamesRating: 1880 })?.rating).toBe(2080)
    expect(seedPuzzleRating({ ...base, placementRating: 1000 })?.rating).toBe(1200)
    expect(seedPuzzleRating({ ...base, levelRange: { min: 2000, max: Infinity } })?.rating).toBe(2400)
  })
  it('sin datos devuelve null', () => {
    expect(seedPuzzleRating(base)).toBeNull()
  })
})
