import { describe, expect, it } from 'vitest'
import { Chess as Base } from 'chess.js'
import { legalDests, landing, moveToUci, parseMoveInput } from './chess'
import { Chess, startPosition } from './chessjs'
import { STANDARD } from './gameKind'
import GAMES from './chess960.fixture.json'

const board = (fen: string) => fen.split(' ').slice(0, 2).join(' ')

/** Partidas reales de Chess.com (sin nombres), con la posición final que da su API. */
describe('960 y con ventaja: partidas reales', () => {
  it.each(GAMES)('$rules $fen', ({ fen, moves, final }) => {
    const start = startPosition(fen)!
    const c = new Chess(start)
    for (const m of moves.split(' ')) c.move(m)
    expect(board(c.fen())).toBe(final)
    // La misma línea en UCI, y deshacer hasta el principio.
    const d = new Chess(start)
    for (const m of c.history({ verbose: true })) d.move({ from: m.from, to: m.to, promotion: m.promotion })
    expect(d.fen()).toBe(c.fen())
    while (c.undo());
    expect(c.fen()).toBe(start)
  })

  it('entre ellas hay enroques de los dos bandos y lados, y con el rey o la torre ya en su sitio', () => {
    const seen = new Set<string>()
    for (const g of GAMES.filter((x) => x.rules === 'chess960')) {
      const c = new Chess(startPosition(g.fen)!)
      for (const s of g.moves.split(' ')) {
        const m = c.move(s)
        if (!m.san.startsWith('O')) continue
        const long = m.san.startsWith('O-O-O')
        seen.add(m.color + (long ? ' largo' : ' corto'))
        if (m.from[0] === (long ? 'c' : 'g')) seen.add(`${m.color} rey quieto`)
        if (m.to[0] === (long ? 'd' : 'f')) seen.add(`${m.color} torre quieta`)
      }
    }
    expect([...seen].sort()).toEqual(['b corto', 'b largo', 'b rey quieto', 'b torre quieta', 'w corto', 'w largo', 'w rey quieto', 'w torre quieta'])
  })
})

describe('Chess con 960', () => {
  // Recuentos de referencia (chessprogramming.org, Chess960 Perft Results).
  it.each([
    ['bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w HFhf - 2 9', [21, 528]],
    ['2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR w HEhe - 1 9', [21, 807]],
    ['qbbnnrkr/2pp2pp/p7/1p2pp2/8/P3PP2/1PPP1KPP/QBBNNR1R w hf - 0 9', [22, 593]],
  ])('cuenta las jugadas legales de %s', (fen, counts) => {
    const c = new Chess(fen)
    expect(counts.map((_, i) => c.perft(i + 1))).toEqual(counts)
  })

  it('una posición normal va exactamente como en chess.js', () => {
    for (const fen of [STANDARD, 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1']) {
      expect(startPosition(fen)).toBe(fen)
      expect(new Chess(fen).moves({ verbose: true }).map((m) => m.lan + m.after)).toEqual(new Base(fen).moves({ verbose: true }).map((m) => m.lan + m.after))
    }
  })

  it('no enroca a través de un jaque ni destapando a su propio rey', () => {
    // Al irse la torre de b1, la negra de a1 daría jaque por la fila.
    expect(new Chess('4k3/8/8/8/8/8/8/rR1K4 w B - 0 1').moves()).not.toContain('O-O-O')
    expect(new Chess('2r1k3/8/8/8/8/8/8/RK6 w A - 0 1').moves()).not.toContain('O-O-O')
    expect(new Chess('4k3/8/8/8/8/8/8/RK6 w A - 0 1').moves()).toContain('O-O-O')
  })

  it('en el tablero, el rey enroca yendo a su torre o a donde acaba', () => {
    const fen = '4k3/8/8/8/8/8/8/RK3R2 w FA - 0 1'
    const c = new Chess(fen)
    const dests = legalDests(c).get('b1')!
    expect(dests).toContain('f1')
    expect(dests).toContain('g1')
    expect(dests).toContain('a1')
    // A una casilla de distancia es un paso normal del rey.
    expect(new Chess(fen).move({ from: 'b1', to: 'c1' }).san).toBe('Kc1')
    const m = new Chess(fen).move({ from: 'b1', to: 'g1' })
    expect([m.san, moveToUci(m), landing(moveToUci(m), m.san)]).toEqual(['O-O', 'b1f1', 'g1'])
    expect(parseMoveInput(fen, '0-0')).toBe('b1f1')
  })

  it('en ajedrez normal acepta también el enroque escrito hasta la torre', () => {
    const c = new Chess('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1')
    expect(moveToUci(c.move({ from: 'e1', to: 'h1' }))).toBe('e1g1')
  })
})

describe('startPosition', () => {
  it('quita los enroques imposibles y pone la columna de la torre si hace falta', () => {
    expect(startPosition('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w KQkq - 0 1')).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1')
    expect(startPosition('bqnbnrkr/pppppppp/8/8/8/8/PPPPPPPP/BQNBNRKR w KQkq - 0 1')).toBe('bqnbnrkr/pppppppp/8/8/8/8/PPPPPPPP/BQNBNRKR w HFhf - 0 1')
    expect(startPosition('esto no es un FEN')).toBeNull()
  })
})
