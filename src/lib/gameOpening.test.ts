/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { sanLineToUci } from './chess'
import { gameOpening, openingFamily, openingIndex, practiceLine, theoryFen } from './gameOpening'

const index = openingIndex(JSON.parse(readFileSync('public/data/openings.json', 'utf8')).openings)
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const san = (s: string) => s.split(' ')
const line = (s: string, color: 'white' | 'black') => ({ id: s, uci: sanLineToUci(START, san(s)), color })

describe('gameOpening', () => {
  it('da la última posición con nombre, aunque la partida siga', () => {
    const o = gameOpening(san('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h4 h5'), index)
    expect(o).toMatchObject({ name: 'Sicilian Defense: Najdorf Variation', eco: 'B90', ply: 10, since: 2 })
  })

  it('reconoce las transposiciones: mismo nombre con otro orden de jugadas', () => {
    const a = gameOpening(san('d4 d5 c4 e6 Nc3 Nf6'), index)
    const b = gameOpening(san('c4 Nf6 Nc3 e6 d4 d5'), index)
    expect(a?.name).toMatch(/^Queen's Gambit Declined/)
    expect(b).toMatchObject({ name: a!.name, eco: a!.eco, ply: 6 })
  })

  it('partida muy corta: lo que haya dado tiempo a jugar', () => {
    expect(gameOpening(['e4'], index)).toMatchObject({ name: "King's Pawn Game", ply: 1 })
  })

  it('sin jugadas, o sin posiciones conocidas, no se inventa nada', () => {
    expect(gameOpening([], index)).toBeNull()
    expect(gameOpening(san('e4 e5'), new Map())).toBeNull()
  })

  it('si no empezó en la posición inicial, nada (aunque la primera jugada fuera legal)', () => {
    expect(gameOpening(san('Ra8+ Kh7'), index)).toBeNull()
    expect(gameOpening(san('e4 Kd4 Kf5'), index)).toBeNull()
  })

  it('la familia es el nombre corto, en los dos idiomas', () => {
    expect(openingFamily('Sicilian Defense: Najdorf Variation', 'es')).toBe('Defensa Siciliana')
    expect(openingFamily('Sicilian Defense: Najdorf Variation', 'en')).toBe('Sicilian Defense')
    expect(openingFamily('London System, with Bd3', 'en')).toBe('London System')
  })

  it('la posición de práctica es donde acaba la teoría', () => {
    expect(theoryFen(san('e4 c5 h4'), 2)).toMatch(/^rnbqkbnr\/pp1ppppp\/8\/2p5\/4P3\/8\/PPPP1PPP\/RNBQKBNR w/)
  })
})

describe('practiceLine', () => {
  const italian = line('e4 e5 Nf3 Nc6 Bc4 Bc5 c3', 'white')
  const twoKnights = line('e4 e5 Nf3 Nc6 Bc4 Nf6 d3', 'white')
  const black = line('e4 e5 Nf3 Nc6 Bc4 Nf6', 'black')
  const game = san('e4 e5 Nf3 Nc6 Bc4 Nf6 O-O')

  it('elige la que más coincide, y solo de tu color', () => {
    const o = gameOpening(game, index)!
    expect(practiceLine(game, o, 'white', [italian, twoKnights, black])).toBe(twoKnights)
    expect(practiceLine(game, o, 'black', [italian, twoKnights, black])).toBe(black)
  })

  it('una línea que solo comparte las primeras jugadas no es esa apertura', () => {
    const g = san('e4 c5 Nf3')
    expect(practiceLine(g, gameOpening(g, index)!, 'white', [italian])).toBeUndefined()
  })

  it('vale otra variante de la misma apertura, pero no salir solo con el mismo peón', () => {
    const najdorf = line('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'black')
    const dragon = san('e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6')
    expect(practiceLine(dragon, gameOpening(dragon, index)!, 'black', [najdorf])).toBe(najdorf)
    const queen = san('e4 e5 Qh5 Nc6')
    expect(practiceLine(queen, gameOpening(queen, index)!, 'white', [italian])).toBeUndefined()
  })

  it('vale por transposición', () => {
    const g = san('c4 Nf6 Nc3 e6 d4 d5')
    const qgd = line('d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'black')
    expect(practiceLine(g, gameOpening(g, index)!, 'black', [qgd])).toBe(qgd)
  })
})
