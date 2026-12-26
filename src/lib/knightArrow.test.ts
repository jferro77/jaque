import { describe, expect, it } from 'vitest'
import { isKnightHop, knightArrowSvg, knightPath } from './knightArrow'

describe('flecha del caballo en L', () => {
  it('reconoce los saltos de caballo y nada más', () => {
    for (const uci of ['g1f3', 'b8c6', 'e5c4', 'd4f5', 'b7d8']) expect(isKnightHop(uci), uci).toBe(true)
    for (const uci of ['e2e4', 'a1h8', 'e1g1', 'd1d7', 'f1b5']) expect(isKnightHop(uci), uci).toBe(false)
  })
  it('primero las dos casillas y luego la de lado, también con el tablero girado', () => {
    expect(knightPath('g1f3', 'white')).toEqual({ corner: [0, -2], end: [-1, -2] })
    expect(knightPath('g1f3', 'black')).toEqual({ corner: [0, 2], end: [1, 2] })
    expect(knightPath('e5c4', 'white')).toEqual({ corner: [-2, 0], end: [-2, 1] })
  })
  it('la punta queda dentro de la casilla de destino', () => {
    const svg = knightArrowSvg('g1f3', 'white', { color: '#000', lineWidth: 10 })
    // Destino: x de -100 a 0, y de -200 a -100.
    const [, x, y] = svg.match(/L(-?[\d.]+) (-?[\d.]+)L[^"]*Z/)!.map(Number)
    expect(x).toBeGreaterThan(-100)
    expect(x).toBeLessThan(0)
    expect(y).toBe(-150)
  })
})
