import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { analyzeGame, chunksOf, deepCandidates, runInLanes, type Analyser, type SearchOptions } from './analyzeGame'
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
    // La jugada hecha está entre las líneas: no hace falta buscarla aparte.
    return { depth, lines: [{ cp: 20, pv: ['e2e4'] }, { cp: 20, pv: ['e7e5'] }] }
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

  it('con varios motores a la vez da la misma revisión, sin repetir posiciones', async () => {
    const one = fakeEngine()
    const many = fakeEngine()
    const opts = { bookEpds: new Set<string>(), depth: 12, deepDepth: 16 }
    const slow: Analyser = async (fen, depth, lane) => {
      await new Promise((r) => setTimeout(r, lane === 0 ? 8 : 1))
      return many.analyse(fen, depth, lane)
    }
    const a = await analyzeGame(game, one.analyse, opts)
    const progress: number[] = []
    const b = await analyzeGame(game, slow, { ...opts, lanes: 3, onProgress: (d, t) => progress.push(d / t) })
    expect({ ...b, analyzedAt: 0 }).toEqual({ ...a, analyzedAt: 0 })
    expect(many.calls).toHaveLength(one.calls.length)
    expect(progress.every((p, i) => i === 0 || p >= progress[i - 1])).toBe(true)
    expect(progress.at(-1)).toBe(1)
  })

  it('reparte cada posición una sola vez y, si un carril falla, los demás paran', async () => {
    const seen: number[] = []
    await runInLanes(chunksOf([0, 1, 2, 3, 4, 5, 6], 2), 3, async (i, lane) => {
      await new Promise((r) => setTimeout(r, lane * 4))
      seen.push(i)
    })
    expect(seen.sort()).toEqual([0, 1, 2, 3, 4, 5, 6])
    const order: number[] = []
    const fresh: number[] = []
    await runInLanes(chunksOf([0, 1, 2, 3, 4], 3), 1, async (i, _lane, f) => void (order.push(i), f && fresh.push(i)))
    expect(fresh).toEqual([4, 1]) // cada tramo empieza con la memoria vacía
    expect(order).toEqual([4, 3, 2, 1, 0]) // de atrás hacia delante: aprovecha la tabla hash
    await runInLanes([], 3, async () => expect.unreachable())
    let runs = 0
    await expect(
      runInLanes(chunksOf(Array.from({ length: 50 }, (_, i) => i), 5), 2, async (i) => {
        runs++
        await new Promise((r) => setTimeout(r, 1))
        if (i === 47) throw new Error('fallo')
      }),
    ).rejects.toThrow('fallo')
    await new Promise((r) => setTimeout(r, 20))
    expect(runs).toBeLessThan(8)
  })

  it('la jugada hecha se busca desde la misma posición y a la profundidad alcanzada, si no está entre las líneas', async () => {
    const asked: [number, SearchOptions][] = []
    const analyse: Analyser = async (fen, depth, _lane, o = {}) => {
      asked.push([depth, o])
      if (o.only) return { depth, lines: [{ cp: -60, pv: [o.only] }] }
      // Tras 1.e4 e5 el tope corta a prof. 11 y la mejor es otra; la posición siguiente diría que Cf3 pierde una pieza.
      if (fen === afterE5) return { depth: 11, lines: [{ cp: 40, pv: ['b1c3'] }, { cp: 30, pv: ['d2d4'] }] }
      return { depth, lines: [{ cp: fen.includes('5N2') ? 300 : 20, pv: ['e2e4'] }, { cp: 20, pv: ['e7e5'] }] }
    }
    const r = await analyzeGame(game, analyse, { bookEpds: new Set(), depth: 12 })
    expect(asked.filter(([, o]) => o.only)).toEqual([[11, { only: 'g1f3', deep: false }]])
    expect(r.moves[2].wpAfter).toBeGreaterThan(0.4)
  })

  it('la teoría se mira a poca profundidad y sin buscar la jugada hecha', async () => {
    const depths: number[] = []
    const analyse: Analyser = async (_fen, depth, _lane, o = {}) => {
      expect(o.only).toBeUndefined()
      depths.push(depth)
      return { depth, lines: [{ cp: 0, pv: ['a1a1'] }] }
    }
    const epd = (sans: string[]) => {
      const c = new Chess()
      sans.forEach((s) => c.move(s))
      return c.fen().split(' ').slice(0, 4).join(' ')
    }
    const bookEpds = new Set([epd(['e4']), epd(['e4', 'e5']), epd(['e4', 'e5', 'Nf3'])])
    const r = await analyzeGame(game, analyse, { bookEpds, depth: 14 })
    expect(r.moves.map((m) => m.cls)).toEqual(['book', 'book', 'book'])
    expect(depths).toEqual([14, 10, 10, 10])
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
