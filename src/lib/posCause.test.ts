import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { moveIdea, preventIdea } from './moveWhy'
import { passedPawns, pinsOn, positionalCause } from './posCause'
import { buildReview, explain, nearestEdge, TUNING, type MoveReview, type PositionEval } from './review'

/** Jugadas reales del banco de Chess.com, con las líneas del motor. */
const cause = (fen: string, played: string, best: string, loss = 0.1) => {
  const [uci, ...reply] = played.split(' ')
  return positionalCause(fen, uci, reply, best.split(' '), true, loss)
}

const move = (x: Partial<MoveReview>): MoveReview =>
  ({ ply: 24, san: '', uci: '', color: 'w', cls: 'mistake', wpBefore: 0.5, wpAfter: 0.4, evalAfter: { cp: 0 }, bestUci: null, bestPv: [], replyPv: [], allowed: [], missed: [], ...x }) as MoveReview

describe('causas de posición', () => {
  it('perder el enroque', () => {
    const c = cause('r1bqk2r/ppp2pbp/2n5/8/2pp4/5N2/PPP2PPP/RNBQK2R w KQkq - 0 8', 'c1f4 d8e7 e1f1 c8e6 c2c3 e8c8', 'e1g1 e8g8 c1f4 f8e8 b1d2 c4c3')
    expect(c).toEqual({ kind: 'castling', text: 'Te quedas sin enrocar: 8… De7+ 9. Rf1.' })
  })

  it('perder un tiempo', () => {
    const c = cause('r3k1r1/p2b1p1p/4q1p1/1Q6/4P3/8/PPP2PPP/R3K2R w KQq - 1 18', 'b5b7 d7c6 b7b4 a7a5 b4d4 a8d8', 'b5d5 e6d5 e4d5 a8c8 a1c1 c8c4')
    expect(c?.kind).toBe('tempo')
  })

  it('una pieza clavada por la respuesta', () => {
    const c = cause('rnbq1rk1/pp2bppp/2p2n2/3pN3/3PP3/2N2P2/PPP1B1PP/R1BQK2R b KQ - 1 9', 'e7d6 c1g5 f8e8 e4d5 c6d5 f3f4', 'c6c5 c1e3 d5e4 f3e4 c5d4 d1d4 b8c6 e5c6')
    expect(c?.text).toBe('Te clavan el caballo de f6: 10. Ag5.')
  })

  const DOUBLED = ['r1bq1rk1/pp1nbppp/2p1pn2/3p4/2PP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 7 8', 'f3e5 d7e5 d4e5 f6d7 f2f4 d7c5', 'd1c2 h7h6 b2b3 b7b6 f1e1 c8b7'] as const
  it('peones doblados que la mejor evitaba', () => {
    expect(cause(...DOUBLED)?.text).toBe('Te quedan peones doblados en la columna e: 8… Cxe5 9. dxe5.')
  })

  it('un detalle de peones no explica un fallo grande', () => {
    expect(cause(...DOUBLED, 0.3)).toBeNull()
  })

  it('lo que también pasa con la mejor no es la causa', () => {
    expect(positionalCause(DOUBLED[0], 'f3e5', DOUBLED[1].split(' ').slice(1), DOUBLED[1].split(' '))).toBeNull()
  })

  it('un rey que se mueve solo no queda «con menos peones»', () => {
    const c = cause('8/2p1r2k/Q4npp/2P1q3/8/7P/PP4P1/R1B3K1 w - - 7 34', 'a6f1 e5d4 g1h2 f6h5 c5c6 d4e5', 'a6c4 e5e1 c4f1 e1e5 f1f2 g6g5')
    expect(c?.kind).not.toBe('exposed')
  })

  it('clavadas y peones pasados', () => {
    expect(pinsOn(new Chess('4k3/4n3/8/8/8/8/8/K3R3 b - - 0 1'), 'b').map((p) => p.pinned.square)).toEqual(['e7'])
    // La torre clavada puede comerse a la que la clava: no cuenta.
    expect(pinsOn(new Chess('4k3/4r3/8/8/8/8/8/K3R3 b - - 0 1'), 'b')).toEqual([])
    expect(passedPawns(new Chess('4k3/p7/8/1P5P/8/8/8/4K3 w - - 0 1'), 'w')).toEqual(['h5'])
  })
})

describe('ideas nuevas', () => {
  it('evita la respuesta que castiga la jugada hecha', () => {
    const fen = 'r1bqk2r/pppp1ppp/1bn2n2/4p3/1PB1P3/2P2N2/P2P1PPP/RNBQK2R w KQkq - 1 6'
    expect(preventIdea(fen, 'd2d3', 'e1g1', 'f6e4')?.text).toBe('evita 6… Cxe4')
    // Si la respuesta sigue siendo igual de buena, no la evita.
    expect(preventIdea(fen, 'a2a4', 'e1g1', 'f6e4')).toBeNull()
  })

  it('comer con otra pieza', () => {
    expect(preventIdea('r1bqk1nr/pppn1pbp/3p2p1/4P3/4P3/2N1BN2/PPP2PPP/R2QKB1R b KQkq - 0 6', 'd6e5', 'd7e5')?.text).toBe('come con el peón')
  })

  it('un peón que come no «avanza»', () => {
    expect(moveIdea('rnbqkbnr/ppp2ppp/3p4/8/2B1P3/2p2N2/PP3PPP/RNBQK2R b KQkq - 1 5', ['c3b2'])?.text).not.toMatch(/avanza/)
  })
})

describe('por qué esta clase', () => {
  const ev = (cp: number, pv: string[], ...more: [number, string][]): PositionEval => ({ depth: 16, lines: [{ cp, pv }, ...more.map(([c, u]) => ({ cp: c, pv: [u] }))] })

  it('frontera más cercana', () => {
    expect(nearestEdge(0.085)).toEqual({ cls: 'mistake', by: -0.005 })
    expect(nearestEdge(TUNING.inaccuracy + 0.01)).toEqual({ cls: 'inaccuracy', by: 0.01 })
  })

  const miss = (reason: MoveReview['reason'], cls: MoveReview['cls'] = 'good') =>
    explain(move({ cls: 'miss', reason, fenBefore: '4k3/8/8/8/8/8/P7/4K2R w K - 0 20', uci: 'a2a3', san: 'a3', replyPv: ['e8e7'], bestUci: 'a2a4', bestPv: ['a2a4', 'e8e7'] }), undefined, true, { san: 'Kd7', uci: 'd8d7', evalAfter: { cp: 900 }, cls })
  const edge = { cls: 'inaccuracy', by: 0.1 } as const

  it('Oportunidad perdida solo culpa al rival si falló de verdad', () => {
    expect(miss({ rule: 'gift', loss: 0.2, edge })).toMatch(/^El rival acababa de fallar con 19… Rd7 y no lo aprovechas\./)
    expect(miss({ rule: 'won', loss: 0.2, edge })).toMatch(/^Ibas ganando y dejas escapar buena parte de la ventaja\./)
    expect(miss({ rule: 'mateLost', loss: 0.2, edge })).not.toMatch(/acababa de fallar|Ibas ganando/)
  })

  it('las revisiones guardadas sin motivo miran la jugada anterior', () => {
    expect(miss(undefined)).not.toMatch(/acababa de fallar/)
    expect(miss(undefined, 'blunder')).toMatch(/acababa de fallar/)
  })

  it('perder un mate sin regalo previo queda anotado como tal', () => {
    const r = buildReview({ gameId: 'm', startFen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', moves: ['h3'], bookPlies: 0, evals: [{ depth: 16, lines: [{ mate: 1, pv: ['a1a8'] }] }, ev(-500, ['h7h6'])] })
    expect(r.moves[0].cls).toBe('miss')
    expect(r.moves[0].reason?.rule).toBe('mateLost')
    expect(explain(r.moves[0])).toBe('Tenías mate: 1. Ta8#.')
  })

  it('Gran jugada dice qué pasaba con la segunda', () => {
    const second = (cp: number) => explain(move({ cls: 'great', fenBefore: '3rk3/8/8/8/3N4/8/7P/4K3 w - - 0 1', uci: 'd4f3', san: 'Nf3', replyPv: ['d8d7'], bestUci: 'd4f3', bestPv: ['d4f3', 'd8d7'], reason: { rule: 'only', loss: 0, edge, second: { cp, pv: ['h2h3', 'd8d4', 'e1e2'] } } }))
    expect(second(-500)).toMatch(/Solo servía esta: hasta la segunda mejor, 1\. h3, perdía el caballo\.$/)
  })

  it('una Buena que lo es por estar ya perdido, lo dice', () => {
    const text = explain(move({ cls: 'good', reason: { rule: 'mateLate', loss: 0, edge }, fenBefore: '4k3/8/8/8/8/8/P7/4K2R w K - 0 20', uci: 'a2a3', san: 'a3', replyPv: ['e8e7'], bestUci: 'a2a4', bestPv: ['a2a4', 'e8e7'] }))
    expect(text).toMatch(/^La partida ya estaba perdida\./)
  })

  it('sin causa comprobable, lo dice', () => {
    const text = explain(move({ fenBefore: '6k1/p3rpbp/2p3b1/3q4/R7/3p1NNP/P4PPK/3Q4 w - - 2 29', uci: 'a4a3', san: 'Ra3', cls: 'inaccuracy', replyPv: 'c6c5 a3a5 g7c3 a5a4 d3d2 a4a6'.split(' '), bestUci: 'd1c1', bestPv: 'd1c1 h7h6 h3h4 e7d7 g3f1 c6c5'.split(' ') }))
    expect(text).toMatch(/No veo una causa clara: sigue 29… c5 30\. Ta5\./)
  })
})
