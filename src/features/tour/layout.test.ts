import { describe, expect, it } from 'vitest'
import { cardAt, holeFor, scrollNeeded, type Area, type Box } from './layout'

const mobile: Area = { vw: 375, top: 50, bottom: 740, card: { w: 351, h: 220 } }
const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('tutorial: colocación', () => {
  it('tras desplazar, la tarjeta no tapa la zona ni se sale', () => {
    for (const h of [40, 300, 3000])
      for (const y of [-500, 60, 700, 2000]) {
        const box = { x: 16, y, w: 343, h }
        const moved = { ...box, y: y - scrollNeeded(box, mobile) }
        expect(scrollNeeded(moved, mobile)).toBe(0)
        const hole = holeFor(moved, mobile, false)
        const card = { ...cardAt(hole, mobile, false), ...mobile.card }
        expect(overlap(hole, card)).toBe(false)
        expect(hole.y).toBeGreaterThanOrEqual(mobile.top)
        expect(card.y + card.h).toBeLessThanOrEqual(mobile.bottom)
      }
  })

  it('si la página no puede bajar más, la tarjeta va encima', () => {
    const hole = { x: 16, y: 600, w: 343, h: 100 }
    expect(cardAt(hole, mobile, false).y + mobile.card.h).toBeLessThan(hole.y)
  })

  it('sin zona, centrada', () => {
    expect(cardAt(null, mobile, false)).toEqual({ x: 12, y: 285 })
  })
})
