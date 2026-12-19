import { describe, expect, it } from 'vitest'
import { buildRounds, nextStreak, optionsOf, roundsFromMistakes, roundsFromPuzzles, type SafeTuple } from './safeMove'
import type { MistakePuzzle } from './types'

const FEN_W = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
const mistake = (id: string, cls: MistakePuzzle['cls']): MistakePuzzle => ({
  id,
  gameId: 'g1',
  ply: 10,
  fen: FEN_W,
  color: 'black',
  best: 'e7e5',
  bestPv: ['e7e5'],
  played: 'f7f6',
  cls,
  themes: [],
  phase: 'opening',
  createdAt: 0,
})

describe('¿Cuál no pierde?', () => {
  it('usa solo los errores que pierden, no las oportunidades perdidas', () => {
    const r = roundsFromMistakes([mistake('a', 'blunder'), mistake('b', 'miss'), mistake('c', 'mistake')], () => 0.1)
    expect(r.map((x) => x.id)).toEqual(['m:a', 'm:c'])
    expect(r[0]).toMatchObject({ safe: 'e7e5', blunder: 'f7f6', source: 'mine', safeFirst: true })
    expect(optionsOf(r[0])).toEqual(['e7e5', 'f7f6'])
    expect(optionsOf({ ...r[0], safeFirst: false })).toEqual(['f7f6', 'e7e5'])
  })

  it('elige puzzles cerca del rating y saca el bando del FEN', () => {
    const items: SafeTuple[] = [
      ['x', FEN_W, 'e7e5', 'f7f6', 'd1h5', 800],
      ['y', FEN_W.replace(' b ', ' w '), 'd2d4', 'g2g4', 'd8h4', 2400],
    ]
    const r = roundsFromPuzzles(items, 900, 1, () => 0.3)
    expect(r).toHaveLength(1)
    expect(r[0]).toMatchObject({ id: 'p:x', color: 'black', refute: 'd1h5', source: 'puzzle' })
  })

  it('pone tus errores primero y completa con puzzles', () => {
    const mine = roundsFromMistakes([mistake('a', 'blunder')])
    const puz = roundsFromPuzzles([['x', FEN_W.replace('KQkq', 'Kk'), 'e7e5', 'f7f6', 'd1h5', 800]], 800, 5)
    const all = buildRounds(mine, puz, 10)
    expect(all.map((x) => x.source)).toEqual(['mine', 'puzzle'])
  })

  it('la racha se rompe al fallar y da XP en 3, 5 y 10', () => {
    let s = { streak: 0, best: 0, xp: 0 }
    const xps: number[] = []
    for (let i = 0; i < 5; i++) {
      s = nextStreak(s, true)
      xps.push(s.xp)
    }
    expect(xps).toEqual([0, 0, 4, 0, 8])
    s = nextStreak(s, false)
    expect(s).toEqual({ streak: 0, best: 5, xp: 0 })
  })
})
