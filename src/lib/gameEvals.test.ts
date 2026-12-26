import { Chess } from './chessjs.ts'
import { describe, expect, it } from 'vitest'
import { analyzeWithEvals, type Analyser } from './analyzeGame'
import { packEvals, reclassify, unpackEvals } from './gameEvals'
import { promoteExact, REVIEW_VERSION, type GameReview } from './review'
import type { ImportedGame } from './types'

const game = { id: 'g', moves: ['f3', 'e5', 'g4', 'Qh4#'], whiteRating: 900, blackRating: 1500, result: '0-1' } as unknown as ImportedGame
/** Motor falso: jugadas legales de verdad, con mates, puntuaciones distintas y líneas largas. */
const analyse: Analyser = async (fen, depth, _lane, o = {}) => {
  const c = new Chess(fen)
  const ucis = c.moves({ verbose: true }).map((m) => m.from + m.to)
  if (o.only) return { depth, lines: [{ mate: -1, pv: [o.only, 'd8h4'] }] }
  return { depth, lines: [{ cp: 35, pv: [ucis[0], ...Array(30).fill('a7a6')] }, { cp: -12, pv: [ucis[1]] }] }
}
const opts = { bookEpds: new Set<string>(), depth: 10 }

describe('evaluaciones guardadas', () => {
  it('se guardan y se leen iguales, con las líneas recortadas', async () => {
    const { evals } = await analyzeWithEvals(game, analyse, opts)
    expect(evals.some((e) => e.played?.mate === -1)).toBe(true)
    expect(evals[0].lines[0].pv).toHaveLength(12)
    expect(unpackEvals(JSON.parse(JSON.stringify(packEvals('g', evals))))).toEqual(evals)
  })

  it('reclasificar sin motor da justo lo mismo que el análisis', async () => {
    const { review, evals } = await analyzeWithEvals(game, analyse, opts)
    expect(reclassify(game, packEvals('g', evals), review, opts.bookEpds)).toEqual(review)
    const deep = { ...review, deepDepth: 16, deepPlies: 2 }
    expect(reclassify(game, packEvals('g', evals), deep, opts.bookEpds)).toEqual(deep)
  })

  it('no reclasifica si la partida ha cambiado', async () => {
    const { review, evals } = await analyzeWithEvals(game, analyse, opts)
    expect(reclassify({ ...game, moves: ['f3', 'e5'] }, packEvals('g', evals), review, opts.bookEpds)).toBeNull()
    expect(reclassify({ ...game, moves: ['f3', 'xx', 'g4', 'Qh4#', 'a3'] }, packEvals('g', evals), review, opts.bookEpds)).toBeNull()
  })
})

it('la ficha enseña la clase guardada; solo a los análisis sin motivo se les ajusta «Excelente»', async () => {
  const { review } = await analyzeWithEvals(game, analyse, opts)
  const exact: GameReview = { ...review, moves: review.moves.map((m) => ({ ...m, cls: 'excellent', accuracy: 99.8 })) }
  expect(exact.version).toBe(REVIEW_VERSION)
  expect(promoteExact(exact)).toBe(exact)
  const old = { ...exact, moves: exact.moves.map((m) => ({ ...m, reason: undefined })) }
  expect(promoteExact(old).moves.every((m) => m.cls === 'best')).toBe(true)
})
