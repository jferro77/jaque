import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { pgnDate, toPgn } from './share'

const START = new Chess().fen()

describe('PGN para compartir (MEJ-004)', () => {
  it('partida desde el inicio, con cabeceras y resultado', () => {
    const pgn = toPgn(START, ['e4', 'e5', 'Nf3'], { white: 'Ana', black: 'Leo', result: '1-0', date: '2026.01.02' })
    expect(pgn).toContain('[White "Ana"]')
    expect(pgn).toContain('1. e4 e5 2. Nf3 1-0')
    expect(pgn).not.toContain('[FEN')
    const back = new Chess()
    back.loadPgn(pgn)
    expect(back.history()).toEqual(['e4', 'e5', 'Nf3'])
  })
  it('línea desde otra posición en UCI: lleva FEN y se para en una ilegal', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
    const pgn = toPgn(fen, ['a1a8', 'e2e4'])
    expect(pgn).toContain(`[FEN "${fen}"]`)
    expect(pgn).toContain('Ra8#')
    expect(pgn.trim().endsWith('*')).toBe(true)
  })
  it('fecha PGN', () => {
    expect(pgnDate(new Date(2026, 2, 5).getTime())).toBe('2026.03.05')
  })
})
