import { describe, expect, it } from 'vitest'
import { coachLine, pickIndex } from './coachLines'

describe('mensajes del entrenador (MEJ-011)', () => {
  it('nunca repite la anterior', () => {
    for (let prev = 0; prev < 4; prev++)
      for (const r of [0, 0.3, 0.6, 0.99]) expect(pickIndex(4, prev, () => r)).not.toBe(prev)
  })
  it('cubre todas las opciones', () => {
    const seen = new Set([0, 0.34, 0.67, 0.99].map((r) => pickIndex(4, 1, () => r)))
    expect(seen).toEqual(new Set([0, 2, 3]))
    expect(pickIndex(1, 0)).toBe(0)
  })
  it('dos frases seguidas de la misma situación son distintas y se interpolan', () => {
    for (let k = 0; k < 20; k++) expect(coachLine('correct')).not.toBe(coachLine('correct'))
    expect(coachLine('streak', { n: 5 })).toContain('5')
  })
})
