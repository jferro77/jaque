import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import {
  buildReview,
  classByLoss,
  countBookPlies,
  enPrise,
  explain,
  findSacrifice,
  hangingValue,
  lineMotifs,
  mateRule,
  moveAccuracy,
  nullMove,
  winProb,
  type PositionEval,
} from './review'

const ev = (cp: number, pv: string[] = [], mate?: number): PositionEval => ({
  depth: 12,
  lines: [mate !== undefined ? { mate, pv } : { cp, pv }],
})

describe('probabilidad de victoria', () => {
  it('es simétrica y satura con mate', () => {
    expect(winProb({ cp: 0 })).toBeCloseTo(0.5)
    expect(winProb({ cp: 300 }) + winProb({ cp: -300 })).toBeCloseTo(1)
    expect(winProb({ mate: 3 })).toBe(1)
    expect(winProb({ mate: -1 })).toBe(0)
  })
  it('clasifica por pérdida y da precisión 100 sin pérdida', () => {
    expect(classByLoss(0.01)).toBe('excellent')
    expect(classByLoss(0.07)).toBe('inaccuracy')
    expect(classByLoss(0.15)).toBe('mistake')
    expect(classByLoss(0.4)).toBe('blunder')
    // Calibración de la Fase 5: Excelente hasta 0,03 y Error grave desde 0,25.
    expect(classByLoss(0.028)).toBe('excellent')
    expect(classByLoss(0.04)).toBe('good')
    expect(classByLoss(0.22)).toBe('mistake')
    expect(classByLoss(0.26)).toBe('blunder')
    expect(moveAccuracy(0)).toBeCloseTo(100, 0)
    expect(moveAccuracy(0.3)).toBeLessThan(30)
  })
})

describe('revisión de partida', () => {
  // Mate del pastor: 3…Nf6?? permite Dxf7#.
  const moves = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
  const evals = [
    ev(30, ['e2e4']),
    ev(-30, ['e7e5']),
    ev(20, ['d1h5']),
    ev(-10, ['b8c6']),
    ev(20, ['f1c4']),
    ev(-20, ['g7g6', 'h5f3']),
    ev(0, ['h5f7'], 1),
    { lines: [], depth: 0 },
  ]
  const r = buildReview({ gameId: 'g', moves, evals, bookPlies: 2, result: '1-0' })

  it('marca teoría, mejor jugada y error grave con mate permitido', () => {
    // Tras el libro, las jugadas sólidas de la apertura siguen siendo teoría hasta el primer fallo.
    expect(r.moves.map((m) => m.cls)).toEqual(['book', 'book', 'book', 'book', 'book', 'blunder', 'best'])
    const noBook = buildReview({ gameId: 'g', moves, evals, bookPlies: 0, result: '1-0' })
    expect(noBook.moves.map((m) => m.cls)).toEqual(['best', 'best', 'best', 'best', 'best', 'blunder', 'best'])
    const bl = r.moves[5]
    expect(bl.allowed).toContain('mate')
    expect(bl.allowed).toContain('mateIn1')
    expect(explain(bl)).toMatch(/mate en 1/)
    expect(explain(bl)).toMatch(/g6/)
    expect(r.white.accuracy).toBeGreaterThan(r.black.accuracy)
    expect(r.keyMoments).toContain(5)
  })

  it('detecta la oportunidad perdida tras un error del rival', () => {
    const r2 = buildReview({
      gameId: 'g2',
      moves: ['e4', 'e5', 'Nf3', 'Nc6'],
      evals: [ev(30, ['e2e4']), ev(-30, ['d7d5']), ev(600, ['d1h5']), ev(-30, ['b8c6']), ev(30, ['f1c4'])],
      bookPlies: 0,
    })
    expect(r2.moves[1].cls).toBe('blunder')
    expect(r2.moves[2].cls).toBe('miss')
    expect(explain(r2.moves[2], undefined, true, r2.moves[1])).toMatch(/acababa de fallar/)
  })

  it('reconoce un sacrificio correcto como brillante', () => {
    const r3 = buildReview({
      gameId: 'g3',
      startFen: '4k3/8/4p3/8/8/8/8/3QK3 w - - 0 1',
      moves: ['Qd5'],
      evals: [ev(200, ['d1d5']), ev(-200, ['e8f8'])],
      bookPlies: 0,
    })
    expect(r3.moves[0].cls).toBe('brilliant')
  })

  it('con mate en contra la mejor defensa es «Mejor» y cuenta para la precisión; acortar el mate es imprecisión', () => {
    // Negras: Dh1-h8 mata en 3 haga lo que haga el rey. «Forzada» queda solo para la única jugada legal.
    const r5 = buildReview({
      gameId: 'g5',
      startFen: '7k/6pp/8/8/8/8/8/R5QK b - - 0 1',
      moves: ['h6', 'Qg6'],
      evals: [ev(0, ['h7h6'], -3), ev(0, ['g1g6'], 3), ev(0, ['g7g6'], -2)],
      bookPlies: 0,
    })
    expect(r5.moves[0].cls).toBe('best')
    expect(r5.black.counts.forced).toBe(0)
    const r6 = buildReview({
      gameId: 'g6',
      startFen: '7k/6pp/8/8/8/8/8/R5QK b - - 0 1',
      moves: ['g5'],
      evals: [ev(0, ['h7h6'], -5), ev(0, ['g1d4'], 1)],
      bookPlies: 0,
    })
    expect(r6.moves[0].cls).toBe('inaccuracy')
  })

  it('apuros de tiempo con relojes', () => {
    const r4 = buildReview({
      gameId: 'g4',
      moves: ['e4', 'e5', 'Nf3', 'Nc6'],
      evals: [ev(30, ['e2e4']), ev(-30, ['e7e5']), ev(30, ['g1f3']), ev(-30, ['b8c6']), ev(30)],
      bookPlies: 0,
      clocks: [170, 100, 15, 90],
      initialTime: 180,
    })
    expect(r4.moves[0].timeTrouble).toBe(false)
    expect(r4.moves[2].clock).toBe(170)
    expect(r4.moves.map((m) => m.clock)).toEqual([180, 180, 170, 100])
  })
})

describe('motivos', () => {
  it('ataque doble de caballo', () => {
    // Cc7+ ataca rey y torre.
    const m = lineMotifs('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', ['b5c7', 'e8d7', 'c7a8'], { cp: 500 })
    expect(m.themes).toContain('fork')
    expect(m.gain).toBeGreaterThanOrEqual(5)
  })
  it('pieza colgada', () => {
    const chess = new Chess('4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1')
    expect(hangingValue(chess, 'b').value).toBe(3)
    expect(lineMotifs(chess.fen(), ['d1d5'], { cp: 300 }).themes).toContain('hangingPiece')
  })
  it('cuenta las jugadas de libro por posición', () => {
    const chess = new Chess()
    chess.move('e4')
    const epd = chess.fen().split(' ').slice(0, 4).join(' ')
    expect(countBookPlies(['e4', 'a6'], new Set([epd]))).toBe(1)
  })
})

describe('jugada nula (amenazas)', () => {
  it('cambia el turno y olvida la captura al paso', () => {
    const c = nullMove('rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 3')
    expect(c?.turn()).toBe('w')
    expect(c?.fen().split(' ')[3]).toBe('-')
  })

  it('en jaque no se puede pasar: sin ella, el que da jaque «amenazaría» más de lo que amenaza', () => {
    // La torre de e2 da jaque y ataca de paso la torre de b2, sin defensa: las negras aún tienen que responder al jaque.
    const fen = '4k3/8/8/8/8/8/1r2R3/4K3 b - - 0 1'
    expect(nullMove(fen)).toBeNull()
    expect(enPrise(new Chess(fen), 'b')).toEqual([])
    // Sin jaque (el rey en d8) sí se ve la amenaza.
    expect(enPrise(new Chess('3k4/8/8/8/8/8/1r2R3/4K3 b - - 0 1'), 'b')).toMatchObject([{ sq: 'b2', type: 'r' }])
  })

  it('salir de un jaque no es un sacrificio, aunque deje una pieza en prise', () => {
    // La torre de e8 da jaque; el rey se aparta y el caballo de c3 sigue atacado por el peón de b4.
    const before = new Chess('4r1k1/8/8/8/1p6/2N5/8/4K3 w - - 0 1')
    const after = new Chess(before.fen())
    const move = after.move('Kf2')
    expect(before.isCheck()).toBe(true)
    expect(findSacrifice(before, move, after)).toBeNull()
  })
})

describe('mateRule', () => {
  it('perder un mate en 1 o 2 es Oportunidad perdida, aunque se siga ganando', () => {
    expect(mateRule({ mate: 1 }, { cp: 900 })).toBe('miss')
    expect(mateRule({ mate: 2 }, { cp: 1500 })).toBe('miss')
  })
  it('perder un mate largo sin dejar de ganar de calle es Buena', () => {
    expect(mateRule({ mate: 6 }, { cp: 500 })).toBe('good')
    expect(mateRule({ mate: 3 }, { cp: 1000 })).toBe('good')
    expect(mateRule({ mate: 3 }, { cp: 600 })).toBeUndefined()
    expect(mateRule({ mate: 6 }, { cp: 100 })).toBeUndefined()
  })
  it('permitir un mate largo cuando ya estaba perdido es Buena; uno corto, no', () => {
    expect(mateRule({ cp: -1200 }, { mate: -6 })).toBe('good')
    expect(mateRule({ cp: -1200 }, { mate: -2 })).toBeUndefined()
    expect(mateRule({ cp: -200 }, { mate: -6 })).toBeUndefined()
  })
  it('no opina si el mate se mantiene o no hay ninguno', () => {
    expect(mateRule({ mate: 3 }, { mate: 5 })).toBeUndefined()
    expect(mateRule({ cp: 50 }, { cp: -300 })).toBeUndefined()
  })
})
