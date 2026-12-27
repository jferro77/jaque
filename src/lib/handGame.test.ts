import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs'
import { boardResult, handGame, positions, setMove, type HandGame } from './handGame'
import { fitsSpec } from './pace'
import { viewFromSearch, viewToSearch } from './route'
import { fen960, fenOfRow } from './start960'

const START = new Chess().fen()
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6']
const NOW = Date.parse('2027-03-10T18:00:00')
const base: HandGame = { moves: MOVES, startFen: START, v960: false, userColor: 'black', rival: ' Rival ', result: 'win', day: '2027-03-08', clock: { minutes: 60, increment: 0 }, event: 'Open' }

describe('corregir una jugada mal apuntada', () => {
  it('conserva las de detrás si siguen siendo posibles', () => {
    expect(setMove(START, MOVES, 4, 'Bc4')).toEqual({ moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'a6'], lost: 0 })
    expect(setMove(START, MOVES, 6, 'Ba4')).toEqual({ moves: [...MOVES, 'Ba4'], lost: 0 })
  })
  it('y si no, quita desde la primera que no encaja y dice cuántas', () => {
    expect(setMove(START, MOVES, 0, 'd4')).toEqual({ moves: ['d4', 'e5', 'Nf3', 'Nc6'], lost: 2 })
  })
})

describe('partida apuntada', () => {
  it('queda como una más, con el resultado visto desde tu color, su ritmo y su torneo', () => {
    const g = handGame(base, 'Tú', undefined, NOW)
    expect(g).toMatchObject({ source: 'pgn', hand: true, white: 'Rival', black: 'Tú', result: '0-1', speed: 'classical', initialTime: 3600, increment: 0, event: 'Open', moves: MOVES })
    expect(g.startFen).toBeUndefined()
    expect(new Date(g.playedAt).getDate()).toBe(8)
    expect(handGame({ ...base, result: 'loss' }, 'Tú').result).toBe('1-0')
    expect(handGame({ ...base, result: 'draw' }, 'Tú').result).toBe('1/2-1/2')
    expect(handGame({ ...base, rival: '' }, 'Tú').white).toBe('?')
  })
  it('sirve para el plan de un torneo de su ritmo y no para otro', () => {
    const g = handGame(base, 'Tú')
    expect(fitsSpec(g, { clock: { minutes: 90, increment: 0 } })).toBe(true)
    expect(fitsSpec(g, { clock: { minutes: 5, increment: 3 } })).toBe(false)
  })
  it('guardarla dos veces no la repite, y corregirla conserva la misma', () => {
    const g = handGame(base, 'Tú', undefined, NOW)
    expect(handGame(base, 'Tú', undefined, NOW + 9).id).toBe(g.id)
    const fixed = handGame({ ...base, rival: 'Otro', result: 'draw' }, 'Tú', g, NOW + 9)
    expect(fixed).toMatchObject({ id: g.id, white: 'Otro', playedAt: g.playedAt })
  })
  it('una de 960 guarda su posición inicial', () => {
    const fen = fen960(100)
    expect(handGame({ ...base, moves: [], startFen: fen, v960: true }, 'Tú')).toMatchObject({ variant: 'chess960', startFen: fen })
  })
  it('con mate o ahogado el resultado sale solo', () => {
    expect(boardResult(positions(START, ['f3', 'e5', 'g4', 'Qh4#']).at(-1)!)).toBe('black')
    expect(boardResult('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).toBe('draw')
    expect(boardResult(START)).toBeNull()
  })
})

it('primera fila de 960: solo vale si alfiles, rey y torres están bien', () => {
  expect(fenOfRow('RNBQKBNR')).toBe(START)
  for (const n of [0, 100, 518, 959]) expect(fenOfRow(fen960(n).split('/')[7].split(' ')[0])).toBe(fen960(n))
  for (const bad of ['BNBQRKNR', 'KRBBNNQR', 'RNBQKBN', 'RRNBKBNQ']) expect(fenOfRow(bad)).toBeNull()
})

it('la pantalla de apuntar tiene su dirección', () => {
  for (const v of [{ name: 'record' as const }, { name: 'record' as const, v960: true }]) expect(viewFromSearch(viewToSearch(v))).toEqual(v)
})
