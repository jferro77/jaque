import { describe, expect, it } from 'vitest'
import { correctIdea, explainWrong } from './whyWrong'

describe('explainWrong (A-03)', () => {
  it('sin motor ve el mate en una que permite la jugada', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3'
    const r = explainWrong({ fen, wrong: 'g8f6', correct: ['g7g6'] })
    expect(r.refutation).toMatch(/Tras Cf6, el rival da mate: 4\. Dxf7#/)
    expect(r.idea).toBe('La buena era g6.')
  })

  it('sin motor ve la pieza que se queda sin defensa', () => {
    const r = explainWrong({ fen: '4k3/8/8/3q4/8/8/8/4K2R w - - 0 1', wrong: 'h1h5' })
    expect(r.refutation).toBe('Tras Th5, tu torre de h5 se queda sin defensa.')
  })

  it('con la línea del motor nombra la captura', () => {
    const r = explainWrong({ fen: '4k3/8/8/3q4/8/8/8/4K2R w - - 0 1', wrong: 'h1h5', reply: { cp: 900, pv: ['d5h5'] } })
    expect(r.refutation).toBe('Tras Th5, tu torre de h5 se queda sin defensa: 1… Dxh5 la captura.')
  })

  it('con el motor, el mate del rival', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3'
    const r = explainWrong({ fen, wrong: 'g8f6', reply: { mate: 1, pv: ['h5f7'] } })
    expect(r.refutation).toBe('Tras Cf6, el rival da mate: 4. Dxf7#.')
  })

  it('una jugada que no pierde nada: deja escapar la buena', () => {
    const r = explainWrong({ fen: '4k3/8/8/8/8/8/8/4K2R w - - 0 1', wrong: 'e1d1', reply: { cp: -500, pv: ['e8d7'] }, correct: ['h1h8'] })
    expect(r.refutation).toMatch(/no pierde nada/)
    expect(r.idea).toMatch(/^La buena era Th8\+/)
  })

  it('jugada ilegal: sin explicación', () => {
    expect(explainWrong({ fen: '4k3/8/8/8/8/8/8/4K2R w - - 0 1', wrong: 'a1a8' })).toEqual({ refutation: '', idea: '' })
  })
})

describe('correctIdea', () => {
  it('ataque doble del caballo', () => {
    expect(correctIdea('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'])).toBe('La buena era Cc7+: ataca dos piezas a la vez.')
  })
  it('mate en dos', () => {
    // Torres en escalera.
    expect(correctIdea('6k1/8/8/8/8/8/R7/1R4K1 w - - 0 1', ['a2a7', 'g8f8', 'b1b8'])).toBe('La buena era Ta7: da mate en 2.')
  })
})
