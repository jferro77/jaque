import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import {
  buildReview,
  classByLoss,
  costsMaterial,
  countBookPlies,
  enPrise,
  explain,
  findSacrifice,
  hangingValue,
  isGift,
  lineMotifs,
  mateRule,
  estimatePerformance,
  gameAccuracy,
  MIN_LEVEL_MOVES,
  moveAccuracy,
  nullMove,
  TUNING,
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

describe('precisión y nivel de la partida', () => {
  /** Partida de `n` jugadas por bando (12 como mucho) sin repetir posición; `cpWhite(i)` = evaluación para las blancas antes de la jugada i. */
  const pawns = (n: number, cpWhite: (ply: number) => number, bookPlies = 0) => {
    const moves = 'a3 a6 b3 b6 c3 c6 d3 d6 e3 e6 f3 f6 g3 g6 h3 h6 a4 a5 b4 b5 c4 c5 d4 d5'.split(' ').slice(0, 2 * n)
    const evals = Array.from({ length: 2 * n + 1 }, (_, i) => ev((i % 2 ? -1 : 1) * cpWhite(i), ['a1a1']))
    return buildReview({ gameId: 'p', moves, evals, bookPlies, result: '*' })
  }

  it('es la media de lo perdido, sin que un solo fallo la hunda', () => {
    expect(gameAccuracy(Array(30).fill(100))).toBe(100)
    expect(gameAccuracy([...Array(29).fill(100), 0])).toBeCloseTo(92.8)
    expect(gameAccuracy(Array(20).fill(0))).toBe(0)
    expect(gameAccuracy([])).toBe(0)
  })
  it('partida muy corta: un fallo grave cuenta, pero no la deja en 0', () => {
    // 1.f3 e5 2.g4?? Dh4#
    const fool = buildReview({
      gameId: 'loco',
      moves: ['f3', 'e5', 'g4', 'Qh4#'],
      evals: [ev(30, ['e2e4']), ev(80, ['e7e5']), ev(-90, ['b1c3']), ev(0, ['d8h4'], 1), { lines: [], depth: 0 }],
      bookPlies: 0,
      result: '0-1',
    })
    expect(fool.white.accuracy).toBeGreaterThan(40)
    expect(fool.white.accuracy).toBeLessThan(70)
    expect(fool.black.accuracy).toBe(100)
    expect(fool.white.performance).toBeUndefined()
  })
  it('casi todo teoría: cuenta como 100 y no da nivel', () => {
    const r = pawns(12, () => 0, 22)
    expect(r.white.accuracy).toBe(100)
    expect(r.white.performance).toBeUndefined()
  })
  it('abandono temprano tras un error: baja la precisión y no da nivel', () => {
    const r = pawns(8, (ply) => (ply >= 15 ? -900 : 0))
    expect(r.white.accuracy).toBeLessThan(85)
    expect(r.black.accuracy).toBe(100)
    expect(r.white.performance).toBeUndefined()
  })
  it('las jugadas forzadas no cuentan ni para la precisión ni para el nivel', () => {
    // El rey negro solo tiene una casilla en cada turno: Ra7-a8-a7…
    const n = 12
    const moves = Array.from({ length: 2 * n }, (_, i) => ['Kc7', 'Ka7', 'Kc8', 'Ka8'][i % 4])
    const evals = Array.from({ length: 2 * n + 1 }, () => ev(0, ['a1a1']))
    const r = buildReview({ gameId: 'f', startFen: 'k1K5/8/8/1P6/8/8/8/8 w - - 0 1', moves, evals, bookPlies: 0, result: '*' })
    expect(r.black.counts.forced).toBeGreaterThan(0)
    expect(r.black.performance).toBeUndefined()
    expect(r.white.performance).toBeDefined()
  })
  it('con jugadas suficientes da un nivel aproximado, de 50 en 50 y sin salirse de la escala', () => {
    expect(pawns(MIN_LEVEL_MOVES, () => 0).white.performance).toBe(2700)
    expect(estimatePerformance(73)).toBe(1500)
    expect(estimatePerformance(0)).toBe(100)
    expect(estimatePerformance(80) % 50).toBe(0)
    expect(estimatePerformance(80, 1500, 1)).toBeGreaterThan(estimatePerformance(80, 1500, 0))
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
    // Sin perder material ni permitir mate no es Error grave, pero sigue siendo un regalo.
    expect(r2.moves[1].cls).toBe('mistake')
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
  it('permitir un mate largo cuando ya estaba perdido es Buena', () => {
    expect(mateRule({ cp: -1200 }, { mate: -6 })).toBe('good')
    expect(mateRule({ cp: -1200 }, { mate: -4 })).toBe('good')
    expect(mateRule({ cp: -200 }, { mate: -6 })).toBeUndefined()
  })
  it('permitir mate en 3 o menos es Error si ya se perdía por más de 3, y si no, Error grave', () => {
    expect(mateRule({ cp: -301 }, { mate: -3 })).toBe('mistake')
    expect(mateRule({ cp: -300 }, { mate: -3 })).toBe('blunder')
    expect(mateRule({ cp: -1200 }, { mate: -1 })).toBe('mistake')
    expect(mateRule({ cp: -301 }, { mate: -4 })).toBeUndefined()
    // Ya recibía mate: lo decide cuánto lo acorta.
    expect(mateRule({ mate: -5 }, { mate: -2 })).toBeUndefined()
  })
  it('alargar el mate propio más de 6 jugadas es Buena; hasta 6 lo decide la pérdida (Excelente)', () => {
    expect(mateRule({ mate: 3 }, { mate: 8 })).toBeUndefined()
    expect(mateRule({ mate: 3 }, { mate: 9 })).toBe('good')
  })
  it('no opina si el mate se mantiene o no hay ninguno', () => {
    expect(mateRule({ mate: 3 }, { mate: 5 })).toBeUndefined()
    expect(mateRule({ cp: 50 }, { cp: -300 })).toBeUndefined()
  })
})

/** Centipeones que dan esos puntos esperados con la curva de la clasificación. */
const cpFor = (points: number) => Math.log(points / (1 - points)) / (0.00368208 * TUNING.rfBase)

describe('fronteras entre fallos (justo por debajo y justo por encima)', () => {
  it('por pérdida: Buena, Imprecisión, Error y Error grave', () => {
    expect([0.05, 0.051, 0.09, 0.091, 0.25, 0.251].map(classByLoss)).toEqual(['good', 'inaccuracy', 'inaccuracy', 'mistake', 'mistake', 'blunder'])
  })

  // Con h3 el rival se come un peón (o nada); con la mejor jugada no se pierde nada.
  const FEN = '6k1/5pp1/8/3r4/8/8/P4PPP/R5K1 w - - 0 1'
  const PAWN = '3r2k1/5pp1/8/8/8/8/P2P1PPP/R5K1 w - - 0 1'
  const cls = (fen: string, before: number, after: number, reply: string[]) =>
    buildReview({
      gameId: 'f',
      startFen: fen,
      moves: ['h3'],
      evals: [{ depth: 16, lines: [{ cp: cpFor(before), pv: ['a1d1'] }] }, { depth: 16, lines: [{ cp: -cpFor(after), pv: reply }] }],
      bookPlies: 0,
    }).moves[0].cls

  it('Error grave exige material: un peón basta; sin perder nada es Error', () => {
    expect(costsMaterial(PAWN, ['h2h3', 'd8d2'], ['a1d1'])).toBe(true)
    expect(costsMaterial(PAWN, ['h2h3', 'g7g6'], ['a1d1'])).toBe(false)
    expect(cls(PAWN, 0.6, 0.3, ['d8d2'])).toBe('blunder')
    expect(cls(PAWN, 0.6, 0.3, ['g7g6'])).toBe('mistake')
  })
  it('lo que también se pierde con la mejor jugada no cuenta', () => {
    expect(costsMaterial(PAWN, ['h2h3', 'd8d2'], ['g1f1', 'd8d2'])).toBe(false)
  })
  it('permitir un mate largo sin perder material también es Error grave', () => {
    const r = buildReview({ gameId: 'f', startFen: FEN, moves: ['h3'], evals: [ev(0, ['a1d1']), ev(0, ['g7g6'], 5)], bookPlies: 0 })
    expect(r.moves[0].cls).toBe('blunder')
  })
  it('Error grave exige quedar peor que el rival', () => {
    expect(cls(PAWN, 0.8, 0.51, ['d8d2'])).toBe('mistake')
    expect(cls(PAWN, 0.8, 0.49, ['d8d2'])).toBe('blunder')
  })
  it('ya ganado: devolver la ventaja es Oportunidad perdida aunque no hubiera regalo', () => {
    const won = (cp: number) =>
      buildReview({ gameId: 'f', startFen: FEN, moves: ['h3'], evals: [ev(cp, ['a1d1']), ev(-100, ['g7g6'])], bookPlies: 0 }).moves[0].cls
    expect(won(950)).toBe('miss')
    expect(won(940)).toBe('mistake')
  })

  it('un regalo: el rival falla de verdad y con ello ganas 0,10 o más', () => {
    expect(isGift('mistake', 0.1)).toBe(true)
    expect(isGift('blunder', 0.5)).toBe(true)
    expect(isGift('miss', 0.1)).toBe(true)
    expect(isGift('mistake', 0.099)).toBe(false)
    expect(isGift('inaccuracy', 0.3)).toBe(false)
    expect(isGift(undefined, 0.3)).toBe(false)
  })

  // Las negras fallan (g5) y las blancas contestan h3, que cede un peón en d2.
  const afterGift = (before: number, after: number, rival = 0.5) =>
    buildReview({
      gameId: 'f',
      startFen: '3r2k1/5pp1/8/8/8/8/P2P1PPP/R5K1 b - - 0 1',
      moves: ['g5', 'h3'],
      evals: [ev(cpFor(rival), ['g8f8']), ev(cpFor(before), ['a1d1']), ev(-cpFor(after), ['d8d2'])],
      bookPlies: 0,
    }).moves
  it('tras un regalo: Oportunidad perdida desde 0,30 después; por debajo, Error grave', () => {
    expect(afterGift(0.7, 0.31)[1].cls).toBe('miss')
    expect(afterGift(0.7, 0.29)[1].cls).toBe('blunder')
  })
  it('tras un regalo: devolver poco es Imprecisión, no Oportunidad perdida', () => {
    expect(afterGift(0.7, 0.615)[1].cls).toBe('inaccuracy')
    expect(afterGift(0.7, 0.605)[1].cls).toBe('miss')
  })
  it('sin regalo (el rival solo cometió una Imprecisión) es Error', () => {
    const ms = afterGift(0.58, 0.45)
    expect(ms.map((m) => m.cls)).toEqual(['inaccuracy', 'mistake'])
  })
})

describe('fronteras de las clases especiales (Fase 6)', () => {
  const cpFor = (p: number) => Math.round(Math.log(p / (1 - p)) / (0.00368208 * 1.5))
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  /** Una jugada que es la primera del motor, con la segunda línea y lo que contesta el rival. */
  const first = (fen: string, san: string, uci: string, best: number, second: number, reply: string) =>
    buildReview({
      gameId: 'f',
      startFen: fen,
      moves: [san],
      evals: [{ depth: 16, lines: [{ cp: cpFor(best), pv: [uci] }, { cp: cpFor(second), pv: ['g1h1'] }] }, ev(-cpFor(best), [reply])],
      bookPlies: 0,
      whiteRating: 1500,
    }).moves[0].cls

  it('Gran jugada: solo si con ella no quedas peor (0,40 o más)', () => {
    const fen = '3r2k1/5pp1/8/8/8/8/P4PPP/R5K1 w - - 0 1'
    expect(first(fen, 'h3', 'h2h3', 0.42, 0.2, 'g7g6')).toBe('great')
    expect(first(fen, 'h3', 'h2h3', 0.38, 0.2, 'g7g6')).toBe('best')
  })
  it('comer un peón colgado es Mejor, aunque sea la única buena; si estaba defendido, cuenta', () => {
    expect(first('6k1/5pp1/8/8/p7/8/5PPP/R5K1 w - - 0 1', 'Rxa4', 'a1a4', 0.7, 0.5, 'g7g6')).toBe('best')
    expect(first('6k1/5pp1/1p6/p7/1P6/8/5PPP/3R2K1 w - - 0 1', 'bxa5', 'b4a5', 0.7, 0.5, 'b6a5')).toBe('great')
  })
  it('Brillante: «ya ganado» desde +7 si entrega la pieza que mueve, y desde +8 por debajo de 2000', () => {
    const cls = (second: number, rating: number) =>
      buildReview({
        gameId: 'f',
        startFen: '4k3/4p3/3n4/8/8/8/8/3RK3 w - - 0 1',
        moves: ['Rxd6'],
        evals: [{ depth: 16, lines: [{ cp: 850, pv: ['d1d6', 'e7d6'] }, { cp: second, pv: ['e1e2'] }] }, ev(-850, ['e7d6'])],
        bookPlies: 0,
        whiteRating: rating,
      }).moves[0].cls
    expect(cls(690, 2200)).toBe('brilliant')
    expect(cls(715, 2200)).not.toBe('brilliant')
    expect(cls(790, 1500)).toBe('brilliant')
    expect(cls(810, 1500)).not.toBe('brilliant')
  })
  it('Pieza regalada yendo ganando: no es Brillante si cuesta medio peón o más y el rival puede tomarla tan tranquilo', () => {
    // La torre se come un caballo defendido por un peón. `take` y `other`: lo que le queda al rival si la toma y si no.
    const cls = (played: number, take: number, other: number) =>
      buildReview({
        gameId: 'f',
        startFen: '4k3/4p3/3n4/8/8/8/8/3RK3 w - - 0 1',
        moves: ['Rxd6'],
        evals: [
          { depth: 16, lines: [{ cp: 600, pv: ['e1e2'] }, { cp: 590, pv: ['e1f2'] }], played: { cp: played, pv: ['d1d6'] } },
          { depth: 16, lines: [{ cp: take, pv: ['e7d6'] }, { cp: other, pv: ['e8f7'] }].sort((a, b) => b.cp - a.cp) },
        ],
        bookPlies: 0,
        whiteRating: 1500,
      }).moves[0].cls
    expect(cls(500, -500, -520)).toBe('excellent')
    // Tomarla le cuesta más de un peón: es un sacrificio que funciona.
    expect(cls(500, -650, -500)).toBe('brilliant')
    // Casi no cuesta nada frente a la mejor: la entrega se compensa.
    expect(cls(560, -560, -570)).toBe('brilliant')
  })
  it('Teoría: dos jugadas más de cada bando tras un libro largo, si no se pierde nada', () => {
    const moves = ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Nc6', 'Nf3', 'Nb8', 'Ng1', 'Ng8', 'Nc3', 'Nc6', 'Nb1', 'Nb8', 'e4', 'e5', 'd3', 'd6']
    const chess = new Chess(START)
    const evals = moves.map((san) => ({ depth: 16, lines: [{ cp: 20, pv: [chess.move(san).lan] }] }))
    evals.push({ depth: 16, lines: [{ cp: 20, pv: ['b1c3'] }] })
    const book = (bookPlies: number) => buildReview({ gameId: 'f', moves, evals, bookPlies }).moves.filter((m) => m.cls === 'book').length
    expect(book(4)).toBe(12)
    expect(book(14)).toBe(18)
  })
  it('Complicado: no lo es si la única respuesta buena es retirar hacia atrás la pieza atacada', () => {
    // 7…h6 de 189996296636 (Buena en Chess.com): ataca el caballo de g5. Volver a f3 es lo obvio; ir a otro sitio, no.
    const cls = (reply: string) =>
      buildReview({
        gameId: 'f',
        startFen: 'r1bq1rk1/pppp1ppp/1bn2n2/4p1N1/2BPP3/2P5/PP3PPP/RNBQ1RK1 b - - 0 7',
        moves: ['h6'],
        evals: [ev(105, ['e5d4']), { depth: 16, lines: [{ cp: -71, pv: [reply] }, { cp: -176, pv: ['d4e5'] }] }],
        bookPlies: 0,
      }).moves[0].cls
    expect(cls('g5f3')).toBe('good')
    expect(cls('d1h5')).toBe('tricky')
  })
})
