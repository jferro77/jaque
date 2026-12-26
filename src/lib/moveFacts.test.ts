import { Chess } from './chessjs.ts'
import { afterEach, describe, expect, it } from 'vitest'
import en from '../i18n/en'
import { setLangForTests } from '../i18n'
import { playUci } from './chess'
import { extraFact, isOutpost, planAfter, planText, quietFacts } from './moveFacts'
import { materialCost, moveIdea } from './moveWhy'
import { positionalCause } from './posCause'
import { explain, explainParts, type MoveReview } from './review'

/** Todos los rasgos de una jugada (con la respuesta, si importa). */
const facts = (fen: string, ...line: string[]) => {
  const before = new Chess(fen)
  const after = new Chess(fen)
  const m = playUci(after, line[0])!
  return [...quietFacts(before, m, after, line)]
}
const kinds = (fen: string, ...line: string[]) => facts(fen, ...line).map((f) => f.kind)
const text = (kind: string, fen: string, ...line: string[]) => facts(fen, ...line).find((f) => f.kind === kind)?.text

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

const move = (x: Partial<MoveReview>): MoveReview =>
  ({ ply: 24, san: '', uci: '', color: 'w', cls: 'best', wpBefore: 0.5, wpAfter: 0.5, evalAfter: { cp: 0 }, bestUci: null, bestPv: [], replyPv: [], allowed: [], missed: [], ...x }) as MoveReview

describe('qué hace una jugada tranquila', () => {
  it('peón al centro, y no «da una salida al rey»', () => {
    expect(moveIdea(START, ['e2e4', 'e7e5'])?.text).toBe('ocupa el centro con un peón')
    expect(kinds(START, 'a2a4')).not.toContain('center')
  })

  it('deja libre el enroque solo cuando era lo último que lo impedía', () => {
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
    expect(kinds(fen, 'f1c4')).toContain('ready')
    expect(kinds(fen, 'b1c3')).not.toContain('ready')
    expect(kinds(fen.replace('KQkq', 'kq'), 'f1c4')).not.toContain('ready')
  })

  it('un caballo en una casilla de la que ningún peón lo echa', () => {
    const fen = '4k3/pp3ppp/8/8/4P3/2N5/PPP2PPP/4K3 w - - 0 20'
    expect(text('outpost', fen, 'c3d5')).toBe('planta el caballo en d5, donde ningún peón lo puede echar')
    // Con un peón en c7, …c6 lo echaría; y sin apoyo de peón tampoco cuenta.
    expect(kinds('4k3/ppp2ppp/8/8/4P3/2N5/PPP2PPP/4K3 w - - 0 20', 'c3d5')).not.toContain('outpost')
    expect(isOutpost(new Chess('4k3/pp3ppp/8/3N4/8/8/PPP2PPP/4K3 b - - 0 20'), 'd5', 'w')).toBe(false)
  })

  it('evita un doble ataque de caballo', () => {
    // …Cc2+ atacaría el rey y la torre.
    const fen = '4k3/7p/8/8/3n4/8/7P/R3K3 w - - 0 1'
    expect(text('stopFork', fen, 'e1d1')).toBe('evita el doble ataque en c2')
    expect(kinds(fen, 'h2h3')).not.toContain('stopFork')
  })

  it('evita un mate, y solo si de verdad lo había', () => {
    const fen = '4r1k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
    // La torre de a1 ya defiende la primera fila: no hay mate que evitar.
    expect(moveIdea(fen, ['h2h3'])?.kind).not.toBe('stopMate')
    expect(moveIdea('4r1k1/5ppp/8/8/8/8/R4PPP/6K1 w - - 0 1', ['h2h3'])?.kind).toBe('stopMate')
  })

  it('bloquea un peón pasado, pero no uno que apenas ha salido', () => {
    expect(text('blockade', '4k3/8/8/8/8/2p5/8/R3K3 w - - 0 40', 'a1c1')).toBeUndefined()
    expect(text('blockade', '4k3/8/8/8/2p5/8/8/R3K1B1 w - - 0 40', 'a1a3')).toBeUndefined()
    expect(text('blockade', '4k3/8/8/8/8/2p5/8/3RK3 w - - 0 40', 'd1d2')).toBeUndefined()
    expect(text('blockade', '4k3/8/8/8/8/2p5/8/1R2K3 w - - 0 40', 'b1b2')).toBeUndefined()
    expect(text('blockade', '4k3/8/8/8/2p5/8/4N3/4K3 w - - 0 40', 'e2c3')).toBe('bloquea el peón pasado de c4')
  })

  it('un peón pasado que se come enseguida no es un logro', () => {
    expect(kinds('4k3/2p5/8/3p4/2P5/8/8/4K3 w - - 0 40', 'c4d5')).not.toContain('passed')
    expect(kinds('4k3/8/8/3p4/2P5/8/8/4K3 w - - 0 40', 'c4d5')).toContain('passed')
  })

  it('un cambio que dobla los peones', () => {
    const fen = 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'
    expect(text('damage', '6k1/2p5/2nq4/1B6/8/8/8/4K3 w - - 0 20', 'b5c6', 'd6c6')).toBeUndefined()
    expect(text('damage', fen, 'b5c6', 'd7c6')).toBe('dobla los peones de la columna c')
    expect(extraFact(fen, ['b5c6', 'd7c6'], moveIdea(fen, ['b5c6', 'd7c6'])!)?.kind).toBe('damage')
  })

  it('lo que haría una pieza que se recaptura no cuenta', () => {
    // Axc6 «presiona» a7 o b7 desde c6, pero el alfil desaparece.
    expect(kinds('r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4', 'b5c6', 'd7c6')).not.toContain('press')
  })

  it('le quita una casilla a un caballo', () => {
    const fen = 'r1bqk1nr/ppppppbp/2n3p1/8/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
    expect(text('deny', fen, 'a2a3')).toBe('no deja que el caballo vaya a b4')
    expect(kinds(fen, 'g2g3')).not.toContain('deny')
  })

  it('presionar exige tantos atacantes como defensores', () => {
    expect(kinds('4k3/pp6/2p5/8/8/8/8/2R1K3 w - - 0 30', 'c1c2')).not.toContain('press')
    expect(kinds('8/1p1k4/2p5/8/8/8/2B5/R3K3 w - - 0 30', 'c2e4')).not.toContain('press')
    expect(kinds('8/6k1/2p5/8/8/8/2B5/R3K3 w - - 0 30', 'c2f5')).not.toContain('press')
    expect(kinds('8/6k1/1pp5/8/8/8/8/3RK3 w - - 0 30', 'd1d6')).toContain('press')
  })

  it('la oposición, solo en finales de peones y con los reyes enfrentados', () => {
    expect(kinds('8/4k3/8/8/4K3/4P3/8/8 w - - 0 50', 'e4e5')).toContain('opposition')
    expect(kinds('8/3k4/8/8/4K3/4P3/8/8 w - - 0 50', 'e4e5')).not.toContain('opposition')
    expect(kinds('r7/4k3/8/8/4K3/4P3/8/8 w - - 0 50', 'e4e5')).not.toContain('opposition')
  })
})

describe('el plan que sigue', () => {
  const ITALIAN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'

  it('una jugada que vale conteste lo que conteste el rival', () => {
    const steps = planAfter(ITALIAN, 'f1c4', ['f8c5', 'e1g1', 'g8f6'])
    expect(planText(steps)).toBe('Plan: 4. O-O: enroca y resguarda el rey.')
  })

  it('si depende de la respuesta, lo dice', () => {
    // 1. Ce5 no ataca nada; tras 1… Dd7 el caballo la gana.
    const steps = planAfter('3qk3/8/8/8/8/5N2/8/4K3 w - - 0 1', 'e1e2', ['d8d7', 'f3e5', 'd7e7'])
    expect(steps[0]?.after).toBe('1… Dd7')
    expect(planText(steps)).toMatch(/^Si 1… Dd7, sigue 2\. Ce5: ataca/)
  })

  it('sin línea, sin una idea clara o si solo reacciona, no hay plan', () => {
    expect(planAfter(ITALIAN, 'f1c4', [])).toEqual([])
    expect(planText([])).toBe('')
    // Recuperar una pieza no es un plan.
    expect(planAfter('4k3/8/8/3n4/8/4N3/3P4/4K3 w - - 0 1', 'e1f2', ['d5e3', 'd2e3'])).toEqual([])
  })
})

describe('cómo se pierde el material en dos tiempos', () => {
  it('una amenaza de mate que no deja salvar la pieza', () => {
    const loss = materialCost('6k1/5ppp/8/8/3q4/8/R4PPP/N5K1 w - - 0 1', 'h2h3', ['d4d1', 'g1h2', 'd1a1', 'a2a1'])
    // La torre recupera: no se pierde nada, y no se inventa una causa.
    expect(loss?.kind).not.toBe('mateThreat')
  })

  it('un doble ataque que llega tras una jugada intermedia', () => {
    const loss = materialCost('4k3/8/8/1n6/8/R7/7P/4K3 w - - 0 1', 'h2h3', ['b5d4', 'h3h4', 'd4c2', 'e1d2', 'c2a3'])
    expect(loss?.kind).toBe('fork')
    expect(loss?.text).toMatch(/^Doble ataque con 2… Cc2\+/)
  })
})

describe('atraso en el desarrollo', () => {
  it('sale si con la mejor no pasaba, y no fuera de la apertura', () => {
    const args = ['a2a3', ['g8f6', 'h2h3', 'f8c5', 'a3a4', 'd7d6'], ['g1f3', 'g8f6', 'f1c4', 'f8c5', 'd2d3', 'd7d6']] as const
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 2 3'
    expect(positionalCause(fen, args[0], [...args[1]], [...args[2]])?.kind).toBe('behind')
    expect(positionalCause(fen.replace(/3$/, '30'), args[0], [...args[1]], [...args[2]])?.kind).not.toBe('behind')
  })
})

describe('la ficha', () => {
  afterEach(() => setLangForTests('es'))
  const castle = move({ fenBefore: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', uci: 'e1g1', san: 'O-O', bestUci: 'e1g1', bestPv: ['e1g1', 'g8f6', 'd2d3'], replyPv: ['g8f6', 'd2d3', 'd7d6'] })

  it('una buena dice qué consigue, sin la coletilla de siempre', () => {
    const { main, better } = explainParts(castle)
    expect(main).toMatch(/^Enroca y resguarda el rey/)
    expect(main).not.toMatch(/No había nada mejor/)
    expect(better).toBe('')
  })

  it('una de teoría también dice para qué sirve', () => {
    expect(explain({ ...castle, cls: 'book' }, 'Italiana')).toMatch(/^Enroca y resguarda el rey.*Sigue la teoría: Italiana\./)
  })

  it('en un fallo sin causa cuenta con qué sigue el rival', () => {
    // Partida del banco: 9… a6 10. Cc2 y 11. b4 gana un tiempo con el alfil de c5.
    const m = move({ cls: 'mistake', color: 'b', fenBefore: 'r1bq1rk1/ppp2ppn/2np3p/2b1p3/2B1P3/N1PP1N2/PP3PPP/R1BQ1RK1 b - - 2 9', uci: 'a7a6', san: 'a6', bestUci: 'c5a3', bestPv: 'c5a3 b2a3 c6a5 c4b3 a5b3 a2b3'.split(' '), replyPv: 'a3c2 c8g4 b2b4 c5a7 c2e3 g4h5'.split(' ') })
    expect(explain(m)).toMatch(/El rival juega 10\. Cc2 y luego 11\. b4: ataca el alfil de c5\./)
    // Si el rival también haría eso contra la mejor, no explica nada.
    expect(explain({ ...m, bestPv: ['c5a3', 'a3c2'] })).not.toMatch(/y luego/)
  })

  it('en jaque, salir de él no es mérito de la mejor', () => {
    const m = move({ cls: 'mistake', fenBefore: '4r1k1/8/8/8/8/8/3P4/4K3 w - - 0 30', uci: 'e1d1', san: 'Kd1', bestUci: 'e1f2', bestPv: ['e1f2', 'e8d8', 'd2d3'], replyPv: ['e8d8', 'd1c2'] })
    expect(explainParts(m).better).not.toMatch(/saca el rey del jaque/)
  })

  it('en inglés no queda nada en español', () => {
    setLangForTests('en', en)
    expect(explainParts({ ...castle, fenBefore: castle.fenBefore.replace(/4 4$/, '6 5') }).main).toMatch(/^It castles/)
  })
})

describe('la mejor, por lo que prepara', () => {
  const base = { cls: 'mistake' as const, fenBefore: '4k3/7p/8/8/8/5N2/8/4K3 w - - 0 30', uci: 'e1d1', san: 'Kd1', replyPv: ['h7h5', 'd1c1'], bestUci: 'e1f1' }
  it('no dice que prepara algo que ya se podía jugar', () => {
    const better = explainParts(move({ ...base, bestPv: ['e1f1', 'h7h5', 'f3e5', 'h5h4'] })).better
    expect(better).toMatch(/^Mejor era 30\. Rf1/)
    expect(better).not.toMatch(/para jugar luego/)
  })
})
