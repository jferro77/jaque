import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import {
  describeBoard,
  drawText,
  gameStatus,
  isPromotion,
  isValidFen,
  legalDests,
  parseMoveInput,
  playUci,
  sanLineToUci,
  uciLineToSan,
} from './chess'
import { localSan } from './notation'

/** Reglas del ajedrez tal y como las usa la app (Fase 2a): lo que chess.js hace por nosotros y lo que añadimos. */

const START = new Chess().fen()

describe('enroque', () => {
  const both = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1'
  it('corto y largo aparecen como destinos del rey y mueven la torre', () => {
    expect(legalDests(new Chess(both)).get('e1')).toEqual(expect.arrayContaining(['g1', 'c1']))
    const c = new Chess(both)
    expect(playUci(c, 'e1g1')?.san).toBe('O-O')
    expect(c.get('f1')).toEqual({ type: 'r', color: 'w' })
    const d = new Chess(both)
    expect(playUci(d, 'e1c1')?.san).toBe('O-O-O')
    expect(d.get('d1')).toEqual({ type: 'r', color: 'w' })
  })
  it('no se puede enrocar en jaque, a través de jaque ni sin derechos', () => {
    expect(playUci(new Chess('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1'), 'e1g1')).toBeNull() // en jaque
    expect(playUci(new Chess('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1'), 'e1g1')).toBeNull() // f1 atacada
    expect(playUci(new Chess('4k3/8/8/8/8/8/8/R3K2R w Q - 0 1'), 'e1g1')).toBeNull() // sin derecho corto
    expect(playUci(new Chess('4k3/8/8/8/8/8/8/R3K2R w Q - 0 1'), 'e1c1')).not.toBeNull()
  })
  it('mover el rey o la torre quita el derecho', () => {
    const c = new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    playUci(c, 'h1h2')
    expect(c.fen().split(' ')[2]).toBe('Qkq')
  })
})

describe('al paso', () => {
  it('solo justo después del doble avance', () => {
    const d = new Chess('4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1')
    playUci(d, 'd7d5')
    const ep = playUci(new Chess(d.fen()), 'e5d6')
    expect(ep?.san).toBe('exd6')
    expect(ep?.isEnPassant()).toBe(true)
    // Una jugada después ya no vale.
    playUci(d, 'e1e2')
    playUci(d, 'e8e7')
    expect(playUci(d, 'e5d6')).toBeNull()
  })
  it('captura el peón aunque no esté en la casilla de destino', () => {
    const c = new Chess('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2')
    playUci(c, 'e5d6')
    expect(c.get('d5')).toBeFalsy()
  })
})

describe('coronación', () => {
  const fen = '1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1'
  it('se detecta como coronación, también capturando', () => {
    const c = new Chess(fen)
    expect(isPromotion(c, 'a7', 'a8')).toBe(true)
    expect(isPromotion(c, 'a7', 'b8')).toBe(true)
    expect(isPromotion(new Chess(START), 'e2', 'e4')).toBe(false)
  })
  it.each([
    ['q', 'a8=Q'],
    ['r', 'a8=R'],
    ['b', 'a8=B'],
    ['n', 'a8=N'],
  ])('corona a %s (incluidas piezas menores)', (p, san) => {
    const c = new Chess(fen)
    expect(playUci(c, 'a7a8' + p)?.san).toBe(san)
    expect(c.get('a8')).toEqual({ type: p, color: 'w' })
  })
  it('la coronación a caballo con jaque es la que da jaque', () => {
    expect(playUci(new Chess('3k4/4P3/8/8/8/8/8/4K3 w - - 0 1'), 'e7e8n')?.san).toBe('e8=N')
    expect(playUci(new Chess('5k2/4P3/8/8/8/8/8/4K3 w - - 0 1'), 'e7e8n')?.san).toBe('e8=N')
    expect(playUci(new Chess('8/4P1k1/8/8/8/8/8/4K3 w - - 0 1'), 'e7e8n')?.san).toBe('e8=N+')
  })
  it('se escribe en español o en inglés', () => {
    expect(parseMoveInput(fen, 'a8=C', 'es')).toBe('a7a8n')
    expect(parseMoveInput(fen, 'axb8=A', 'es')).toBe('a7b8b')
    expect(parseMoveInput(fen, 'a8=N', 'en')).toBe('a7a8n')
    expect(parseMoveInput(fen, 'a7a8r', 'es')).toBe('a7a8r')
  })
})

describe('jaque, mate y ahogado', () => {
  it('jaque no acaba la partida; el rey debe salir', () => {
    const c = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')
    expect(playUci(c, 'a1a8')?.san).toBe('Ra8+')
    expect(c.inCheck()).toBe(true)
    expect(gameStatus(c.fen())).toEqual({ over: false })
    expect(c.moves().every((m) => m.startsWith('K'))).toBe(true)
  })
  it('mate del pastor: ganan las blancas', () => {
    const c = new Chess()
    for (const m of ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']) c.move(m)
    expect(gameStatus(c.fen())).toEqual({ over: true, reason: 'checkmate', winner: 'white' })
  })
  it('mate del loco: ganan las negras', () => {
    const c = new Chess()
    for (const m of ['f3', 'e5', 'g4', 'Qh4#']) c.move(m)
    expect(gameStatus(c.fen())).toEqual({ over: true, reason: 'checkmate', winner: 'black' })
  })
  it('ahogado: sin jugadas y sin jaque', () => {
    const fen = 'k7/2Q5/1K6/8/8/8/8/8 b - - 0 1'
    expect(gameStatus(fen)).toEqual({ over: true, reason: 'stalemate' })
    expect(describeBoard(fen)).toContain('Tablas por ahogado.')
  })
})

describe('tablas', () => {
  it('triple repetición: hace falta el historial', () => {
    const c = new Chess()
    const fens = [c.fen()]
    for (const m of ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']) {
      c.move(m)
      fens.push(c.fen())
    }
    // Sin historial el FEN no sabe nada; con él, la posición inicial sale por tercera vez.
    expect(gameStatus(c.fen())).toEqual({ over: false })
    expect(gameStatus(c.fen(), fens)).toEqual({ over: true, reason: 'threefold' })
    expect(gameStatus(c.fen(), fens.slice(0, -1))).toEqual({ over: true, reason: 'threefold' })
    // Dos veces no basta.
    expect(gameStatus(fens[4], fens.slice(0, 5))).toEqual({ over: false })
    // Coincide con chess.js cuando tiene la partida entera.
    expect(c.isThreefoldRepetition()).toBe(true)
  })
  it('la repetición ignora los relojes pero no el turno ni los enroques', () => {
    const a = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'
    expect(gameStatus(a, [a.replace('0 1', '4 3'), a.replace('0 1', '8 5')]).over).toBe(true)
    expect(gameStatus(a, [a.replace(' w ', ' b '), a.replace(' w ', ' b ')]).over).toBe(false)
    expect(gameStatus(a, [a.replace('KQkq', 'kq'), a.replace('KQkq', 'kq')]).over).toBe(false)
  })
  it('regla de las 50 jugadas (100 medias jugadas sin captura ni peón)', () => {
    expect(gameStatus('4k3/8/8/8/8/8/4R3/4K3 w - - 100 80')).toEqual({ over: true, reason: 'fifty' })
    expect(gameStatus('4k3/8/8/8/8/8/4R3/4K3 w - - 99 80')).toEqual({ over: false })
    expect(describeBoard('4k3/8/8/8/8/8/4R3/4K3 w - - 100 80')).toContain('Tablas por la regla de las 50 jugadas.')
  })
  it('el mate prevalece sobre las 50 jugadas', () => {
    expect(gameStatus('R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 100 80').over && gameStatus('R5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 100 80')).toMatchObject({
      reason: 'checkmate',
    })
  })
  it.each([
    ['rey contra rey', '4k3/8/8/8/8/8/8/4K3 w - - 0 1', true],
    ['rey y alfil', '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1', true],
    ['rey y caballo', '4k3/8/8/8/8/8/8/1N2K3 w - - 0 1', true],
    ['alfiles del mismo color', '4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1', true],
    ['rey y torre', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', false],
    ['rey y peón', '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', false],
    ['dos caballos', '4k3/8/8/8/8/8/8/1NN1K3 w - - 0 1', false],
  ])('material insuficiente: %s', (_, fen, draw) => {
    expect(gameStatus(fen).over).toBe(draw)
    if (draw) expect(gameStatus(fen)).toEqual({ over: true, reason: 'insufficient' })
  })
  it('cada motivo tiene texto propio', () => {
    const texts = (['stalemate', 'threefold', 'fifty', 'insufficient'] as const).map(drawText)
    expect(new Set(texts).size).toBe(4)
  })
})

describe('FEN, PGN y SAN', () => {
  it('FEN: acepta válidos y rechaza rotos', () => {
    expect(isValidFen(START)).toBe(true)
    expect(isValidFen('8/8/8/8/8/8/8/8 w - - 0 1')).toBe(false) // sin reyes
    expect(isValidFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1')).toBe(false) // 7 filas
    expect(isValidFen('basura')).toBe(false)
  })
  it('PGN: ida y vuelta conserva las jugadas y el resultado', () => {
    const c = new Chess()
    for (const m of ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']) c.move(m)
    const pgn = c.pgn()
    const d = new Chess()
    d.loadPgn(pgn)
    expect(d.fen()).toBe(c.fen())
    expect(d.history()).toEqual(c.history())
    expect(d.isCheckmate()).toBe(true)
  })
  it('PGN con FEN inicial, comentarios y variantes', () => {
    const d = new Chess()
    d.loadPgn('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/8/R3K3 w - - 0 1"]\n\n1. Ra8+ {jaque} (1. Kd2) 1... Kd7 *')
    expect(d.history()).toEqual(['Ra8+', 'Kd7'])
  })
  it('SAN↔UCI: ida y vuelta con enroque, al paso y coronación', () => {
    const fen = 'r3k2r/pP6/8/3pP3/8/8/8/R3K2R w KQkq d6 0 1'
    const ucis = ['e5d6', 'e8g8', 'b7a8n', 'f8f1']
    const sans = uciLineToSan(fen, ucis)
    expect(sans).toEqual(['exd6', 'O-O', 'bxa8=N', 'Rf1+'])
    expect(sanLineToUci(fen, sans)).toEqual(ucis)
    expect(() => uciLineToSan(fen, ['e1e3'])).toThrow()
  })
  it('SAN español↔inglés: se muestra en el idioma y se acepta en los dos', () => {
    expect(['Nf3', 'Bxb5+', 'O-O-O', 'exd8=Q#', 'Kxe2', 'Rae1'].map((s) => localSan(s, 'es'))).toEqual([
      'Cf3',
      'Axb5+',
      'O-O-O',
      'exd8=D#',
      'Rxe2',
      'Tae1',
    ])
    expect(localSan('Nf3', 'en')).toBe('Nf3')
    // Lo que se muestra en español vuelve a ser la misma jugada al escribirlo.
    const c = new Chess()
    for (const san of ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'O-O']) {
      const uci = parseMoveInput(c.fen(), localSan(san, 'es'), 'es')
      expect(uci).not.toBeNull()
      expect(c.move(san).lan).toBe(uci)
    }
  })
})
