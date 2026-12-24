import { describe, expect, it } from 'vitest'
import { ARROW_COLOR, ARROW_MARK, reviewArrows, toBoardArrows } from './arrows'

const m = { uci: 'e2e4', bestUci: 'd2d4', cls: 'mistake' as const }

describe('flechas de la revisión', () => {
  it('tu jugada, la amenaza y la mejor', () => {
    expect(reviewArrows(m, 'd8h4', false)).toEqual([
      { kind: 'played', uci: 'e2e4' },
      { kind: 'threat', uci: 'd8h4' },
      { kind: 'best', uci: 'd2d4' },
    ])
  })
  it('en la posición de antes no hay amenaza todavía', () => {
    expect(reviewArrows(m, 'd8h4', true).map((a) => a.kind)).toEqual(['played', 'best'])
  })
  it('nada que comparar: ninguna flecha', () => {
    expect(reviewArrows({ ...m, bestUci: 'e2e4', cls: 'best' }, undefined, false)).toEqual([])
    expect(reviewArrows({ ...m, cls: 'book' }, undefined, false)).toEqual([])
  })
  it('se distinguen sin el color: cada una con su dibujo', () => {
    expect(new Set(Object.values(ARROW_MARK)).size).toBe(3)
    expect(new Set(Object.values(ARROW_COLOR)).size).toBe(3)
    expect(toBoardArrows(reviewArrows(m, 'd8h4', false)).map((a) => a.brush)).toEqual(['played', 'threat', 'best'])
  })
})
