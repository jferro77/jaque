import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs'
import { STANDARD } from './gameKind'
import { checkStart, fen960, random960, startStars } from './start960'

describe('salidas de 960', () => {
  it('960 posiciones distintas y legales: alfiles de distinto color y el rey entre las torres', () => {
    const all = Array.from({ length: 960 }, (_, n) => fen960(n))
    expect(new Set(all).size).toBe(960)
    expect(fen960(518)).toBe(STANDARD)
    for (const fen of all) {
      const row = fen.split('/')[7].split(' ')[0]
      expect([...row].sort().join('')).toBe('BBKNNQRR')
      expect(row.indexOf('B') % 2).not.toBe(row.lastIndexOf('B') % 2)
      expect(row).toMatch(/R.*K.*R/)
      expect(fen.split(' ')[2]).toHaveLength(4)
    }
  })

  it('al azar nunca sale la de siempre', () => {
    for (const x of [0, 517 / 959, 518 / 959, 0.99999]) expect(random960(() => x).n).not.toBe(518)
    expect(random960(() => 0.999999).n).toBe(959)
  })

  const play = (fen: string, sans: string[]) => {
    const c = new Chess(fen)
    return { fens: [fen, ...sans.map((s) => (c.move(s), c.fen()))], sans }
  }
  // Desde la de siempre, que también es una de las 960.
  const LINE = 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 O-O Nc3 d6 h3 h6 a3 a6 Re1 Re8 Be3 Be6'.split(' ')

  it('se mira tras tu décima jugada, cuando el rival ya la ha evaluado', () => {
    const g = play(STANDARD, LINE.slice(0, 19))
    expect(checkStart({ ...g, evals: {} }, 'white')).toBeNull()
    expect(checkStart({ ...play(STANDARD, LINE.slice(0, 17)), evals: { 17: 0 } }, 'white')).toBeNull()
    expect(checkStart({ ...g, evals: { 19: -20 } }, 'white')).toEqual({ king: true, pieces: true, even: true })
    expect(checkStart({ ...g, evals: { 19: 250 } }, 'white')!.even).toBe(false)
    expect(checkStart({ ...play(STANDARD, LINE), evals: { 20: 10 } }, 'black')).toEqual({ king: true, pieces: true, even: true })
  })

  it('sin sacar piezas ni guardar el rey no hay estrellas, y recibir mate tampoco', () => {
    const lazy = 'a3 a6 b3 b6 c3 c6 d3 d6 e3 e6 f3 f6 g3 g6 h3 h6 a4 a5 b4 b5'.split(' ')
    expect(startStars(checkStart({ ...play(STANDARD, lazy.slice(0, 19)), evals: { 19: 300 } }, 'white')!)).toBe(0)
    const mate = checkStart({ ...play(STANDARD, ['f3', 'e5', 'g4', 'Qh4#']), evals: {} }, 'white')!
    expect(startStars(mate)).toBe(0)
  })

  it('un rey que empieza en su rincón y sigue tapado está a salvo sin enrocar', () => {
    const fen = 'nrkbbqnr/pppppppp/8/8/8/8/PPPPPPPP/NRKBBQNR w HBhb - 0 1'
    const g = play(fen, 'e4 e5 f3 f6 h3 h6 h4 h5 g3 g6 a3 a6 a4 a5 d3 d6 Ne2 Ne7 Bd2'.split(' '))
    expect(checkStart({ ...g, evals: { 19: 0 } }, 'white')!.king).toBe(true)
  })
})
