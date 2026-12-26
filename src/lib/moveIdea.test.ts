import { Chess } from './chessjs.ts'
import { describe, expect, it } from 'vitest'
import { moveIdea } from './moveIdea'

const after = (...sans: string[]) => {
  const c = new Chess()
  sans.forEach((s) => c.move(s))
  return c.fen()
}

describe('moveIdea (M-07)', () => {
  it('peones centrales y de flanco', () => {
    expect(moveIdea(new Chess().fen(), 'e2e4')).toBe('Ocupa el centro con un peón.')
    expect(moveIdea(after('d4', 'd5'), 'c2c4')).toBe('Lucha por el centro con el peón de c y presiona el peón de d5.')
    expect(moveIdea(after('e4', 'c6'), 'b1c3')).toBe('Desarrolla el caballo y controla e4 y d5.')
    expect(moveIdea(after('d4', 'Nf6'), 'g2g3')).toBe('Prepara el fianchetto: el alfil irá a g2.')
  })
  it('desarrollo que ataca, enroque y captura', () => {
    expect(moveIdea(after('e4', 'e5'), 'g1f3')).toBe('Desarrolla el caballo, controla d4 y ataca el peón de e5.')
    expect(moveIdea(after('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'), 'e1g1')).toBe('Enroca: el rey a salvo y la torre se acerca al centro.')
    expect(moveIdea(after('e4', 'd5'), 'e4d5')).toBe('Captura el peón de d5.')
  })
  it('jaque y jugada ilegal', () => {
    expect(moveIdea(after('e4', 'e5', 'Nf3', 'd6'), 'f1b5')).toBe('Desarrolla el alfil con jaque.')
    expect(moveIdea(new Chess().fen(), 'e2e5')).toBe('')
  })
})
