import { describe, expect, it } from 'vitest'
import { ARROW_COLOR, ARROW_MARK, reviewArrows, toBoardArrows } from './arrows'

const m = { uci: 'e2e4', bestUci: 'd2d4' }

describe('flechas de la revisión: una a la vez', () => {
  it('tras la jugada, solo la amenaza', () => {
    expect(reviewArrows(m, 'd8h4', false)).toEqual([{ kind: 'threat', uci: 'd8h4' }])
  })
  it('en «Ver la mejor», solo la buena', () => {
    expect(reviewArrows(m, 'd8h4', true)).toEqual([{ kind: 'best', uci: 'd2d4' }])
  })
  it('sin amenaza, o si ya era la mejor, ninguna', () => {
    expect(reviewArrows(m, undefined, false)).toEqual([])
    expect(reviewArrows({ ...m, bestUci: 'e2e4' }, undefined, true)).toEqual([])
  })
  it('se distinguen sin el color: cada una con su dibujo', () => {
    expect(ARROW_MARK.best).not.toBe(ARROW_MARK.threat)
    expect(ARROW_COLOR.best).not.toBe(ARROW_COLOR.threat)
    expect(toBoardArrows(reviewArrows(m, 'd8h4', false))[0]).toMatchObject({ brush: 'threat', mark: ARROW_MARK.threat })
  })
})
