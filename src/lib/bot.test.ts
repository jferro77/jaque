import { describe, expect, it } from 'vitest'
import { BOTS, botAcceptsDraw, botFor, chooseBotMove, humanBot, lineScore, MAIA_RATINGS, maiaRating, ownGame, pickBotMove } from './bot'
import type { EngineLine } from './review'

const line = (uci: string, cp?: number, mate?: number): EngineLine => ({ cp, mate, pv: [uci] })
const LINES = [line('e2e4', 40), line('d2d4', 30), line('g1f3', -60), line('a2a3', -250), line('g2g4', -500)]

describe('rival por MultiPV', () => {
  it('cinco rivales, más fuertes y menos tolerantes por nivel', () => {
    expect(BOTS.map((b) => b.level)).toEqual([1, 2, 3, 4, 5])
    for (let i = 1; i < BOTS.length; i++) {
      expect(BOTS[i].maxLoss).toBeLessThan(BOTS[i - 1].maxLoss)
      expect(BOTS[i].rating).toBeGreaterThan(BOTS[i - 1].rating)
    }
    expect(botFor(9)).toBe(BOTS[0])
  })

  it('los mates valen más que cualquier ventaja y el más corto más', () => {
    expect(lineScore({ mate: 1 })).toBeGreaterThan(lineScore({ mate: 3 }))
    expect(lineScore({ mate: 3 })).toBeGreaterThan(lineScore({ cp: 2000 }))
    expect(lineScore({ mate: -2 })).toBeLessThan(lineScore({ cp: -2000 }))
  })

  it('nunca elige una jugada que pierde más de lo tolerado', () => {
    for (const bot of BOTS) {
      for (let r = 0; r < 1; r += 0.01) {
        const uci = pickBotMove(LINES, bot, () => r)!
        const loss = 40 - lineScore(LINES.find((l) => l.pv[0] === uci)!)
        expect(loss).toBeLessThanOrEqual(bot.maxLoss)
      }
    }
  })

  it('el rival flojo varía más que el fuerte', () => {
    const variety = (level: number) => new Set(Array.from({ length: 100 }, (_, i) => pickBotMove(LINES, botFor(level), () => i / 100))).size
    expect(variety(1)).toBeGreaterThan(variety(5))
    expect(variety(5)).toBeLessThanOrEqual(2)
  })

  it('con rnd bajo juega la mejor; da igual el orden de las líneas', () => {
    expect(pickBotMove([...LINES].reverse(), botFor(3), () => 0)).toBe('e2e4')
  })

  it('los fuertes siempre dan mate; los flojos a veces no lo ven', () => {
    const lines = [line('d1h5', undefined, 1), line('e2e4', 50), line('a2a3', 0)]
    expect(pickBotMove(lines, botFor(5), () => 0)).toBe('d1h5')
    expect(pickBotMove(lines, botFor(1), () => 0.99)).toBe('d1h5')
    expect(pickBotMove(lines, botFor(1), () => 0)).not.toBe('d1h5')
  })

  it('sin líneas no hay jugada', () => {
    expect(pickBotMove([], botFor(1))).toBeNull()
    expect(pickBotMove([{ cp: 0, pv: [] }], botFor(1))).toBeNull()
  })

  it('acepta tablas solo si no va mejor y la partida avanzó', () => {
    expect(botAcceptsDraw(10, 40)).toBe(true)
    expect(botAcceptsDraw(10, 10)).toBe(false)
    expect(botAcceptsDraw(200, 40)).toBe(false)
    expect(botAcceptsDraw(null, 40)).toBe(false)
  })
})

describe('partida propia', () => {
  const base = { id: 'x', moves: ['e4', 'e5'], bot: botFor(2), botName: 'Bruno', userName: 'Tú', termination: 'mate', playedAt: 1 }
  it('guarda el resultado desde el lado del usuario y el rating del rival', () => {
    const g = ownGame({ ...base, userColor: 'black', outcome: 'win', practice: false })
    expect(g).toMatchObject({ id: 'jaque:x', source: 'jaque', result: '0-1', white: 'Bruno', black: 'Tú', whiteRating: 1000 })
    expect(g.practice).toBeUndefined()
    expect(ownGame({ ...base, userColor: 'white', outcome: 'loss', practice: true })).toMatchObject({ result: '0-1', practice: true, blackRating: 1000 })
    expect(ownGame({ ...base, userColor: 'white', outcome: 'draw', practice: false }).result).toBe('1/2-1/2')
  })
})

describe('rival humano (NEW-014)', () => {
  const lines: EngineLine[] = [{ cp: 30, pv: ['e2e4'] }]
  it('cada nivel usa un modelo de Maia, de 1100 a 1900', () => {
    expect(BOTS.map((b) => maiaRating(b.level))).toEqual([...MAIA_RATINGS])
    expect(maiaRating(0)).toBe(1100)
    expect(maiaRating(9)).toBe(1900)
  })
  it('el perfil humano guarda el rating del modelo y conserva el resto', () => {
    expect(humanBot(3)).toEqual({ ...botFor(3), rating: 1500 })
  })
  it('juega la jugada de Maia y, si no hay, la del rival entrenador', () => {
    expect(chooseBotMove('d2d4', lines, botFor(3))).toBe('d2d4')
    expect(chooseBotMove(null, lines, botFor(3))).toBe('e2e4')
  })
})
