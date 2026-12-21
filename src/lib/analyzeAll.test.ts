import { describe, expect, it } from 'vitest'
import { batteryPause, batteryPauseMessage, estimateSeconds, formatCount, formatDuration, parseBatteryPause, secondsPerGame, shouldPauseForBattery } from './analyzeAll'

describe('Analizar todas', () => {
  it('estima ~5 s por partida a profundidad 12 y usa lo medido si lo hay', () => {
    expect(secondsPerGame(12)).toBe(5)
    expect(estimateSeconds(1450, 12)).toBe(7250)
    expect(estimateSeconds(10, 12, 8)).toBe(80)
    expect(estimateSeconds(-3, 12)).toBe(0)
  })
  it('con varios motores a la vez la estimación baja, pero nunca de 1 s', () => {
    expect(secondsPerGame(16, 6)).toBeLessThan(secondsPerGame(16) / 3)
    expect(secondsPerGame(16, 2)).toBeGreaterThan(secondsPerGame(16) / 2)
    expect(secondsPerGame(10, 6)).toBeGreaterThanOrEqual(1)
    expect(estimateSeconds(100, 16, undefined, 6)).toBe(100 * secondsPerGame(16, 6))
  })
  it('formatea la duración en español', () => {
    expect(formatDuration(30)).toBe('menos de 1 min')
    expect(formatDuration(12 * 60)).toBe('~12 min')
    expect(formatDuration(7250)).toBe('~2 h 1 min')
    expect(formatDuration(7200)).toBe('~2 h')
  })
  it('agrupa los miles también con 4 cifras', () => {
    expect(formatCount(312)).toBe('312')
    expect(formatCount(1450)).toBe('1 450')
    expect(formatCount(1234567)).toBe('1 234 567')
  })
  it('pausa por batería solo cuando toca', () => {
    expect(shouldPauseForBattery(null, true)).toBeNull()
    expect(shouldPauseForBattery({ charging: true, level: 0.05 }, true)).toBeNull()
    expect(shouldPauseForBattery({ charging: false, level: 0.9 }, true)).toMatch(/no está cargando/)
    expect(shouldPauseForBattery({ charging: false, level: 0.9 }, false)).toBeNull()
    expect(shouldPauseForBattery({ charging: false, level: 0.1 }, false)).toMatch(/batería baja \(10 %\)/)
  })
  it('el motivo de la pausa por batería se guarda y se recupera tras recargar (JQ-012)', () => {
    const low = batteryPause({ charging: false, level: 0.1 }, false)!
    expect(low).toEqual({ kind: 'low', pct: 10 })
    const back = parseBatteryPause(JSON.stringify(low))!
    expect(batteryPauseMessage(back)).toMatch(/batería baja \(10 %\)/)
    expect(parseBatteryPause(JSON.stringify(batteryPause({ charging: false, level: 0.9 }, true)))).toEqual({ kind: 'saver' })
    for (const bad of [null, '', 'battery', '{"kind":"low"}', '{"kind":"otro"}', '[1]']) expect(parseBatteryPause(bad)).toBeNull()
  })
})
