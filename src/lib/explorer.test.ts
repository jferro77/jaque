import { describe, expect, it } from 'vitest'
import { Chess } from './chessjs.ts'
import { moveStat, topMoves, wdl, type ExplorerData } from './explorer'

const epd = (sans: string[]) => {
  const c = new Chess()
  for (const s of sans) c.move(s)
  return c.fen().split(' ').slice(0, 4).join(' ')
}

const data: ExplorerData = {
  band: [1300, 1800],
  games: 1000,
  pos: {
    [epd([])]: [
      ['e4', 600, 300, 60],
      ['d4', 400, 200, 50],
    ],
    [epd(['e4'])]: [
      ['c5', 300, 140, 20],
      ['e5', 250, 120, 30],
    ],
  },
}

describe('explorer (NEW-015)', () => {
  it('porcentajes por bando que suman 100', () => {
    expect(wdl(['e4', 600, 300, 60], 'white')).toEqual({ win: 50, draw: 10, loss: 40 })
    expect(wdl(['e4', 600, 300, 60], 'black')).toEqual({ win: 40, draw: 10, loss: 50 })
    const r = wdl(['x', 3, 1, 1], 'white')
    expect(r.win + r.draw + r.loss).toBe(100)
    expect(wdl(['x', 0, 0, 0], 'white')).toEqual({ win: 0, draw: 0, loss: 0 })
  })

  it('estadística de la jugada y la más jugada', () => {
    const s = moveStat(data, ['e2e4', 'e7e5'], 'black')!
    expect(s).toMatchObject({ san: 'e5', n: 250, top: 'c5', isTop: false, total: 550, win: 40, draw: 12, loss: 48 })
    expect(moveStat(data, ['e2e4'], 'white')).toMatchObject({ isTop: true, top: 'e4' })
    expect(moveStat(data, ['e2e4', 'a7a6'], 'black')).toBeUndefined()
    expect(moveStat(null, ['e2e4'], 'white')).toBeUndefined()
  })

  it('jugadas más jugadas tras una línea', () => {
    expect(topMoves(data, ['e2e4'], 'white', 1)).toEqual([{ san: 'c5', n: 300, win: 46, draw: 7, loss: 47 }])
    expect(topMoves(data, ['d2d4'], 'white')).toEqual([])
  })
})
