import { describe, expect, it } from 'vitest'
import { levelForRating } from './levels'

describe('levelForRating', () => {
  it('asigna el nivel según el rating', () => {
    expect(levelForRating(500).id).toBe(1)
    expect(levelForRating(1200).id).toBe(3)
    expect(levelForRating(2400).id).toBe(5)
  })
})
