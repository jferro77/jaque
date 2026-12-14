import { beforeEach, describe, expect, it } from 'vitest'
import { getCoach, setCoach } from './coachPrefs'

const mem = new Map<string, string>()
beforeEach(() => {
  mem.clear()
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) },
    window: { dispatchEvent: () => true },
    CustomEvent: class {},
  })
})

describe('entrenador elegido', () => {
  it('por defecto es Vera y recuerda la elección', () => {
    expect(getCoach()).toBe('vera')
    setCoach('alex')
    expect(getCoach()).toBe('alex')
  })
  it('ignora valores desconocidos (p. ej. la antigua mascota)', () => {
    mem.set('jaque:coach', 'caballo')
    expect(getCoach()).toBe('vera')
  })
})
