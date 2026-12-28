import { describe, expect, it } from 'vitest'
import { fenAfterSans } from './guide'
import { goodEnough, rivalSlipped, tellMove } from './offScript'

const line = (cp: number) => [{ cp, pv: ['a2a3'] }]

describe('fuera del guion', () => {
  it('vale lo que pierde poco, o lo que mantiene una ventaja clara', () => {
    expect(goodEnough(30, -30)).toBe(true)
    expect(goodEnough(30, -31)).toBe(false)
    expect(goodEnough(550, 320)).toBe(true)
    expect(goodEnough(900, 320)).toBe(false)
    expect(goodEnough(350, 250)).toBe(false)
  })
  it('solo es un error del rival si pierde bastante y te deja mejor', () => {
    expect(rivalSlipped(line(20), line(150))).toBe(true)
    expect(rivalSlipped(line(20), line(40))).toBe(false)
    expect(rivalSlipped(line(200), line(-60))).toBe(false) // iba muy bien y sigue mejor
    expect(rivalSlipped([], line(300))).toBe(false)
  })
  it('cuenta qué hace la jugada; con plan, también lo que viene', () => {
    const fen = fenAfterSans('e4 e5 Nf3 Nc6 Bc4 Bc5')
    expect(tellMove(fen, 'e1g1', [])).toMatch(/enroca/i)
    expect(tellMove(fen, 'c2c3', ['g8f6', 'd2d4', 'e5d4'], undefined, true).length).toBeGreaterThanOrEqual(tellMove(fen, 'c2c3', ['g8f6', 'd2d4', 'e5d4']).length)
    // Comer lo que acaban de comer es recuperar, no ganar.
    expect(tellMove(fenAfterSans('e4 d5 exd5'), 'd8d5', [], { san: 'exd5', uci: 'e4d5' })).not.toMatch(/gana/i)
  })
})
