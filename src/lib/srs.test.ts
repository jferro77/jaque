import { describe, expect, it } from 'vitest'
import { gradeFromResult, isDue, newSrsCard, Rating, reviewCard, reviveCard } from './srs'

const t0 = new Date('2026-01-01T10:00:00Z')

describe('srs', () => {
  it('una tarjeta nueva está pendiente', () => {
    const c = newSrsCard('puzzle', 'puzzle:1', '1', t0)
    expect(isDue(c, t0)).toBe(true)
  })

  it('Good aplaza más que Again', () => {
    const c = newSrsCard('opening', 'o:1', 'l', t0)
    const good = reviewCard(c, Rating.Good, t0)
    const again = reviewCard(c, Rating.Again, t0)
    expect(good.due).toBeGreaterThan(again.due)
    expect(isDue(good, t0)).toBe(false)
  })

  it('los intervalos crecen con aciertos repetidos', () => {
    let c = newSrsCard('opening', 'o:1', 'l', t0)
    let now = t0
    const gaps: number[] = []
    for (let i = 0; i < 4; i++) {
      c = reviewCard(c, Rating.Good, now)
      gaps.push(c.due - now.getTime())
      now = new Date(c.due)
    }
    expect(gaps[3]).toBeGreaterThan(gaps[1])
  })

  it('gradeFromResult', () => {
    expect(gradeFromResult({ correct: false })).toBe(Rating.Again)
    expect(gradeFromResult({ correct: true, hinted: true })).toBe(Rating.Hard)
    expect(gradeFromResult({ correct: true, ms: 3000 })).toBe(Rating.Easy)
    expect(gradeFromResult({ correct: true, ms: 20000 })).toBe(Rating.Good)
  })

  it('revive fechas tras JSON', () => {
    const c = reviewCard(newSrsCard('puzzle', 'p', 'p', t0), Rating.Good, t0)
    const back = reviveCard(JSON.parse(JSON.stringify(c)))
    expect(back.card.due).toBeInstanceOf(Date)
    expect(reviewCard(back, Rating.Good, new Date(back.due)).due).toBeGreaterThan(back.due)
  })
})
