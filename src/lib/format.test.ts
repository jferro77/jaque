import { describe, expect, it } from 'vitest'
import { decimal, friendlyError, percent, speedName, timeAgo } from './format'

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

describe('friendlyError', () => {
  it('traduce los errores de red con el nombre del sitio', () => {
    expect(friendlyError(new TypeError('Failed to fetch'), { site: 'Chess.com' })).toBe(
      'No hay conexión o Chess.com no responde. Inténtalo de nuevo.',
    )
    expect(friendlyError(new TypeError('NetworkError when attempting to fetch resource.'), { site: 'Lichess' })).toBe(
      'No hay conexión o Lichess no responde. Inténtalo de nuevo.',
    )
    expect(friendlyError(new TypeError('Load failed'))).toMatch(/^No hay conexión o el servidor no responde/)
  })

  it('deja pasar los mensajes propios en español', () => {
    expect(friendlyError(new Error('Ese usuario no existe en Chess.com.'))).toBe('Ese usuario no existe en Chess.com.')
    expect(friendlyError(new Error('No se pudo leer Chess.com (500).'))).toBe('No se pudo leer Chess.com (500).')
  })

  it('cambia los mensajes técnicos en inglés por uno en español', () => {
    expect(friendlyError(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe('Algo ha fallado. Inténtalo de nuevo.')
    expect(friendlyError(new Error('Invalid login credentials'), { fallback: 'No se pudo entrar.' })).toBe('No se pudo entrar.')
    expect(friendlyError(new Error('Email rate limit exceeded'))).toMatch(/^Demasiados intentos/)
    expect(friendlyError(new Error('Unable to validate email address: invalid format'))).toMatch(/correo no parece válido/)
    expect(friendlyError(new SyntaxError('Unexpected token < in JSON at position 0'))).toMatch(/formato esperado/)
  })

  it('acepta cualquier cosa', () => {
    expect(friendlyError(undefined)).toBe('Algo ha fallado. Inténtalo de nuevo.')
    expect(friendlyError('Sin partidas.')).toBe('Sin partidas.')
  })
})
