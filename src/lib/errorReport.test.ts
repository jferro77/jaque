import { describe, expect, it, vi } from 'vitest'
import { createReporter, errorRow, MAX_REPORTS, scrub, viewName } from './errorReport'

describe('errorReport', () => {
  it('quita correos, query de URL y claves', () => {
    expect(scrub('fallo de ana.lopez@example.com')).toBe('fallo de [correo]')
    expect(scrub('at https://jaque.app/assets/x.js?token=abc#access_token=zzz:1:2')).toBe('at https://jaque.app/assets/x.js')
    expect(scrub('jwt eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl fin')).toBe('jwt […] fin')
  })

  it('la vista es solo el nombre de la pantalla', () => {
    expect(viewName('?v=review&partida=lichess:abc&jugada=3')).toBe('review')
    expect(viewName('')).toBe('home')
  })

  it('recorta mensaje y pila', () => {
    const e = new Error('x '.repeat(1000))
    e.stack = 'y '.repeat(5000)
    const r = errorRow('error', e, '?v=puzzles', '1.0')
    expect(r.message.length).toBe(500)
    expect(r.stack!.length).toBe(4000)
    expect(r).toMatchObject({ kind: 'error', view: 'puzzles', version: '1.0' })
  })

  it(`envía como mucho ${MAX_REPORTS} por sesión y sin repetir`, () => {
    const send = vi.fn(() => Promise.resolve())
    const report = createReporter(send, 'v')
    report('error', new Error('a'), '')
    report('error', new Error('a'), '')
    for (let i = 0; i < 10; i++) report('rejection', `fallo ${i}`, '')
    expect(send).toHaveBeenCalledTimes(MAX_REPORTS)
  })
})
