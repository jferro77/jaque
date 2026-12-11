import { describe, expect, it } from 'vitest'
import { speedName, timeAgo } from './format'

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
