import { describe, expect, it } from 'vitest'
import { evalText, whiteShare } from './evalBar.ts'

describe('barra de ventaja', () => {
  it('cifra desde el bando que va mejor', () => {
    expect(evalText({ cp: 134 })).toMatch(/^\+1[,.]3$/)
    expect(evalText({ cp: -260 })).toMatch(/^\+2[,.]6$/)
    expect(evalText({ mate: -3 })).toBe('M3')
    expect(evalText({ cp: 2 })).toMatch(/^0[,.]0$/)
    expect(evalText(null)).toBe('…')
  })
  it('reparto del tablero', () => {
    expect(whiteShare(null)).toBe(0.5)
    expect(whiteShare({ cp: 0 })).toBeCloseTo(0.5)
    expect(whiteShare({ cp: 300 })).toBeGreaterThan(0.7)
    expect(whiteShare({ mate: 2 })).toBe(0.97)
    expect(whiteShare({ mate: -2 })).toBe(0.03)
  })
})
