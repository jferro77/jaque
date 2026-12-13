import { describe, expect, it } from 'vitest'
import { decimal, percent, speedName, timeAgo } from './format'

const NOW = Date.parse('2026-12-11T12:00:00')

describe('timeAgo', () => {
  it('textos relativos', () => {
    expect(timeAgo(NOW - 10_000, NOW)).toBe('ahora')
    expect(timeAgo(NOW - 5 * 60_000, NOW)).toBe('hace 5 min')
    expect(timeAgo(NOW - 3 * 3_600_000, NOW)).toBe('hace 3 h')
    expect(timeAgo(NOW - 30 * 3_600_000, NOW)).toBe('ayer')
    expect(timeAgo(NOW - 4 * 86_400_000, NOW)).toBe('hace 4 días')
    expect(timeAgo(Date.parse('2026-11-02T12:00:00'), NOW)).toMatch(/2/)
  })
  it('ritmos en español', () => {
    expect(speedName('rapid')).toBe('Rápida')
    expect(speedName('otro')).toBe('Otro')
  })
})

describe('números', () => {
  it('coma decimal en cifras y porcentajes', () => {
    expect(decimal(84.55000001)).toBe('84,6')
    expect(decimal(-1.9)).toBe('-1,9')
    expect(percent(84)).toBe('84,0 %')
    expect(percent(84.4, 0)).toBe('84 %')
  })
})
