import { describe, expect, it } from 'vitest'
import { formatEval, lineCollector, parseBestMove, parseInfo, whitePov } from './uci'

describe('uci', () => {
  it('parsea info con cp', () => {
    const i = parseInfo(
      'info depth 12 seldepth 18 multipv 1 score cp 34 nodes 1000 nps 5000 time 200 pv e2e4 e7e5 g1f3',
    )
    expect(i).toEqual({ depth: 12, multipv: 1, cp: 34, pv: ['e2e4', 'e7e5', 'g1f3'] })
  })

  it('parsea mate y cotas', () => {
    const i = parseInfo('info depth 20 multipv 2 score mate -3 upperbound pv h7h8')
    expect(i?.mate).toBe(-3)
    expect(i?.multipv).toBe(2)
    expect(i?.pv).toEqual(['h7h8'])
  })

  it('ignora líneas sin pv', () => {
    expect(parseInfo('info string NNUE evaluation enabled')).toBeNull()
    expect(parseInfo('uciok')).toBeNull()
  })

  it('bestmove', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toBe('e2e4')
    expect(parseBestMove('bestmove (none)')).toBeNull()
  })

  it('punto de vista y formato', () => {
    expect(whitePov({ cp: 50 }, 'b')).toEqual({ cp: -50, mate: undefined })
    expect(formatEval({ cp: 134 })).toBe('+1.3')
    expect(formatEval({ cp: -40 })).toBe('-0.4')
    expect(formatEval({ mate: -2 })).toBe('#-2')
  })

  it('si un tope corta la búsqueda, se queda con la última vuelta completa', () => {
    const c = lineCollector()
    const add = (l: string) => c.add(parseInfo(l)!)
    add('info depth 1 multipv 1 score cp 5 pv a2a3')
    add('info depth 1 multipv 2 score cp 4 pv b2b3')
    add('info depth 9 multipv 1 score cp 30 pv e2e4')
    add('info depth 9 multipv 2 score cp 20 pv d2d4')
    add('info depth 10 multipv 1 score cp 90 lowerbound pv d2d4')
    add('info depth 10 multipv 1 score cp 80 pv d2d4')
    add('info depth 9 multipv 2 score cp 30 pv e2e4')
    expect(c.result()).toEqual({ depth: 9, lines: [{ cp: 30, mate: undefined, pv: ['e2e4'] }, { cp: 20, mate: undefined, pv: ['d2d4'] }] })
    add('info depth 10 multipv 2 score cp 25 pv e2e4')
    expect(c.result()).toMatchObject({ depth: 10, lines: [{ cp: 80 }, { cp: 25 }] })
  })
})
