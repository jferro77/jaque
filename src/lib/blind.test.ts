import { describe, expect, it } from 'vitest'
import { applyBlind, blindTarget, boardMap, checkFar, checkWhere, DEFAULT_BLIND, farSetup, fitsDepth, isLegalIn, memoryQuestions, nextDepth } from './blind'
import { parsePuzzle, type PuzzleTuple } from './puzzles'

const T: PuzzleTuple = ['6e7Yf', '4r1k1/4qppp/p1p5/2Np4/3P2n1/1P3Q2/P1P1r1PP/R4RK1 b - - 8 21', 'e7h4 f3f7 g8h8 f7f8 e8f8 f1f8', 1200, 'mateIn3']
const p = parsePuzzle(T)

describe('blind', () => {
  it('Ver lejos: jugadas en texto y posición imaginada', () => {
    expect(fitsDepth(p, 3)).toBe(true)
    expect(fitsDepth(p, 4)).toBe(false)
    const k1 = farSetup(p, 1)
    expect(k1.line).toEqual(['21…Dh4'])
    expect(k1.userColor).toBe('white')
    expect(checkFar(p, k1, 'f3f7')).toBe(true)
    expect(checkFar(p, k1, 'f1f7')).toBe(false)
    const k2 = farSetup(p, 2)
    expect(k2.line).toEqual(['21…Dh4', '22.Dxf7+', 'Rh8'])
    expect(k2.shownFen).toBe(p.fen)
    expect(checkFar(p, k2, 'f7f8')).toBe(true)
    // Tablero fantasma: la dama negra se fue de e7 y llegó a h4; la blanca está en f7.
    expect(k2.gone).toContain('e7')
    expect(k2.arrived).toContainEqual({ square: 'h4', piece: 'bQ' })
    expect(k2.arrived).toContainEqual({ square: 'f7', piece: 'wQ' })
    expect(isLegalIn(k2.fen, 'f7f8')).toBe(true)
    expect(isLegalIn(k2.fen, 'f3f7')).toBe(false)
    expect(() => farSetup(p, 4)).toThrow()
  })

  it('profundidad: sube con 2 aciertos, baja con un fallo', () => {
    expect(nextDepth(1, 0, true)).toEqual({ k: 1, streak: 1 })
    expect(nextDepth(1, 1, true)).toEqual({ k: 2, streak: 0 })
    expect(nextDepth(3, 1, true)).toEqual({ k: 3, streak: 2 })
    expect(nextDepth(2, 1, false)).toEqual({ k: 1, streak: 0 })
    expect(nextDepth(1, 0, false)).toEqual({ k: 1, streak: 0 })
    expect(blindTarget(1500, 3)).toBe(1200)
  })

  it('rating propio con Glicko-2', () => {
    const up = applyBlind(DEFAULT_BLIND, 1000, true)
    expect(up.rating.rating).toBeGreaterThan(1000)
    expect(up.played).toBe(1)
    const down = applyBlind(DEFAULT_BLIND, 1000, false, false)
    expect(down.rating.rating).toBeLessThan(1000)
    expect(down.k).toBe(1)
  })

  it('Memoria de posición: preguntas con respuesta en la posición', () => {
    const board = boardMap(p.fen)
    expect(board.get('g1')).toBe('wK')
    expect(board.get('a6')).toBe('bp')
    let i = 0
    const rand = () => ((i++ * 0.37) % 1)
    const qs = memoryQuestions(p.fen, rand)
    expect(qs).toHaveLength(3)
    for (const q of qs) {
      if (q.kind === 'where') {
        const sq = [...board.entries()].find(([, pc]) => pc === q.piece)![0]
        expect(checkWhere(p.fen, q.piece, sq)).toBe(true)
      } else {
        expect(board.get(q.square)).toBe(q.answer)
        expect(q.options).toContain(q.answer)
        expect(new Set(q.options).size).toBe(4)
      }
    }
  })
})
