import { describe, expect, it } from 'vitest'
import { countReplies, coverage, repertoireGaps, repLimit, replyStatus, rivalReplies, type RepLine, type ReplyRecord } from './deviations'

const najdorf: RepLine = { id: 'b:e2e4 c7c5 g1f3 d7d6', name: 'Siciliana', color: 'black', uci: ['e2e4', 'c7c5', 'g1f3', 'd7d6'] }
const qgd: RepLine = { id: 'b:d2d4 d7d5 c2c4 e7e6', name: 'GD', color: 'black', uci: ['d2d4', 'd7d5', 'c2c4', 'e7e6'] }
const italian: RepLine = { id: 'w:e2e4 e7e5 g1f3 b8c6 f1c4', name: 'Italiana', color: 'white', uci: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'] }
const lines = [najdorf, qgd, italian]

describe('rivalReplies', () => {
  it('con negras, recoge las jugadas del rival y para en el hueco (2.c3)', () => {
    const r = rivalReplies(['e2e4', 'c7c5', 'c2c3', 'g8f6'], 'black', lines)
    expect(r.map((x) => x.uci.join(' '))).toEqual(['e2e4', 'e2e4 c7c5 c2c3'])
  })
  it('con blancas, la primera jugada del rival es la de las negras', () => {
    const r = rivalReplies(['e2e4', 'c7c5', 'g1f3'], 'white', lines)
    expect(r).toEqual([{ color: 'white', uci: ['e2e4', 'c7c5'] }])
  })
  it('si te sales tú, para sin contar nada más', () => {
    expect(rivalReplies(['e2e4', 'e7e5', 'g1f3'], 'black', lines).map((x) => x.uci.length)).toEqual([1])
  })
  it('una jugada del rival fuera de tus primeras jugadas (1.c4) es un hueco', () => {
    expect(rivalReplies(['c2c4', 'e7e5'], 'black', lines)).toEqual([{ color: 'black', uci: ['c2c4'] }])
  })
  it('cuando tu línea se acaba, lo que juegue el rival no es un hueco', () => {
    const r = rivalReplies(['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4'], 'black', lines)
    expect(r.map((x) => x.uci.length)).toEqual([1, 3])
  })
})

describe('countReplies', () => {
  it('cuenta una vez por partida', () => {
    const m = new Map<string, ReplyRecord>()
    const rep = rivalReplies(['e2e4', 'c7c5', 'c2c3'], 'black', lines)
    expect(countReplies(m, 'g1', rep, 1)).toHaveLength(2)
    expect(countReplies(m, 'g1', rep, 2)).toHaveLength(0)
    countReplies(m, 'g2', rep, 3)
    const gap = m.get('b:e2e4 c7c5 c2c3')!
    expect(gap.games).toEqual(['g1', 'g2'])
    expect(gap.lastAt).toBe(3)
  })
})

describe('replyStatus, huecos y cobertura', () => {
  const m = new Map<string, ReplyRecord>()
  countReplies(m, 'a', rivalReplies(['e2e4', 'c7c5', 'c2c3'], 'black', lines), 1)
  countReplies(m, 'b', rivalReplies(['e2e4', 'c7c5', 'c2c3'], 'black', lines), 2)
  countReplies(m, 'c', rivalReplies(['e2e4', 'c7c5', 'g1f3', 'd7d6'], 'black', lines), 3)
  countReplies(m, 'd', rivalReplies(['c2c4'], 'black', lines), 4)
  const records = [...m.values()]

  it('marca qué tienes y qué no', () => {
    const s = replyStatus(records, lines)
    const by = new Map(s.map((x) => [x.uci.join(' '), x]))
    expect(by.get('e2e4')).toMatchObject({ covered: true, count: 3, lineId: najdorf.id })
    expect(by.get('e2e4 c7c5 c2c3')).toMatchObject({ covered: false, count: 2, lineId: najdorf.id })
    expect(by.get('c2c4')).toMatchObject({ covered: false, count: 1 })
  })
  it('los huecos salen de más a menos repetidos y respetan la profundidad', () => {
    const s = replyStatus(records, lines)
    expect(repertoireGaps(s).map((g) => g.uci.join(' '))).toEqual(['e2e4 c7c5 c2c3', 'c2c4'])
    expect(repertoireGaps(s, 3).map((g) => g.uci.join(' '))).toEqual(['c2c4'])
  })
  it('al añadir la respuesta, el hueco pasa a cubierto', () => {
    const alapin: RepLine = { id: 'x', name: 'Alapin', color: 'black', uci: ['e2e4', 'c7c5', 'c2c3', 'd7d5'] }
    const s = replyStatus(records, [...lines, alapin])
    expect(repertoireGaps(s).map((g) => g.uci.join(' '))).toEqual(['c2c4'])
    expect(coverage(s, new Set([najdorf.id, 'x']))).toEqual({ covered: 3, total: 4 })
  })
  it('cobertura por líneas y posiciones que ya no están en el repertorio', () => {
    const s = replyStatus(records, lines)
    expect(coverage(s, new Set([najdorf.id]))).toEqual({ covered: 2, total: 4 })
    expect(replyStatus(records, [italian])).toEqual([])
  })
})

describe('repLimit', () => {
  it('crece con el nivel y cae en N1 si no se conoce', () => {
    expect(repLimit(1).lines).toBeLessThan(repLimit(5).lines)
    expect(repLimit(9)).toEqual(repLimit(1))
  })
})
