import { describe, expect, it } from 'vitest'
import { speakable } from './speech'

describe('speakable', () => {
  it('lee las jugadas con pieza o captura y deja las casillas', () => {
    expect(speakable('Juega Cxe5 y luego Dh5+. La casilla e4 manda.', 'es')).toBe(
      'Juega caballo captura en e5 y luego dama a h5, jaque. La casilla e4 manda.',
    )
  })
  it('enroques y capturas de peón', () => {
    expect(speakable('O-O y dxe5', 'es')).toBe('enroque corto y peón de d captura en e5')
  })
  it('quita emojis y flechas', () => {
    expect(speakable('💡 Mira → aquí', 'es')).toBe('Mira aquí')
  })
  it('no confunde palabras con jugadas', () => {
    expect(speakable('Ataca a la Torre y al Caballo.', 'es')).toBe('Ataca a la Torre y al Caballo.')
  })
})
