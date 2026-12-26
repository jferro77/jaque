import { Chess } from './chessjs.ts'
import { describe, expect, it } from 'vitest'
import { boardFen, castlingRoom, parsePlacement, putPiece, setupFen, setupFromFen, setupIssue } from './positionSetup'

const START = new Chess().fen()
const issue = (fen: string) => setupIssue(setupFromFen(fen))

describe('colocar piezas', () => {
  it('ida y vuelta de un FEN', () => {
    for (const fen of [START, 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 1', '8/8/4k3/8/3B1B2/4K3/8/8 b - - 0 1']) {
      expect(setupFen(setupFromFen(fen))).toBe(fen)
      expect(boardFen(parsePlacement(fen))).toBe(fen.split(' ')[0])
    }
  })
  it('poner, cambiar y quitar; de cada rey solo queda el último', () => {
    let p = parsePlacement('4k3/8/8/8/8/8/8/4K3')
    p = putPiece(p, 'c4', 'B')
    p = putPiece(p, 'f4', 'B')
    expect(boardFen(p)).toBe('4k3/8/8/8/2B2B2/8/8/4K3')
    expect(putPiece(p, 'c4', 'B').c4).toBeUndefined()
    expect(putPiece(p, 'c4', 'n').c4).toBe('n')
    expect(putPiece(p, 'c4', null).c4).toBeUndefined()
    const moved = putPiece(p, 'g1', 'K')
    expect([moved.g1, moved.e1]).toEqual(['K', undefined])
  })
  it('los enroques solo valen con rey y torre en su sitio', () => {
    const s = setupFromFen(START)
    expect(castlingRoom(s.pieces)).toBe('KQkq')
    expect(setupFen({ ...s, pieces: putPiece(s.pieces, 'h1', null) })).toContain(' w Qkq ')
    expect(setupFen({ ...s, castling: '' })).toContain(' w - ')
  })
  it('avisa de lo que hace imposible la posición', () => {
    expect(issue(START)).toBeNull()
    expect(issue('4k3/8/8/8/8/8/8/8 w - - 0 1')).toBe('whiteKing')
    expect(issue('8/8/8/8/8/8/8/4K3 w - - 0 1')).toBe('blackKing')
    expect(issue('P3k3/8/8/8/8/8/8/4K3 w - - 0 1')).toBe('pawnRank')
    expect(issue('4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1')).toBe('whitePawns')
    expect(issue('4k3/8/8/8/8/8/NNNNNNNN/NNNNKNNN w - - 0 1')).toBeNull()
    expect(issue('4k3/8/8/8/8/N7/NNNNNNNN/NNNNKNNN w - - 0 1')).toBe('whiteMany')
    // El que no mueve está en jaque, o los reyes se tocan.
    expect(issue('4k3/8/8/8/8/8/8/4RK2 w - - 0 1')).toBe('rivalInCheck')
    expect(issue('4k3/8/8/8/8/8/8/4RK2 b - - 0 1')).toBeNull()
    expect(issue('8/8/8/3kK3/8/8/8/8 w - - 0 1')).toBe('rivalInCheck')
  })
})
