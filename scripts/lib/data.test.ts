import { describe, expect, it } from 'vitest'
import {
  StratifiedSampler, fnv1a, isQualityPuzzle, parsePuzzleRow, ratingBand, stratifyThemes, toTuple,
  type Puzzle,
} from './puzzles.ts'
import { openingTuple, parseOpeningsTsv } from './openings.ts'

const ROW =
  '00sHx,q3k1nr/1pp1nQpp/3p4/1P2p3/4P3/B1PP1b2/B5PP/5K2 b k - 0 17,e8d7 a2e6 d7d8 f7f8,1760,80,83,72,mate mateIn2 middlegame short,https://lichess.org/yyznGmXs/black#34,Italian_Game'

const mk = (id: string, rating = 1500): Puzzle => ({
  id, fen: '', moves: '', rating, rd: 75, popularity: 90, plays: 1000, themes: ['fork'],
})

describe('puzzles', () => {
  it('parsea una fila del CSV y descarta la cabecera', () => {
    const p = parsePuzzleRow(ROW)!
    expect(p.id).toBe('00sHx')
    expect(p.rating).toBe(1760)
    expect(p.themes).toEqual(['mate', 'mateIn2', 'middlegame', 'short'])
    expect(parsePuzzleRow('PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags')).toBeNull()
  })

  it('filtra por calidad', () => {
    const p = parsePuzzleRow(ROW)!
    expect(isQualityPuzzle(p)).toBe(false) // pocas partidas jugadas
    expect(isQualityPuzzle({ ...p, plays: 5000 })).toBe(true)
    expect(isQualityPuzzle({ ...p, plays: 5000, rd: 120 })).toBe(false)
  })

  it('agrupa el rating en franjas de 200 acotadas', () => {
    expect(ratingBand(350)).toBe(400)
    expect(ratingBand(1599)).toBe(1400)
    expect(ratingBand(1600)).toBe(1600)
    expect(ratingBand(3100)).toBe(2800)
  })

  it('reparte solo por temas de motivo', () => {
    expect(stratifyThemes(parsePuzzleRow(ROW)!)).toEqual(['mateIn2'])
  })

  it('muestrea de forma determinista e independiente del orden', () => {
    const ps = Array.from({ length: 200 }, (_, i) => mk(`p${i}`))
    const run = (list: Puzzle[]) => {
      const s = new StratifiedSampler()
      for (const p of list) s.offer('k', 10, p, fnv1a(p.id))
      return s.result().map((p) => p.id).sort()
    }
    const a = run(ps)
    expect(a).toHaveLength(10)
    expect(run([...ps].reverse())).toEqual(a)
  })

  it('une cubetas sin duplicados', () => {
    const s = new StratifiedSampler()
    const p = mk('x')
    s.offer('a', 5, p, 1)
    s.offer('b', 5, p, 1)
    expect(s.result()).toHaveLength(1)
    expect(toTuple(p)).toEqual(['x', '', '', 1500, 'fork'])
  })
})

describe('aperturas', () => {
  it('convierte PGN a UCI y EPD', () => {
    const [eco, name, , uci, epd] = openingTuple('C50', 'Italian Game', '1. e4 e5 2. Nf3 Nc6 3. Bc4')
    expect(eco).toBe('C50')
    expect(name).toBe('Italian Game')
    expect(uci).toBe('e2e4 e7e5 g1f3 b8c6 f1c4')
    expect(epd).toBe('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -')
  })

  it('ignora la cabecera del TSV', () => {
    const rows = parseOpeningsTsv('eco\tname\tpgn\nB10\tCaro-Kann Defense\t1. e4 c6\n')
    expect(rows).toHaveLength(1)
    expect(rows[0][3]).toBe('e2e4 c7c6')
  })
})
