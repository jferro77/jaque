import { describe, expect, it } from 'vitest'
import { DEFAULT_GLICKO } from './glicko'
import { levelForPuzzleRating, levelForRating } from './levels'

describe('levelForRating', () => {
  it('asigna el nivel según el rating', () => {
    expect(levelForRating(500).id).toBe(1)
    expect(levelForRating(1200).id).toBe(3)
    expect(levelForRating(2400).id).toBe(5)
  })
})

describe('levelForPuzzleRating', () => {
  it('con el rating inicial (provisional) empieza en Iniciación', () => {
    expect(levelForPuzzleRating(DEFAULT_GLICKO).id).toBe(1)
    expect(levelForPuzzleRating({ rating: 1500, rd: 200 }).id).toBe(1)
  })
  it('con un rating ya fiable usa el rating', () => {
    expect(levelForPuzzleRating({ rating: 1000, rd: 80 }).id).toBe(2)
    expect(levelForPuzzleRating({ rating: 1700, rd: 110 }).id).toBe(4)
  })
})
