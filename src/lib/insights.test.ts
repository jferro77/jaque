import { describe, expect, it } from 'vitest'
import type { ImportedGame } from './db'
import { buildReport, mistakePuzzles, openingFamily } from './insights'
import { buildReview, type PositionEval } from './review'

const ev = (cp: number, pv: string[] = [], mate?: number): PositionEval => ({
  depth: 12,
  lines: [mate !== undefined ? { mate, pv } : { cp, pv }],
})

function shepherd(i: number, userColor: 'white' | 'black'): { game: ImportedGame; review: ReturnType<typeof buildReview> } {
  const moves = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
  const game: ImportedGame = {
    id: `lichess:${i}`,
    source: 'lichess',
    playedAt: 1_700_000_000_000 + i * 3_600_000,
    speed: 'blitz',
    white: 'yo',
    black: 'rival',
    userColor,
    result: '1-0',
    opening: "Scholar's Mate: Napoleon Opening",
    moves,
    clocks: [180, 180, 170, 175, 100, 20, 95],
    initialTime: 180,
  }
  const evals = [ev(30, ['e2e4']), ev(-30, ['e7e5']), ev(20, ['d1h5']), ev(-10, ['b8c6']), ev(20, ['f1c4']), ev(-20, ['g7g6']), ev(0, ['h5f7'], 1), { lines: [], depth: 0 }]
  return { game, review: buildReview({ gameId: game.id, moves, evals, bookPlies: 2, result: '1-0', clocks: game.clocks, initialTime: 180 }) }
}

describe('informe y debilidades', () => {
  it('el bando que cae en el mate del pastor tiene debilidad de mates permitidos', () => {
    const games = [0, 1, 2, 3].map((i) => shepherd(i, 'black'))
    const r = buildReport(games)
    expect(r.games).toBe(4)
    expect(r.score).toBe(0)
    expect(r.themes.find((t) => t.theme === 'mate')?.allowed).toBe(4)
    expect(r.weaknesses[0].id).toBe('mateAllowed')
    expect(r.weaknesses[0].pillar).toBe('CAL')
    expect(r.openings[0].label).toMatch(/Scholar's Mate/)
    expect(r.timeTrouble.withClock).toBe(4)
  })
  it('el ganador no tiene esa debilidad; 4 jugadas no dan récord de precisión (M-17)', () => {
    const r = buildReport([shepherd(0, 'white')])
    expect(r.weaknesses.find((w) => w.id === 'mateAllowed')).toBeUndefined()
    expect(r.records.bestAccuracy).toBeUndefined()
  })
  it('M-02: con menos de 2 mates permitidos no hay debilidad', () => {
    const r = buildReport([shepherd(0, 'black')])
    expect(r.themes.find((t) => t.theme === 'mate')?.allowed).toBe(1)
    expect(r.weaknesses.find((w) => w.id === 'mateAllowed')).toBeUndefined()
    expect(r.skills.defense).toBeNull()
  })
  it('convierte los errores graves propios en puzzles', () => {
    const { game, review } = shepherd(0, 'black')
    const ps = mistakePuzzles(game, review, 1)
    expect(ps).toHaveLength(1)
    expect(ps[0]).toMatchObject({ id: 'lichess:0#5', best: 'g7g6', played: 'g8f6', cls: 'blunder', color: 'black' })
    expect(mistakePuzzles({ ...game, userColor: 'white' }, review)).toHaveLength(0)
  })
  it('un análisis de antes de la Fase 9 da la misma precisión por fases que uno de ahora', () => {
    const now = [0, 1].map((i) => shepherd(i, 'black'))
    // Antes la precisión de cada jugada salía de la curva de las clases: bajaba más.
    const old = now.map(({ game, review }) => ({ game, review: { ...review, version: 10, moves: review.moves.map((m) => ({ ...m, accuracy: m.accuracy * 0.8 })) } }))
    const acc = (l: typeof now) => buildReport(l).phases[0].accuracy
    expect(Math.abs(acc(old) - acc(now))).toBeLessThan(1.5)
  })
  it('familia de apertura', () => {
    expect(openingFamily('Sicilian Defense: Najdorf Variation')).toBe('Sicilian Defense')
    expect(openingFamily(undefined)).toBeNull()
  })
})

import { buildTree } from './tree'
describe('árbol de aperturas', () => {
  it('agrupa por jugadas con resultados', () => {
    const g = (id: string, moves: string[], result: ImportedGame['result']): ImportedGame => ({
      id, source: 'lichess', playedAt: 0, speed: 'blitz', white: 'yo', black: 'x', userColor: 'white', result, moves,
    })
    const t = buildTree([g('a', ['e4', 'e5'], '1-0'), g('b', ['e4', 'c5'], '0-1'), g('c', ['d4'], '1/2-1/2')], 'white')
    expect(t.games).toBe(3)
    expect(t.children[0]).toMatchObject({ san: 'e4', games: 2, points: 1 })
    expect(t.children[0].children.map((c) => c.san)).toEqual(['e5', 'c5'])
  })
})
