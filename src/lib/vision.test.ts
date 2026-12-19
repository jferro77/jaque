import { describe, expect, it } from 'vitest'
import {
  attackedSquares,
  attackTask,
  knightDistance,
  knightMoves,
  knightTask,
  medalFor,
  nextMedal,
  randomSquare,
  reviewWeights,
  SQUARES,
  squareColor,
  updateStat,
  visionXp,
  weakSquares,
} from './vision'

const seq = (...xs: number[]) => {
  let i = 0
  return () => xs[i++ % xs.length]
}

describe('vision', () => {
  it('64 casillas y colores correctos', () => {
    expect(SQUARES).toHaveLength(64)
    expect(squareColor('a1')).toBe('dark')
    expect(squareColor('h1')).toBe('light')
    expect(squareColor('e4')).toBe('light')
    expect(squareColor('d4')).toBe('dark')
    expect(squareColor('h8')).toBe('dark')
  })

  it('saltos de caballo', () => {
    expect(knightMoves('a1').sort()).toEqual(['b3', 'c2'])
    expect(knightDistance('b1', 'c3')).toBe(1)
    expect(knightDistance('a1', 'b2')).toBe(4)
    expect(knightDistance('a1', 'h8')).toBe(6)
    expect(knightDistance('e4', 'e4')).toBe(0)
  })

  it('casillas atacadas en el tablero vacío', () => {
    expect(attackedSquares('r', 'a1')).toHaveLength(14)
    expect(attackedSquares('b', 'd4')).toHaveLength(13)
    expect(attackedSquares('q', 'd4')).toHaveLength(27)
    expect(attackedSquares('k', 'h8').sort()).toEqual(['g7', 'g8', 'h7'])
    expect(attackedSquares('n', 'e4')).toHaveLength(8)
  })

  it('tareas válidas', () => {
    const rand = seq(0.1, 0.9, 0.35, 0.6, 0.2, 0.75)
    for (let i = 0; i < 20; i++) {
      const k = knightTask(rand)
      expect(k.jumps).toBeGreaterThanOrEqual(2)
      expect(k.jumps).toBeLessThanOrEqual(4)
      const a = attackTask(rand)
      expect(a.targets).toEqual(attackedSquares(a.piece, a.square))
    }
  })

  it('medallas por récord', () => {
    expect(medalFor('find', 5)).toBe(0)
    expect(medalFor('find', 12)).toBe(1)
    expect(medalFor('find', 22)).toBe(2)
    expect(medalFor('find', 40)).toBe(3)
    expect(nextMedal('knight', 4)).toEqual({ tier: 2, need: 2 })
    expect(nextMedal('color', 99)).toBeNull()
    expect(visionXp(9)).toBe(4)
    expect(visionXp(0)).toBe(1)
    expect(visionXp(100)).toBe(15)
  })

  it('estadística por casilla y repaso de las que más fallas', () => {
    let e4 = updateStat(undefined, 'e4', false, 0, 1)
    e4 = updateStat(e4, 'e4', false, 0, 2)
    e4 = updateStat(e4, 'e4', true, 2000, 3)
    expect(e4).toMatchObject({ hits: 1, misses: 2, ms: 2000 })
    const a1 = updateStat(updateStat(undefined, 'a1', true, 900, 1), 'a1', false, 0, 2)
    const h8 = updateStat(undefined, 'h8', true, 500, 1)
    const weak = weakSquares([a1, h8, e4])
    expect(weak.map((s) => s.square)).toEqual(['e4', 'a1'])
    const w = reviewWeights([a1, h8, e4])
    // El repaso solo saca casillas débiles.
    for (let i = 0; i < 10; i++) expect(['e4', 'a1']).toContain(randomSquare(Math.random, w))
    expect(randomSquare(() => 0, undefined, 'a1')).toBe('b1')
  })
})
