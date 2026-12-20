import { describe, expect, it } from 'vitest'
import { daySummary } from './daySummary'
import { newSrsCard, Rating, reviewCard } from './srs'
import type { XpEvent } from './xp'

const DAY = new Date(2026, 0, 2).getTime()
const ev = (source: XpEvent['source'], ref?: string): XpEvent => ({ id: Math.random().toString(), at: DAY + 1000, day: '2026-01-02', source, amount: 5, ref })

describe('resumen del día (MEJ-007)', () => {
  it('cuenta rating, errores corregidos, líneas nuevas y lecciones', () => {
    const attempts = [
      { puzzleId: 'a', puzzleRating: 900, solved: true, ratingAfter: 1000, at: DAY - 5000 },
      { puzzleId: 'b', puzzleRating: 900, solved: true, ratingAfter: 1008, at: DAY + 100 },
      { puzzleId: 'c', puzzleRating: 900, solved: true, ratingAfter: 1014, at: DAY + 200 },
    ]
    const now = new Date(DAY + 3000)
    const fresh = reviewCard(newSrsCard('opening', 'opening:l1#1', 'l1', now), Rating.Good, now)
    const old = reviewCard(reviewCard(newSrsCard('opening', 'opening:l2#1', 'l2', new Date(DAY - 9e7)), Rating.Good, new Date(DAY - 9e7)), Rating.Good, now)
    const s = daySummary(attempts, [ev('puzzle'), ev('mistake', 'g#3:ok'), ev('mistake', 'g#5:ko'), ev('lesson')], [fresh, old], DAY)
    expect(s).toEqual({ rating: 14, puzzles: 1, mistakes: 1, lines: 1, lessons: 1 })
  })
  it('sin puzzles anteriores no inventa el cambio de rating', () => {
    expect(daySummary([{ puzzleId: 'a', puzzleRating: 900, solved: true, ratingAfter: 1010, at: DAY + 1 }], [], [], DAY).rating).toBeNull()
  })
})
