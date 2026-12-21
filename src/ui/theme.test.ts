import { describe, expect, it } from 'vitest'
import { migrateMode, migrateTheme, NATIVE_MODE, resolveMode, THEME_BAR } from './theme'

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

describe('modo claro / oscuro', () => {
  it('sin elegir, cada tema va en su modo de siempre (a nadie le cambia nada)', () => {
    expect(NATIVE_MODE).toEqual({ arcade: 'dark', cuaderno: 'light' })
    expect(resolveMode('arcade', null, false)).toBe('dark')
    expect(resolveMode('arcade', null, true)).toBe('dark')
    expect(resolveMode('cuaderno', null, true)).toBe('light')
    expect(resolveMode('cuaderno', null, false)).toBe('light')
  })
  it('Claro y Oscuro mandan sobre el tema y el sistema', () => {
    expect(resolveMode('arcade', 'light', true)).toBe('light')
    expect(resolveMode('cuaderno', 'dark', false)).toBe('dark')
    expect(resolveMode('cuaderno', 'light', true)).toBe('light')
    expect(resolveMode('arcade', 'dark', false)).toBe('dark')
  })
  it('Automático sigue al sistema en los dos temas', () => {
    for (const th of ['arcade', 'cuaderno'] as const) {
      expect(resolveMode(th, 'auto', true)).toBe('dark')
      expect(resolveMode(th, 'auto', false)).toBe('light')
    }
  })
  it('lo guardado se lee tal cual si es válido', () => {
    expect(migrateMode('light', 'arcade')).toBe('light')
    expect(migrateMode('dark', 'cuaderno')).toBe('dark')
    expect(migrateMode('auto', 'arcade')).toBe('auto')
  })
  it('sin modo guardado (o con basura) se queda en el del tema', () => {
    expect(migrateMode(null, 'arcade')).toBeNull()
    expect(migrateMode(null, 'cuaderno')).toBeNull()
    expect(migrateMode('sepia', 'cuaderno')).toBeNull()
  })
  it('migración de «Nocturno»: el claro elegido entonces se conserva; oscuro y «como el sistema» no cambian', () => {
    expect(migrateMode(null, 'light')).toBe('light')
    expect(migrateMode(null, 'dark')).toBeNull()
    expect(migrateMode(null, null)).toBeNull()
    // Un modo ya guardado gana a lo que quedara de Nocturno.
    expect(migrateMode('dark', 'light')).toBe('dark')
  })
  it('hay color de barra para las 4 combinaciones', () => {
    for (const th of ['arcade', 'cuaderno'] as const) for (const m of ['light', 'dark'] as const) expect(THEME_BAR[th][m]).toMatch(/^#[0-9a-f]{6}$/)
  })
})
