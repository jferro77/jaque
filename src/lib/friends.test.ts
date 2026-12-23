import { describe, expect, it } from 'vitest'
import { parseFriendInput } from './friends'

describe('añadir a un amigo', () => {
  it('vale el código, el enlace o el mensaje entero', () => {
    expect(parseFriendInput(' abc-234 ')).toBe('ABC234')
    expect(parseFriendInput('https://jaque-9e3.pages.dev/?amigo=ABC234')).toBe('ABC234')
    expect(parseFriendInput('¿Nos vemos en Jaque? https://x.dev/?v=friends&amigo=abc234#a hola')).toBe('ABC234')
    expect(parseFriendInput('https://x.dev/?amigo=corto')).toBeNull()
    expect(parseFriendInput('hola')).toBeNull()
  })
})
