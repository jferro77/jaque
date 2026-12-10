import { describe, expect, it } from 'vitest'
import {
  formatLine,
  identifyOpening,
  lineSteps,
  parseOpening,
  sanToSpanish,
  searchOpenings,
  type OpeningTuple,
} from './openings'

const raw: OpeningTuple[] = [
  ['C50', 'Italian Game', '1. e4 e5 2. Nf3 Nc6 3. Bc4', 'e2e4 e7e5 g1f3 b8c6 f1c4', ''],
  ['C60', 'Ruy Lopez', '1. e4 e5 2. Nf3 Nc6 3. Bb5', 'e2e4 e7e5 g1f3 b8c6 f1b5', ''],
  ['C44', "King's Knight Opening", '1. e4 e5 2. Nf3', 'e2e4 e7e5 g1f3', ''],
  ['B12', 'Caro-Kann Defense: Advance Variation', '1. e4 c6 2. d4 d5 3. e5', 'e2e4 c7c6 d2d4 d7d5 e4e5', ''],
]
const list = raw.map(parseOpening)

describe('openings', () => {
  it('busca por palabras y ECO, sin tildes ni mayúsculas', () => {
    expect(searchOpenings(list, 'italian')[0].eco).toBe('C50')
    expect(searchOpenings(list, 'caro advance')).toHaveLength(1)
    expect(searchOpenings(list, 'c60')[0].name).toBe('Ruy Lopez')
    expect(searchOpenings(list, '')).toHaveLength(0)
  })

  it('identifica por el prefijo más largo', () => {
    expect(identifyOpening(list, ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'])?.name).toBe(
      'Italian Game',
    )
    expect(identifyOpening(list, ['e2e4', 'e7e5', 'g1f3', 'g8f6'])?.eco).toBe('C44')
    expect(identifyOpening(list, ['d2d4'])).toBeUndefined()
  })

  it('genera los pasos de una línea con el bando del usuario', () => {
    const w = lineSteps(list[0].uci, 'white')
    expect(w.filter((s) => s.byUser).map((s) => s.san)).toEqual(['e4', 'Nf3', 'Bc4'])
    const b = lineSteps(list[3].uci, 'black')
    expect(b.filter((s) => s.byUser).map((s) => s.san)).toEqual(['c6', 'd5'])
    expect(b[0].fen).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  })

  it('formatea en notación española', () => {
    expect(sanToSpanish('Nxf7+')).toBe('Cxf7+')
    expect(sanToSpanish('O-O')).toBe('O-O')
    expect(formatLine(lineSteps(list[0].uci, 'white'))).toBe('1. e4 e5 2. Cf3 Cc6 3. Ac4')
  })
})
