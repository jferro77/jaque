import { describe, expect, it } from 'vitest'
import {
  bandFor,
  checkPuzzleMove,
  parsePuzzle,
  puzzleStart,
  selectPuzzle,
  type PuzzleTuple,
} from './puzzles'

const T: PuzzleTuple = [
  '6e7Yf',
  '4r1k1/4qppp/p1p5/2Np4/3P2n1/1P3Q2/P1P1r1PP/R4RK1 b - - 8 21',
  'e7h4 f3f7 g8h8 f7f8 e8f8 f1f8',
  1200,
  'backRankMate long mate mateIn3 middlegame sacrifice',
]
const p = parsePuzzle(T)

describe('puzzles', () => {
  it('parsea la tupla', () => {
    expect(p.moves).toHaveLength(6)
    expect(p.themes).toContain('mateIn3')
  })

  it('empieza tras la jugada del rival y juega el otro color', () => {
    const s = puzzleStart(p)
    expect(s.lastMove).toBe('e7h4')
    expect(s.userColor).toBe('white')
  })

  it('valida jugadas de la solución', () => {
    const s = puzzleStart(p)
    expect(checkPuzzleMove(p, 1, 'f3f7', s.fen)).toBe('correct')
    expect(checkPuzzleMove(p, 1, 'f3f6', s.fen)).toBe('wrong')
  })

  it('acepta un mate alternativo en la última jugada', () => {
    // Mate en 1: la solución dice h1h7 pero cualquier mate vale
    const q = parsePuzzle(['x', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'g1g2 a1a8', 1000, 'mateIn1'])
    // La "primera jugada" aquí es de blancas por construcción; probamos directamente la comprobación
    expect(checkPuzzleMove(q, 1, 'a1a8', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1')).toBe('solved')
    expect(checkPuzzleMove(q, 1, 'a1a7', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1')).toBe('wrong')
    const alt = '6k1/5ppp/8/8/8/8/8/RR4K1 w - - 0 1'
    expect(checkPuzzleMove(q, 1, 'b1b8', alt)).toBe('solved')
  })

  it('elige franja y puzzle por rating y tema', () => {
    const bands = [
      { min: 400, max: 599, file: 'a', count: 1 },
      { min: 600, max: 799, file: 'b', count: 1 },
    ]
    expect(bandFor(650, bands).file).toBe('b')
    expect(bandFor(100, bands).file).toBe('a')
    expect(bandFor(3000, bands).file).toBe('b')

    const list = [
      { ...p, id: '1', rating: 900 },
      { ...p, id: '2', rating: 1210, themes: ['fork'] },
      { ...p, id: '3', rating: 1190 },
    ]
    expect(selectPuzzle(list, { rating: 1200, theme: 'mate', random: () => 0 })?.id).toBe('3')
    expect(selectPuzzle(list, { rating: 1200, theme: 'fork' })?.id).toBe('2')
    expect(selectPuzzle(list, { rating: 1200, theme: 'mate', exclude: new Set(['3']) })?.id).toBe('1')
    expect(selectPuzzle(list, { rating: 1200, theme: 'pin' })).toBeUndefined()
  })
})
