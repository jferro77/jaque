import { describe, expect, it } from 'vitest'
import { DEFAULT_GLICKO, expectedScore, updateGlicko } from './glicko'

describe('glicko', () => {
  it('ejemplo de Glickman (aprox.) con un solo rival', () => {
    // Jugador 1500/200 vence a 1400/30 → sube y su RD baja
    const r = updateGlicko({ rating: 1500, rd: 200, vol: 0.06 }, 1400, 1, 30)
    expect(r.rating).toBeGreaterThan(1550)
    expect(r.rating).toBeLessThan(1600)
    expect(r.rd).toBeLessThan(200)
  })

  it('resolver sube y fallar baja', () => {
    const up = updateGlicko(DEFAULT_GLICKO, 1000, 1)
    const down = updateGlicko(DEFAULT_GLICKO, 1000, 0)
    expect(up.rating).toBeGreaterThan(1000)
    expect(down.rating).toBeLessThan(1000)
    expect(up.rating - 1000).toBeCloseTo(1000 - down.rating, 0)
  })

  it('resolver un puzzle mucho más fácil apenas suma', () => {
    const p = { rating: 1800, rd: 60, vol: 0.06 }
    const r = updateGlicko(p, 1000, 1)
    expect(r.rating - 1800).toBeLessThan(2)
  })

  it('el RD se mantiene en límites', () => {
    let p = DEFAULT_GLICKO
    for (let i = 0; i < 200; i++) p = updateGlicko(p, 1000, (i % 2) as 0 | 1)
    expect(p.rd).toBeGreaterThanOrEqual(45)
    expect(p.rd).toBeLessThanOrEqual(350)
  })

  it('expectedScore es 0,5 a igual rating', () => {
    expect(expectedScore({ rating: 1200, rd: 80, vol: 0.06 }, 1200)).toBeCloseTo(0.5)
  })
})
