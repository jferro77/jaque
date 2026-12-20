import { describe, expect, it } from 'vitest'
import { newSrsCard, Rating, reviewCard, type SrsCard } from './srs'
import {
  areaOf,
  cardHealth,
  healthTone,
  isRescue,
  memoryReport,
  recallOrder,
  RESCUE_MAX,
  rescueBonus,
  retrievability,
  tandaSize,
} from './memory'
import { DEFEND_ROUNDS, endedLine, expectedMoves, liveLines, rivalMove, roundColor, userTurn, lineUrgency, type DefLine } from './defend'

const DAY = 86_400_000
const t0 = new Date('2026-12-01T10:00:00Z')

/** Tarjeta repasada bien varias veces (intervalo de días). */
function learned(kind: SrsCard['kind'], id: string, times = 3): SrsCard {
  let c = newSrsCard(kind, id, id, t0)
  let now = t0
  for (let i = 0; i < times; i++) {
    c = reviewCard(c, Rating.Good, now)
    now = new Date(c.due)
  }
  return c
}

describe('memoria (F6)', () => {
  it('el recuerdo baja con el tiempo y vale ≈ 0,9 al vencer', () => {
    const c = learned('lesson', 'a')
    const last = new Date(c.card.last_review!).getTime()
    expect(retrievability(c, last)).toBeCloseTo(1, 5)
    expect(retrievability(c, c.due)).toBeGreaterThan(0.87)
    expect(retrievability(c, c.due)).toBeLessThan(0.93)
    expect(retrievability(c, c.due + 30 * DAY)).toBeLessThan(retrievability(c, c.due))
  })

  it('salud: 1 al día, baja con el atraso y llega a 0', () => {
    const c = learned('lesson', 'a')
    expect(cardHealth(c, c.due - 1)).toBe(1)
    const late = cardHealth(c, c.due + 3 * (c.due - new Date(c.card.last_review!).getTime()))
    expect(late).toBeLessThan(1)
    expect(cardHealth(c, c.due + 3650 * DAY)).toBe(0)
    expect(healthTone(0.9)).toBe('fresh')
    expect(healthTone(0.7)).toBe('fading')
    expect(healthTone(0.3)).toBe('cracked')
  })

  it('rescate: solo vencidas con el recuerdo bajo', () => {
    const c = learned('puzzle', 'p')
    expect(isRescue(c, c.due - 1)).toBe(false)
    expect(isRescue(c, c.due)).toBe(false)
    expect(isRescue(c, c.due + 3650 * DAY)).toBe(true)
    expect(rescueBonus(0)).toBe(0)
    expect(rescueBonus(2)).toBe(10)
    expect(rescueBonus(100)).toBe(RESCUE_MAX)
  })

  it('informe por áreas: errores = puzzles, partidas y ventajas', () => {
    expect(areaOf('puzzle')).toBe('errors')
    expect(areaOf('mistake')).toBe('errors')
    expect(areaOf('convert')).toBe('errors')
    const fresh = learned('lesson', 'l1')
    const old = learned('opening', 'o1')
    const now = fresh.due - 1
    const r = memoryReport([fresh, { ...old, due: now - 1000 * DAY, card: { ...old.card, last_review: new Date(now - 1000 * DAY) } }], now)
    expect(r.areas.map((a) => a.area)).toEqual(['lessons', 'openings'])
    expect(r.areas[0].health).toBe(1)
    expect(r.areas[1].health).toBe(0)
    expect(r.health).toBeCloseTo(0.5)
    expect(r.due).toBe(1)
    expect(r.rescue).toBe(1)
    expect(memoryReport([]).health).toBeNull()
  })

  it('tandas de 5 a 10 y lo que antes se olvida va primero', () => {
    expect(tandaSize(3)).toBe(3)
    expect(tandaSize(30)).toBe(8)
    expect(tandaSize(30, 2)).toBe(5)
    expect(tandaSize(30, 20)).toBe(10)
    const a = learned('lesson', 'a', 1)
    const b = learned('lesson', 'b', 4)
    const now = Math.max(a.due, b.due) + DAY
    expect(recallOrder([b, a], now).map((c) => c.id)).toEqual(['a', 'b'])
  })
})

describe('defiende tu repertorio (F6)', () => {
  const lines: DefLine[] = [
    { id: 'sic', color: 'white', uci: ['e2e4', 'c7c5', 'g1f3'] },
    { id: 'fr', color: 'white', uci: ['e2e4', 'e7e6', 'd2d4'] },
    { id: 'kp', color: 'white', uci: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'] },
    { id: 'blk', color: 'black', uci: ['d2d4', 'd7d5'] },
  ]
  const white = lines.filter((l) => l.color === 'white')

  it('líneas vivas, turno y jugadas esperadas', () => {
    expect(liveLines(white, ['e2e4']).length).toBe(3)
    expect(liveLines(white, ['e2e4', 'c7c5']).map((l) => l.id)).toEqual(['sic'])
    expect(endedLine(white, ['e2e4', 'c7c5', 'g1f3'])?.id).toBe('sic')
    expect(userTurn('white', 0)).toBe(true)
    expect(userTurn('black', 0)).toBe(false)
    expect(expectedMoves(white, [])).toEqual(['e2e4'])
  })

  it('el rival juega la desviación de tu línea más débil', () => {
    const health: Record<string, number> = { sic: 0.9, fr: 0.2, kp: 0.6 }
    const urg = (id: string) => lineUrgency(health[id], false)
    expect(rivalMove(white, ['e2e4'], urg)).toBe('e7e6')
    // Ya jugada en la tanda: busca otra rama.
    const urg2 = (id: string) => lineUrgency(health[id], id === 'fr')
    expect(rivalMove(white, ['e2e4'], urg2)).toBe('e7e5')
    expect(rivalMove(white, ['e2e4', 'c7c5', 'g1f3'], urg)).toBeNull()
    // Empate: decide `tie`.
    const same = () => 0.5
    expect(rivalMove(white, ['e2e4'], same, 0)).not.toBe(rivalMove(white, ['e2e4'], same, 0.99))
    expect(roundColor(lines, (id) => (id === 'blk' ? 1 : 0))).toBe('black')
    expect(DEFEND_ROUNDS).toBeGreaterThanOrEqual(3)
  })
})
