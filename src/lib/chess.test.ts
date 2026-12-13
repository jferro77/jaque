import { describe, expect, it } from 'vitest'
import { describeBoard, parseMoveInput, sanOf, spokenMove } from './chess'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const CASTLE = 'r3k2r/pppqbppp/2np1n2/4p3/2B1P1b1/2NP1N2/PPPQBPPP/R3K2R w KQkq - 0 1'
const PROMO = '8/4P3/8/8/8/8/k7/4K3 w - - 0 1'

describe('parseMoveInput', () => {
  it('acepta SAN en español e inglés, en mayúsculas o minúsculas', () => {
    expect(parseMoveInput(START, 'CF3')).toBe('g1f3')
    expect(parseMoveInput(START, 'cf3')).toBe('g1f3')
    expect(parseMoveInput(START, 'Cf3')).toBe('g1f3')
    expect(parseMoveInput(START, 'Nf3')).toBe('g1f3')
    expect(parseMoveInput(START, 'e4')).toBe('e2e4')
  })
  it('acepta UCI', () => {
    expect(parseMoveInput(START, 'e2e4')).toBe('e2e4')
    expect(parseMoveInput(START, 'g1-f3')).toBe('g1f3')
  })
  it('acepta enroques con O y con 0', () => {
    expect(parseMoveInput(CASTLE, '0-0')).toBe('e1g1')
    expect(parseMoveInput(CASTLE, 'O-O')).toBe('e1g1')
    expect(parseMoveInput(CASTLE, 'o-o-o')).toBe('e1c1')
  })
  it('acepta coronaciones en español e inglés', () => {
    expect(parseMoveInput(PROMO, 'e8=D')).toBe('e7e8q')
    expect(parseMoveInput(PROMO, 'e8=Q')).toBe('e7e8q')
    expect(parseMoveInput(PROMO, 'e8C')).toBe('e7e8n')
    expect(parseMoveInput(PROMO, 'e7e8t')).toBe('e7e8r')
  })
  it('prefiere el peón con minúscula de columna y la R como rey', () => {
    const fen = 'rnbqkbnr/ppp1pppp/8/3p4/2P5/8/PP1PPPPP/RNBQKBNR w KQkq - 0 2'
    expect(parseMoveInput(fen, 'cxd5')).toBe('c4d5')
    const rook = '4k3/8/8/8/8/8/8/R3K3 w - - 0 1'
    expect(parseMoveInput(rook, 'Rd1')).toBe('e1d1')
    expect(parseMoveInput(rook, 'Ta5')).toBe('a1a5')
  })
  it('rechaza jugadas ilegales o basura', () => {
    expect(parseMoveInput(START, 'e5')).toBeNull()
    expect(parseMoveInput(START, 'Cf4')).toBeNull()
    expect(parseMoveInput(START, 'hola')).toBeNull()
    expect(parseMoveInput(START, '')).toBeNull()
  })
})

describe('describeBoard', () => {
  it('dice turno, piezas por color y última jugada', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
    expect(describeBoard(fen, 'Ra8#')).toBe(
      'Tablero. Juegan las blancas. Blancas: rey en g1; torre en a1; peones en f2, g2, h2. Negras: rey en g8; peones en f7, g7, h7. Última jugada: torre a a8, jaque mate.',
    )
  })
  it('anuncia el jaque mate', () => {
    expect(describeBoard('R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 1 1')).toContain('Jaque mate: ganan las blancas.')
  })
})

describe('spokenMove y sanOf', () => {
  it('pone la jugada en palabras', () => {
    expect(spokenMove('Nxf3+')).toBe('caballo captura en f3, jaque')
    expect(spokenMove('exd8=Q')).toBe('peón de e captura en d8, corona dama')
    expect(spokenMove('O-O')).toBe('enroque corto')
  })
  it('calcula la SAN desde la posición anterior', () => {
    expect(sanOf(START, 'g1f3')).toBe('Nf3')
    expect(sanOf(START, 'e2e5')).toBeUndefined()
  })
})
