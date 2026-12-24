import { describe, expect, it } from 'vitest'
import { evenTrade, lineBalance, materialCost, moveIdea } from './moveWhy'
import { buildReview, explain, type MoveReview } from './review'
import { explainWrong } from './whyWrong'

/** Posiciones de partidas reales del banco de Chess.com. */
const KNIGHT_TRADE = '4r1k1/pp3p1p/2p2np1/q7/5B2/2P2Q1P/P4PP1/4R1K1 w - - 0 25'

/** Ficha mínima de una jugada para `explain`. */
const move = (x: Partial<MoveReview>): MoveReview =>
  ({ ply: 24, san: '', uci: '', color: 'w', cls: 'mistake', evalAfter: { cp: 0 }, bestUci: null, bestPv: [], replyPv: [], allowed: [], missed: [], ...x }) as MoveReview

describe('saldo de una línea', () => {
  // Alfil de g5 por caballo de f6, y el alfil de e7 recaptura.
  const fen = 'r2q1rk1/pppbbppp/2np1n2/4p1B1/4P3/2NP1N2/PPP1BPPP/R2Q1RK1 w - - 0 8'
  it('un cambio de alfil por caballo queda en cero', () => {
    const b = lineBalance(fen, ['g5f6', 'e7f6', 'c3d5'])!
    expect(b.net).toBe(0)
    expect(b.lost).toEqual([])
    expect(b.got).toEqual([])
    expect(evenTrade(fen, 'g5f6', ['e7f6'])).toEqual({ gave: 'b', took: 'n' })
  })

  it('una línea cortada tras capturar cuenta que aún se puede recuperar', () => {
    expect(lineBalance(fen, ['g5f6'])).toBeNull()
  })

  it('una pieza que se recupera tras una jugada intermedia no está perdida', () => {
    // Partida real: 12.Ah5 Cxe5 13.Te1 Dd6 14.Txe5 Txe5 15.dxe5, y la línea guardada acaba ahí. Decía «Pierdes el caballo».
    const real = 'r1b1r1k1/pppnqpp1/5n1p/3pN3/3P3B/2P5/P1P1BPPP/R2Q1RK1 w - - 4 12'
    const reply = ['d7e5', 'f1e1', 'e7d6', 'e1e5', 'e8e5', 'd4e5']
    expect(materialCost(real, 'e2h5', reply, ['f2f4', 'e7f8', 'd1d3'])).toBeNull()
    const text = explain(move({ fenBefore: real, uci: 'e2h5', san: 'Bh5', replyPv: reply, bestUci: 'f2f4', bestPv: ['f2f4', 'e7f8', 'd1d3'], evalAfter: { cp: -95 } }))
    expect(text).not.toMatch(/Pierdes|No pierdes material/)
    // Partida del banco: la dama se come gratis, aunque el rival la devuelva luego por torre y caballo.
    const free = 'r4rk1/ppp2pp1/2n1b2p/8/2Q5/2P1qN2/PP4PP/RN3R1K w - - 2 16'
    expect(materialCost(free, 'c4e2', ['e3e2', 'b1d2', 'f8d8', 'f1e1', 'd8d2', 'e1e2'], ['c4h4'])!.text).toMatch(/^Tu dama en e2 se puede comer gratis/)
    // Si nadie la recupera, sí está perdida.
    expect(lineBalance(real, ['e2h5', 'd7e5', 'f1e1', 'e7d6'])!.net).toBe(-3)
  })

  it('el cambio no se explica como pieza sin defensa', () => {
    expect(materialCost(fen, 'g5f6', ['e7f6', 'c3d5'])).toBeNull()
    const text = explain(move({ fenBefore: fen, uci: 'g5f6', san: 'Bxf6', replyPv: ['e7f6', 'c3d5'], bestUci: 'c3d5', bestPv: ['c3d5'], evalAfter: { cp: -80 } }), undefined, true, {
      san: 'Bd7',
      uci: 'c8d7',
      evalAfter: { cp: 20 },
    })
    expect(text).toMatch(/^Cambiar alfil por caballo no pierde material\. Pasas de igualdad a ligera desventaja\./)
    expect(text).not.toMatch(/sin defensa|Pierdes|gratis/)
  })

  it('en los puzzles el cambio tampoco es una pieza perdida', () => {
    expect(explainWrong({ fen, wrong: 'g5f6', reply: { cp: 0, pv: ['e7f6', 'c3d5'] }, correct: ['c3d5'] }).refutation).toMatch(/solo cambia alfil por caballo/)
    expect(explainWrong({ fen, wrong: 'g5f6', correct: ['c3d5'] }).refutation).not.toMatch(/puede ganar/)
  })

  it('los temas guardados no cuentan el cambio como pieza colgada', () => {
    const r = buildReview({
      gameId: 'x',
      startFen: fen,
      moves: ['Bxf6'],
      evals: [
        { depth: 16, lines: [{ cp: 100, pv: ['c3d5'] }] },
        { depth: 16, lines: [{ cp: 150, pv: ['e7f6', 'c3d5'] }] },
      ],
      bookPlies: 0,
    })
    // Un cambio no pierde material: Error, no Error grave.
    expect(r.moves[0].cls).toBe('mistake')
    expect(r.moves[0].allowed).toEqual(['positional'])
  })
})

describe('cómo se pierde el material', () => {
  it('pieza que se deja comer gratis', () => {
    const c = materialCost('4k3/8/8/3q4/8/8/8/4K2R w - - 0 1', 'h1h5', ['d5h5'])!
    expect(c.kind).toBe('free')
    expect(c.text).toBe('Tu torre en h5 se puede comer gratis: 1… Dxh5.')
    expect(materialCost('4k3/8/8/3q4/8/8/8/4K2R w - - 0 1', 'h1h5', ['d5h5'], [], false)!.text).toMatch(/^Su torre en h5/)
  })

  it('cambio malo: torre por caballo', () => {
    const c = materialCost('4k3/8/2p5/3n4/8/8/8/3RK3 w - - 0 1', 'd1d5', ['c6d5'])!
    expect(c.kind).toBe('badTrade')
    expect(c.text).toBe('Das la torre y solo recibes el caballo: 1… cxd5.')
  })

  it('al irse el defensor', () => {
    // La torre de d1 defendía el caballo de d4 de la torre de d8.
    const c = materialCost('3rk3/8/8/8/3N4/8/8/3RK3 w - - 0 1', 'd1a1', ['d8d4'])!
    expect(c.kind).toBe('undefended')
    expect(c.text).toMatch(/Al mover la torre queda sin defensa el caballo de d4/)
  })

  it('una amenaza que se ignora', () => {
    const c = materialCost('3rk3/8/8/8/3N4/8/7P/4K3 w - - 0 1', 'h2h3', ['d8d4'])!
    expect(c.kind).toBe('ignored')
    expect(c.text).toMatch(/Había que salvar el caballo de d4/)
  })

  it('un doble ataque', () => {
    // 1. Tb1 Cc2+ y cae la torre de a1… aquí, la de a3.
    const c = materialCost('4k3/8/8/8/3n4/R7/7P/4K3 w - - 0 1', 'h2h3', ['d4c2', 'e1d2', 'c2a3'])!
    expect(c.kind).toBe('fork')
    expect(c.text).toMatch(/^Doble ataque con 1… Cc2\+: el rey y la torre\. Pierdes la torre/)
  })

  it('lo que también se perdía con la mejor jugada no se achaca a esta', () => {
    expect(materialCost('3rk3/8/8/8/3N4/8/7P/4K3 w - - 0 1', 'h2h3', ['d8d4'], ['h2h4', 'd8d4'])).toBeNull()
  })
})

describe('para qué sirve la mejor', () => {
  it('recuperar no es ganar', () => {
    const fen = 'r2q1rk1/pppb1ppp/2np1b2/4p3/4P3/2NP1N2/PPP1BPPP/R2Q1RK1 w - - 0 9'
    expect(moveIdea(fen, ['c3d5'])?.kind).not.toBe('win')
    expect(moveIdea('4k3/8/8/8/3n4/4P3/8/4K3 w - - 0 1', ['e3d4'], 'd4')?.text).toBe('recupera el caballo')
    expect(moveIdea('4k3/8/8/8/3n4/4P3/8/4K3 w - - 0 1', ['e3d4'])?.text).toBe('gana el caballo')
  })

  it('un jaque no se cuenta como amenaza de mate', () => {
    expect(moveIdea('8/8/8/8/1p3pk1/3K4/8/4q3 b - - 1 61', ['e1c3'])?.kind).not.toBe('threatMate')
  })

  it('no presume de salvar la dama si la jugada hecha también la salvaba', () => {
    const fen = 'r1bq1rk1/4nppn/p2p3p/1p1P4/2p1P3/PQ2BN2/P3BPPP/R4RK1 w - - 0 17'
    const text = explain(move({ fenBefore: fen, uci: 'b3c3', san: 'Qc3', replyPv: ['h7f6'], bestUci: 'b3b2', bestPv: ['b3b2', 'h7f6'] }))
    expect(text).not.toMatch(/pone a salvo/)
    expect(text).toMatch(/Mejor era 17\. Db2/)
  })

  it('un mate largo que se escapa se dice aunque la línea no llegue al final', () => {
    const text = explain(move({ fenBefore: '6k1/8/8/8/8/8/R7/1R4K1 w - - 0 1', uci: 'g1g2', san: 'Kg2', replyPv: ['g8f7'], bestUci: 'a2a7', bestPv: ['a2a7'], missed: ['mate'], cls: 'miss' }))
    expect(text).toMatch(/Tenías mate: 1\. Ta7\.$/)
  })

  it('sin una idea comprobable no la inventa', () => {
    expect(moveIdea(KNIGHT_TRADE, ['a2a3'])).toBeNull()
  })
})
