import { describe, expect, it } from 'vitest'
import { checkAll, checkPuzzle, summarize, type BandFile, type Finding } from './checkPuzzles.ts'
import { dedupeByPosition, parsePuzzleRow } from './puzzles.ts'

const B1600: BandFile = { min: 1600, max: 1799, file: 'r1600.json', count: 1 }
const B400: BandFile = { min: 400, max: 599, file: 'r0400.json', count: 1 }
// Mate en 2 real de Lichess (00sHx).
const GOOD: [string, string, string, number, string] = ['00sHx', 'q3k1nr/1pp1nQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 b k - 0 17', 'e8d7 a2e6 d7d8 f7f8', 1760, 'mate mateIn2 middlegame short']

const run = (tuple: unknown, band = B1600) => {
  const out: Finding[] = []
  checkPuzzle(tuple, band, out)
  return out.map((f) => `${f.origin}:${f.kind}`)
}

describe('checkPuzzle', () => {
  it('un puzzle correcto no da hallazgos', () => {
    expect(run(GOOD)).toEqual([])
  })
  it('errores nuestros: forma, FEN, jugada ilegal, fichero equivocado, tema sin traducir', () => {
    expect(run(['x', 'fen'])).toEqual(['ours:shape'])
    expect(run(['x', 'basura', 'e2e4 e7e5', 1700, 'fork'])).toEqual(['ours:fen'])
    expect(run([...GOOD.slice(0, 2), 'e8d7 a2a7', ...GOOD.slice(3)])).toEqual(['ours:illegal'])
    expect(run(GOOD, B400)).toEqual(['ours:wrongFile'])
    expect(run([...GOOD.slice(0, 4), 'mate mateIn2 temaInventado'])).toEqual(['ours:untranslated'])
    expect(run([...GOOD.slice(0, 2), 'e8d7 a2e6 d7d8', ...GOOD.slice(3)])).toContain('ours:moves')
  })
  it('datos de Lichess: mate que no es mate, mateInN que no cuadra, rating en la franja extrema', () => {
    expect(run([...GOOD.slice(0, 2), 'e8d7 a2e6', 1760, 'mate mateIn2'])).toEqual(['lichess:mateNotMate', 'lichess:mateInN'])
    expect(run([...GOOD.slice(0, 3), 399, GOOD[4]], B400)).toEqual(['lichess:edgeRating'])
  })
})

describe('checkAll', () => {
  const dupPos = ['zzzzz', GOOD[1].replace('0 17', '3 40'), GOOD[2], 1700, GOOD[4]]
  it('detecta id y posición repetidos y recuentos del índice', () => {
    const index = { total: 3, bands: [{ ...B1600, count: 3 }], themes: { mate: 3, mateIn2: 3, middlegame: 3, short: 3 } }
    const f = checkAll(index, { 'r1600.json': [GOOD, GOOD, dupPos] })
    expect(f.map((x) => x.kind).sort()).toEqual(['dupId', 'dupPosition'])
    const g = checkAll({ ...index, total: 4 }, { 'r1600.json': [GOOD, GOOD, dupPos] })
    expect(g.some((x) => x.kind === 'index')).toBe(true)
    expect(summarize(f).map((s) => [s.kind, s.count])).toEqual([
      ['dupId', 1],
      ['dupPosition', 1],
    ])
  })
})

describe('dedupeByPosition', () => {
  it('deja un puzzle por posición (el de id menor), ignorando relojes', () => {
    const row = (id: string, clocks: string) =>
      parsePuzzleRow(`${id},q3k1nr/1pp1nQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 b k - ${clocks},e8d7 a2e6 d7d8 f7f8,1760,80,83,500,mate,,`)!
    const other = parsePuzzleRow('ccccc,4k3/8/8/8/8/8/4P3/4K3 w - - 0 1,e1d2 e8d7,900,80,90,500,endgame,,')!
    const out = dedupeByPosition([row('bbbbb', '0 17'), row('aaaaa', '2 30'), other])
    expect(out.map((p) => p.id).sort()).toEqual(['aaaaa', 'ccccc'])
  })
})
