import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { buildReview, type EngineLine, type MoveClass, type MoveReview, type ReviewInput } from './review'
import gold from './review.gold.json'

/**
 * Banco «oro» de la clasificación de jugadas (Análisis · Fase 2). Cada caso es una posición, la jugada y las
 * líneas del motor (inventadas, para no depender de Stockfish) con la clase que debe salir según la
 * especificación de `docs/investigacion-analisis.md` §7.
 *
 * Al final van los ejemplos reales de `docs/criterios-analisis.md` (`review.gold.json`, lo escribe
 * `scripts/build-gold.ts`). Los que la app aún clasifica mal llevan `pending` con la fase del plan 2 que los arregla (o «datos») y
 * se prueban con `it.fails`: hoy fallan a propósito y, cuando una fase los arregle, Vitest dará error por «pasar» y habrá
 * que quitarlos de `PENDING` en el script.
 */

type Opts = { book?: number; rating?: number }

/** Revisa una sola jugada desde `fen`. `before`: líneas desde quien mueve; `after`: desde el rival. */
function one(fen: string, san: string, before: EngineLine[], after: EngineLine[], o: Opts = {}): MoveReview {
  const r = buildReview({
    gameId: 'oro',
    startFen: fen,
    moves: [san],
    evals: [
      { depth: 20, lines: before },
      { depth: 20, lines: after },
    ],
    bookPlies: o.book ?? 0,
    whiteRating: o.rating ?? 1500,
    blackRating: o.rating ?? 1500,
  })
  expect(r.moves).toHaveLength(1)
  return r.moves[0]
}

/**
 * Revisa una partida desde el inicio. Por defecto cada jugada es la mejor (+0,20); `lines[i]` sustituye las
 * líneas de la posición anterior a la media jugada i (y `lines[moves.length]` las de la final).
 */
function seq(moves: string[], lines: Record<number, EngineLine[]> = {}, o: Opts = {}): MoveReview[] {
  const c = new Chess()
  const evals = moves.map((san, i) => {
    const m = c.move(san)
    return { depth: 20, lines: lines[i] ?? [{ cp: 20, pv: [m.from + m.to + (m.promotion ?? '')] }] }
  })
  evals.push({ depth: 20, lines: lines[moves.length] ?? [{ cp: 0, pv: [] }] })
  return buildReview({ gameId: 'oro', moves, evals, bookPlies: o.book ?? 0, whiteRating: o.rating ?? 1500, blackRating: o.rating ?? 1500 }).moves
}

const legal = (fen: string) => new Chess(fen).moves().length

/** Revisa varias jugadas desde `fen`: `lines[i]` son las líneas de la posición anterior a la jugada i (y la final). */
function run(fen: string, moves: string[], lines: EngineLine[][], o: Opts = {}): MoveReview[] {
  return buildReview({
    gameId: 'oro',
    startFen: fen,
    moves,
    evals: lines.map((l) => ({ depth: 20, lines: l })),
    bookPlies: 0,
    whiteRating: o.rating ?? 1500,
    blackRating: o.rating ?? 1500,
  }).moves
}

describe('banco oro · Brillante', () => {
  // 12.Axb5 de 189062577488 (Chess.com: Brillante). El alfil come un peón y se queda colgado de la dama;
  // si ...Dxb5, Cxc7+ gana la dama. La 2.ª línea (Ab3) da +1,18.
  const FEN_BXB5 = 'r1b1k1nr/p1pq1p1p/6p1/1p1Np3/2B1P3/8/PPP2PPP/R2QK2R w KQkq - 0 12'
  it('sacrificio real: 12.Axb5 (el alfil ya estaba atacado antes, pero la jugada lo entrega a la dama)', () => {
    const m = one(
      FEN_BXB5,
      'Bxb5',
      [
        { cp: 377, pv: ['c4b5', 'd7b5', 'd5c7'] },
        { cp: 118, pv: ['c4b3'] },
      ],
      [{ cp: -377, pv: ['c7c6'] }],
    )
    expect(m.cls).toBe('brilliant')
  })

  // Atacante clavado: tras 4.Cxe5 el caballo «cuelga» del Cc6, pero ese caballo está clavado por el Ab5
  // contra el rey y no puede comer. No hay sacrificio.
  it('atacante clavado: 4.Cxe5 con el Cc6 clavado no es Brillante', () => {
    const fen = 'r1bqkbnr/ppp2ppp/2n5/1B1pp3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'
    const m = one(
      fen,
      'Nxe5',
      [
        { cp: 120, pv: ['f3e5'] },
        { cp: 60, pv: ['e4d5'] },
      ],
      [{ cp: -120, pv: ['g8e7'] }],
    )
    expect(m.cls).not.toBe('brilliant')
    expect(m.cls).toBe('best')
  })

  // Captura ilegal: el caballo de f8 solo lo «ataca» el rey, y la torre de f1 lo defiende.
  it('captura ilegal del rey: Cf8 defendido no es sacrificio', () => {
    const m = one(
      '6k1/3N2pp/8/8/8/8/8/5RK1 w - - 0 1',
      'Nf8',
      [
        { cp: 600, pv: ['d7f8'] },
        { cp: 500, pv: ['f1f2'] },
      ],
      [{ cp: -600, pv: ['h7h6'] }],
    )
    expect(m.cls).not.toBe('brilliant')
  })

  it('sacrificio de calidad: Txd6 (la torre se queda colgada de un peón) es Brillante', () => {
    const m = one(
      '4k3/4p3/3n4/8/8/8/8/3RK3 w - - 0 1',
      'Rxd6',
      [
        { cp: 150, pv: ['d1d6', 'e7d6'] },
        { cp: 20, pv: ['e1e2'] },
      ],
      [{ cp: -150, pv: ['e7d6'] }],
    )
    expect(m.cls).toBe('brilliant')
  })

  it('canje, no sacrificio: Txd5 cxd5 con la torre defendida y atacada solo por un caballo', () => {
    const m = one(
      '4k3/8/5n2/3b4/4P3/8/8/3RK3 w - - 0 1',
      'Rxd5',
      [
        { cp: 150, pv: ['d1d5', 'f6d5', 'e4d5'] },
        { cp: 20, pv: ['e1e2'] },
      ],
      [{ cp: -150, pv: ['f6d5'] }],
    )
    expect(m.cls).not.toBe('brilliant')
  })

  it('ya ganado: con la 2.ª línea en +8 el sacrificio no es Brillante', () => {
    const m = one(
      '4k3/4p3/3n4/8/8/8/8/3RK3 w - - 0 1',
      'Rxd6',
      [
        { cp: 900, pv: ['d1d6'] },
        { cp: 800, pv: ['e1e2'] },
      ],
      [{ cp: -900, pv: ['e7d6'] }],
    )
    expect(m.cls).not.toBe('brilliant')
  })

  it('coronación: e8=D aunque la dama quede colgada no es Brillante', () => {
    const m = one(
      '3r3k/4P3/8/8/8/8/8/4K3 w - - 0 1',
      'e8=Q+',
      [
        { cp: 300, pv: ['e7e8q', 'd8e8'] },
        { cp: 100, pv: ['e7d8q'] },
      ],
      [{ cp: -300, pv: ['d8e8'] }],
    )
    expect(m.cls).not.toBe('brilliant')
  })
})

describe('banco oro · Brillante (arreglo, datos de Chess.com)', () => {
  // 16...h4!! de 190174996786 (Chess.com: Brillante, 2515). 16.Af3 ataca la torre de e4 y las negras no la salvan:
  // si 17.Axe4 Dxe4, el ataque por la columna h decide. Ignorar una amenaza nueva, pudiendo huir, es sacrificar.
  const BEFORE_BF3 = '2k4r/ppp2pp1/2nb4/5q1p/3Pr3/1N2B1Pb/PPP1B2P/R2QR1K1 w - - 0 16'
  it('ignorar la amenaza: 16...h4 deja la torre atacada por el alfil y es Brillante', () => {
    const ms = run(BEFORE_BF3, ['Bf3', 'h4'], [
      [{ cp: -300, pv: ['e2f3'] }],
      [
        { cp: 365, pv: ['h5h4', 'f3e4', 'f5e4'] },
        { cp: 258, pv: ['e4e8'] },
      ],
      [{ cp: -365, pv: ['f3e4'] }],
    ])
    expect(ms[1].sacrifice?.piece).toBe('r')
    expect(ms[1].cls).toBe('brilliant')
  })

  it('dejar en prise una pieza que no tenía escapatoria ni era amenaza nueva no es sacrificio', () => {
    // Misma jugada, pero la torre ya estaba atacada antes de la jugada del rival (no hay amenaza nueva).
    const ms = run('2k4r/ppp2pp1/2nb4/5q1p/3Pr3/1N2BBPb/PPP4P/R2QR1K1 w - - 0 16', ['Kh1', 'h4'], [
      [{ cp: -300, pv: ['g1h1'] }],
      [
        { cp: 365, pv: ['h5h4'] },
        { cp: 258, pv: ['e4e8'] },
      ],
      [{ cp: -365, pv: ['f3e4'] }],
    ])
    expect(ms[1].cls).not.toBe('brilliant')
  })

  // 12.Axb5!! y 13.Df3 de 189062577488: el alfil sigue en b5 colgado, pero ya se había entregado la jugada anterior
  // (Chess.com: Brillante y Buena). Dejarlo ahí no es un sacrificio nuevo.
  it('la pieza sacrificada la jugada anterior que sigue en prise no vuelve a ser Brillante', () => {
    const ms = run('r1b1k1nr/p1pq1p1p/6p1/1p1Np3/2B1P3/8/PPP2PPP/R2QK2R w KQkq - 0 12', ['Bxb5', 'c6', 'Qf3'], [
      [
        { cp: 377, pv: ['c4b5', 'd7b5', 'd5c7'] },
        { cp: 118, pv: ['c4b3'] },
      ],
      [{ cp: -377, pv: ['c7c6'] }],
      [
        { cp: 302, pv: ['d1f3'] },
        { cp: 290, pv: ['d5c7'] },
      ],
      [{ cp: -302, pv: ['c6b5'] }],
    ])
    expect(ms[0].cls).toBe('brilliant')
    expect(ms[2].cls).not.toBe('brilliant')
  })

  // 16.Db8+!! de la partida de la Ópera (Morphy, 1858): sacrificio de dama que da mate (…Cxb8 17.Td8#). Antes se
  // descartaba como «trampa obvia» desde 1200; ahora esa regla solo vale para piezas menores.
  it('sacrificio de dama con mate tras la captura: 16.Db8+ es Brillante', () => {
    const m = one(
      '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
      'Qb8+',
      [
        { mate: 2, pv: ['b3b8', 'd7b8', 'd1d8'] },
        { cp: 452, pv: ['b3b5'] },
      ],
      [{ mate: -1, pv: ['d7b8', 'd1d8'] }],
    )
    expect(m.cls).toBe('brilliant')
  })
})

describe('banco oro · Forzada', () => {
  const ONE_MOVE = 'R6k/8/5K2/8/8/8/8/8 b - - 0 1'
  it('la posición tiene una sola jugada legal', () => expect(legal(ONE_MOVE)).toBe(1))

  it('única jugada legal = Forzada aunque no haya mate en contra', () => {
    const m = one(ONE_MOVE, 'Kh7', [{ cp: -900, pv: ['h8h7'] }], [{ cp: 900, pv: ['a8a1'] }])
    expect(m.cls).toBe('forced')
  })

  it('única jugada legal con mate en contra = Forzada', () => {
    const m = one(ONE_MOVE, 'Kh7', [{ mate: -3, pv: ['h8h7'] }], [{ mate: 3, pv: ['a8a1'] }])
    expect(m.cls).toBe('forced')
  })

  it('mate en contra con varias jugadas legales no es Forzada: la mejor defensa es Mejor', () => {
    const fen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1'
    expect(legal(fen)).toBeGreaterThan(1)
    const m = one(
      fen,
      'h6',
      [
        { mate: -5, pv: ['h7h6'] },
        { mate: -2, pv: ['g8f8'] },
      ],
      [{ mate: 5, pv: ['d1d8'] }],
    )
    expect(m.cls).not.toBe('forced')
    expect(m.cls).toBe('best')
  })

  it('Teoría va antes que Forzada', () => {
    const m = one(ONE_MOVE, 'Kh7', [{ cp: -900, pv: ['h8h7'] }], [{ cp: 900, pv: [] }], { book: 1 })
    expect(m.cls).toBe('book')
  })
})

describe('banco oro · Genial', () => {
  const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2'

  it('única buena con mucho hueco con la 2.ª: Genial', () => {
    const m = one(
      FEN,
      'Nc6',
      [
        { cp: 0, pv: ['b8c6'] },
        { cp: -300, pv: ['f7f6'] },
      ],
      [{ cp: 0, pv: ['f1b5'] }],
    )
    expect(m.cls).toBe('great')
  })

  it('hueco de 0,12 (≥ 0,10 por debajo de 1200): Genial', () => {
    const m = one(
      FEN,
      'Nc6',
      [
        { cp: 0, pv: ['b8c6'] },
        { cp: -130, pv: ['f7f6'] },
      ],
      [{ cp: 0, pv: ['f1b5'] }],
      { rating: 1000 },
    )
    expect(m.cls).toBe('great')
  })

  it('recapturar en la misma casilla no es Genial', () => {
    const ms = seq(['e4', 'd5', 'exd5', 'Qxd5'], {
      3: [
        { cp: 0, pv: ['d8d5'] },
        { cp: -400, pv: ['g8f6'] },
      ],
    })
    expect(ms[3].cls).toBe('best')
  })
})

describe('banco oro · Complicado', () => {
  // 18...Cd4 de 190125331682 (Chess.com: Complicado). Pierde un poco frente a 18...Ce5, pero amenaza ...Cxe2 y
  // las blancas solo tienen una respuesta buena (19.Te7).
  it('18...Cd4: Imprecisión que deja al rival una sola respuesta = Complicado', () => {
    const m = one(
      'r1r4k/ppp2Bpp/1bnp4/2q5/8/6Q1/PB2RPPP/5RK1 b - - 4 18',
      'Nd4',
      [
        { cp: 36, pv: ['c6e5'] },
        { cp: 20, pv: ['c8f8'] },
        { cp: -30, pv: ['c6d4'] },
      ],
      [
        { cp: 34, pv: ['e2e7'] },
        { cp: -77, pv: ['e2e1'] },
      ],
    )
    expect(m.cls).toBe('tricky')
  })
})

describe('banco oro · Error, Error grave y Miss', () => {
  const FEN = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'

  it('pierde > 0,20 pero sigue mejor (+8 → +1): Error, no Error grave', () => {
    const m = one(
      FEN,
      'h3',
      [
        { cp: 800, pv: ['d1d8'] },
        { cp: 700, pv: ['g1f1'] },
      ],
      [{ cp: -100, pv: ['g8f8'] }],
    )
    expect(m.cls).toBe('mistake')
  })

  it('pierde > 0,25, queda peor y pierde la torre: Error grave; sin perder material, Error', () => {
    const fen = '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'
    const best = [{ cp: 100, pv: ['g1f1'] }]
    expect(one(fen, 'Rd2', best, [{ cp: 300, pv: ['d8d2'] }]).cls).toBe('blunder')
    expect(one(fen, 'Rd2', best, [{ cp: 300, pv: ['g8f8'] }]).cls).toBe('mistake')
  })

  it('Miss desde una posición ganada (EP ≥ 0,97) sin regalo previo', () => {
    const m = one(
      FEN,
      'h3',
      [
        { cp: 1100, pv: ['d1d8'] },
        { cp: 900, pv: ['g1f1'] },
      ],
      [{ cp: -50, pv: ['g8f8'] }],
    )
    expect(m.cls).toBe('miss')
  })

  it('Miss: el rival deja mate en 1 y no se aprovecha', () => {
    // 3...Cf6?? permite Dxf7#; 4.Cc3 no lo ve.
    const ms = seq(['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Nc3'], {
      5: [{ cp: -50, pv: ['g7g6'] }],
      6: [{ mate: 1, pv: ['h5f7'] }],
      7: [{ cp: -30, pv: ['g7g6'] }],
    })
    expect(ms[5].cls).toBe('blunder')
    expect(ms[6].cls).toBe('miss')
  })

  it('Miss si tras no aprovecharlo queda con EP ≥ 0,40 aunque algo peor (−0,30)', () => {
    const ms = seq(['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Nc3'], {
      5: [{ cp: -50, pv: ['g7g6'] }],
      6: [{ mate: 1, pv: ['h5f7'] }],
      7: [{ cp: 30, pv: ['g7g6'] }],
    })
    expect(ms[6].cls).toBe('miss')
  })

  it('tras un regalo, si además se queda peor, es Error grave y no Miss', () => {
    const ms = seq(['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Nc3'], {
      5: [{ cp: -50, pv: ['g7g6'] }],
      6: [{ cp: 600, pv: ['h5f7'] }],
      7: [{ cp: 300, pv: ['f6h5'] }],
    })
    expect(ms[6].cls).toBe('blunder')
  })
})

interface GoldCase extends Omit<ReviewInput, 'gameId'> {
  ficha: string
  kind: string
  name: string
  expected: MoveClass
  /** Fase que lo arregla, o «datos» si hacen falta más partidas para decidir la regla. */
  pending?: number | 'datos'
}

describe('banco oro · ejemplos de los criterios (docs/criterios-analisis.md)', () => {
  const cases = gold as GoldCase[]

  it('hay tres por clase: claro, límite y contraejemplo', () => {
    expect(cases).toHaveLength(36)
    expect(new Set(cases.map((c) => c.ficha)).size).toBe(12)
  })

  for (const { ficha, kind, name, expected, pending, ...input } of cases) {
    const check = () => expect(buildReview({ gameId: 'oro', ...input }).moves.at(-1)?.cls).toBe(expected)
    if (pending) it.fails(`[pendiente: ${pending === 'datos' ? 'más partidas' : `Fase ${pending}`}] ${ficha} · ${kind}: ${name} debe ser «${expected}»`, check)
    else it(`${ficha} · ${kind}: ${name} es «${expected}»`, check)
  }
})
