import { describe, expect, it } from 'vitest'
import { migrateTheme } from './theme'

describe('temas', () => {
  it('quien tenía «Nocturno» (claro, oscuro o como el sistema) pasa a Arcade sin preguntar', () => {
    expect(migrateTheme('dark')).toBe('arcade')
    expect(migrateTheme('light')).toBe('arcade')
    expect(migrateTheme(null)).toBe('arcade')
    expect(migrateTheme('cualquier cosa')).toBe('arcade')
  })
  it('respeta el tema elegido', () => {
    expect(migrateTheme('arcade')).toBe('arcade')
    expect(migrateTheme('cuaderno')).toBe('cuaderno')
  })
})
