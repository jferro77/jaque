import { describe, expect, it } from 'vitest'
import { allowedDue, bumpDone, doneToday, remaining } from './reviewCap'

const card = (id: string, due: number, kind = 'puzzle') => ({ id, due, kind })

describe('tope de repasos (MEJ-006)', () => {
  it('sin tope pasan todas', () => {
    expect(allowedDue([card('a', 1), card('b', 2)], 0, 99).size).toBe(2)
  })
  it('con tope pasan las más antiguas y lo hecho hoy descuenta', () => {
    const due = [card('c', 3), card('a', 1), card('b', 2, 'opening')]
    expect([...allowedDue(due, 2, 0)].sort()).toEqual(['a', 'b'])
    expect([...allowedDue(due, 2, 1)]).toEqual(['a'])
    expect(allowedDue(due, 2, 5).size).toBe(0)
  })
  it('las tarjetas de «Remata tu ventaja» no cuentan', () => {
    expect([...allowedDue([card('x', 1, 'convert'), card('a', 2)], 1, 1)]).toEqual(['x'])
  })
  it('el contador vuelve a cero cada día', () => {
    const s = bumpDone(bumpDone(null, '2026-01-01'), '2026-01-01')
    expect(doneToday(s, '2026-01-01')).toBe(2)
    expect(doneToday(s, '2026-01-02')).toBe(0)
    expect(bumpDone(s, '2026-01-02')).toEqual({ day: '2026-01-02', n: 1 })
    expect(remaining(0, 10)).toBe(Infinity)
    expect(remaining(5, 10)).toBe(0)
  })
})
