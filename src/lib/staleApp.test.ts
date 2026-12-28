import { describe, expect, it } from 'vitest'
import { isPartError, mayRefresh } from './staleApp'

describe('app abierta durante una actualización', () => {
  it('reconoce el trozo que ya no está en cada navegador, y nada más', () => {
    expect(isPartError(new TypeError('Failed to fetch dynamically imported module: https://x/assets/A-1.js'))).toBe(true)
    expect(isPartError(new TypeError('error loading dynamically imported module: https://x/assets/A-1.js'))).toBe(true)
    expect(isPartError(new TypeError('Importing a module script failed.'))).toBe(true)
    expect(isPartError(new Error('Unable to preload CSS for /assets/A-1.css'))).toBe(true)
    expect(isPartError(new TypeError('Failed to fetch'))).toBe(false)
    expect(isPartError(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false)
    expect(isPartError(undefined)).toBe(false)
  })
  it('recarga una vez, nunca en bucle ni sin conexión', () => {
    const now = 1_000_000
    expect(mayRefresh(true, 0, now)).toBe(true)
    expect(mayRefresh(true, now - 5_000, now)).toBe(false)
    expect(mayRefresh(true, now - 61_000, now)).toBe(true)
    expect(mayRefresh(false, 0, now)).toBe(false)
    // El reloj del móvil ha ido hacia atrás.
    expect(mayRefresh(true, now + 9_000_000, now)).toBe(true)
  })
})
