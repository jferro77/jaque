import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { analyzeGame, deepCandidates, type Analyser } from './analyzeGame'
import type { ImportedGame } from './types'
import type { GameReview, MoveReview } from './review'

const game = { id: 'g', moves: ['e4', 'e5', 'Nf3'] } as unknown as ImportedGame
const afterE5 = (() => {
  const c = new Chess()
  c.move('e4')
  c.move('e5')
  return c.fen()
})()

/** Motor falso: tras 1.e4 e5, a prof. 12 Cf3 parece la única buena (≥ 15 %); a prof. 16 d4 vale casi lo mismo. */
function fakeEngine() {
  const calls: { fen: string; depth: number }[] = []
  const analyse: Analyser = async (fen, depth) => {
    calls.push({ fen, depth })
    if (fen === afterE5)
      return depth >= 16
        ? { depth, lines: [{ cp: 20, pv: ['g1f3'] }, { cp: 10, pv: ['d2d4'] }] }
        : { depth, lines: [{ cp: 20, pv: ['g1f3'] }, { cp: -300, pv: ['d2d4'] }] }
    return { depth, lines: [{ cp: 20, pv: [] }] }
  }
  return { analyse, calls }
}

describe('Profundidad adaptativa', () => {
  it('sin repaso, la jugada sale «Gran jugada» por el ruido de prof. 12', async () => {
    const { analyse, calls } = fakeEngine()
    const r = await analyzeGame(game, analyse, { bookEpds: new Set(), depth: 12 })
    expect(r.moves[2].cls).toBe('great')
    expect(calls.every((c) => c.depth === 12)).toBe(true)
    expect(r.deepDepth).toBeUndefined()
  })

  it('repasa a prof. 16 solo la posición previa a la candidata y la reclasifica', async () => {
    const { analyse, calls } = fakeEngine()
    const progress: number[] = []
    const r = await analyzeGame(game, analyse, { bookEpds: new Set(), depth: 12, deepDepth: 16, onProgress: (d, t) => progress.push(d / t) })
    expect(r.moves[2].cls).toBe('best')
    expect(calls.filter((c) => c.depth === 16).map((c) => c.fen)).toEqual([afterE5])
    expect(calls.filter((c) => c.depth === 12)).toHaveLength(4)
    expect(r.depth).toBe(12)
    expect(r.deepDepth).toBe(16)
    expect(r.deepPlies).toBe(1)
    // El progreso nunca retrocede y acaba en el 100 %.
    expect(progress.every((p, i) => i === 0 || p >= progress[i - 1])).toBe(true)
    expect(progress.at(-1)).toBe(1)
  })

  it('no repasa si la profundidad base ya es la del repaso', async () => {
    const { analyse, calls } = fakeEngine()
    await analyzeGame(game, analyse, { bookEpds: new Set(), depth: 16, deepDepth: 16 })
    expect(calls).toHaveLength(4)
  })

  it('elige primero las brillantes y grandes, luego las «mejores» cerca del umbral, con tope', () => {
    const m = (cls: MoveReview['cls'], gap?: number) => ({ cls, gap }) as MoveReview
    const review = {
      moves: [m('best', 0.12), m('great'), m('best', 0.05), m('brilliant'), m('good'), m('best', 0.1), m('great')],
    } as GameReview
    expect(deepCandidates(review, 9)).toEqual([0, 1, 3, 5, 6])
    // La brillante tiene repaso propio además del tope.
    expect(deepCandidates(review)).toEqual([0, 1, 3, 5, 6])
    expect(deepCandidates(review, 2)).toEqual([1, 3, 6])
    // Móvil: solo brillantes y grandes, como mucho 3.
    expect(deepCandidates(review, 3, false)).toEqual([1, 3, 6])
    // Una «mejor» que entrega material casi sin perder también es candidata a «Brillante», antes que las grandes.
    const sac = { ...review, moves: review.moves.map((m, i) => (i === 4 ? ({ ...m, wpBefore: 0.6, wpAfter: 0.58, sacrifice: { square: 'e4', piece: 'n', gain: 3 } } as MoveReview) : m)) }
    expect(deepCandidates(sac, 1, false)).toEqual([3, 4, 1].sort((a, b) => a - b))
  })
})
