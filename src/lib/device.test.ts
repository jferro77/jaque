import { describe, expect, it } from 'vitest'
import { analysisPlan, analysisWorkers, deepDepthFor, deepLimits, defaultDepth, deviceTier } from './device'
import { addGameTiming, measuredSecondsPerGame, readPerf, summarize, writePerf, type GameTiming } from './perf'

describe('Profundidad según el dispositivo', () => {
  it('clasifica la gama', () => {
    expect(deviceTier({ cores: 4, memoryGB: 4, mobile: true })).toBe('low')
    expect(deviceTier({ cores: 8, memoryGB: 2, mobile: true })).toBe('low')
    expect(deviceTier({ cores: 8, memoryGB: 4, mobile: true })).toBe('mid')
    expect(deviceTier({ cores: 8, memoryGB: 8, mobile: true })).toBe('mid') // un móvil nunca es «potente»
    expect(deviceTier({ cores: 12, memoryGB: 8, mobile: false })).toBe('high')
    expect(deviceTier({ cores: 8, mobile: false })).toBe('high') // Firefox/Safari: sin deviceMemory
    expect(deviceTier({ cores: 6, memoryGB: 8, mobile: false })).toBe('mid')
    expect(deviceTier({ mobile: false })).toBe('mid') // sin datos
  })
  it('elige 10 en gama baja, 14 en el móvil y 16 en el ordenador (más cerca de Chess.com)', () => {
    expect(defaultDepth({ cores: 4, mobile: true })).toBe(10)
    expect(defaultDepth({ cores: 8, memoryGB: 4, mobile: true })).toBe(14)
    expect(defaultDepth({ cores: 6, mobile: false })).toBe(16)
    expect(defaultDepth({ cores: 16, memoryGB: 8, mobile: false })).toBe(16)
  })
  it('repasa menos en el móvil', () => {
    expect(deepLimits({ cores: 8, memoryGB: 4, mobile: true })).toEqual({ maxPlies: 3, nearGreat: false, maxPositions: 6 })
    expect(deepLimits({ cores: 8, mobile: false })).toEqual({ maxPlies: 4, nearGreat: true })
  })
  it('usa varios motores sin pasarse de memoria ni de núcleos', () => {
    expect(analysisWorkers({ cores: 16, memoryGB: 8, mobile: false })).toBe(6)
    expect(analysisWorkers({ cores: 8, mobile: false })).toBe(4)
    expect(analysisWorkers({ cores: 8, memoryGB: 4, mobile: false })).toBe(3)
    expect(analysisWorkers({ cores: 8, memoryGB: 8, mobile: true })).toBe(3)
    expect(analysisWorkers({ cores: 8, memoryGB: 4, mobile: true })).toBe(2)
    expect(analysisWorkers({ cores: 6, mobile: true })).toBe(2) // iPhone: no dice la memoria
    expect(analysisWorkers({ cores: 8, memoryGB: 2, mobile: true })).toBe(1)
    expect(analysisWorkers({ cores: 2, memoryGB: 8, mobile: false })).toBe(1)
    expect(analysisWorkers({ mobile: false })).toBe(1)
  })
  it('el plan de análisis junta todo lo del dispositivo (lo comparten la app y el banco de pruebas)', () => {
    expect(analysisPlan({ cores: 16, memoryGB: 8, mobile: false })).toEqual({ depth: 16, deepDepth: undefined, lines: 2, lanes: 6, deepLimits: { maxPlies: 4, nearGreat: true }, baseNodes: 2_200_000, deepNodes: 825_000 })
    expect(analysisPlan({ cores: 8, memoryGB: 4, mobile: true })).toEqual({ depth: 14, deepDepth: 16, lines: 2, lanes: 2, deepLimits: { maxPlies: 3, nearGreat: false, maxPositions: 6 }, baseNodes: 687_500, deepNodes: 257_813 })
    // Gama baja: la base, a prof. 10, no lleva tope de tiempo.
    expect(analysisPlan({ cores: 4, memoryGB: 2, mobile: true })).toMatchObject({ depth: 10, deepDepth: 16, lanes: 1, baseNodes: undefined })
    // Profundidad elegida a mano.
    expect(analysisPlan({ cores: 4, memoryGB: 2, mobile: true }, 14)).toMatchObject({ depth: 14, deepDepth: 16, baseNodes: 343_750 })
  })
  it('repasa a 16 solo si la base no llega', () => {
    expect(deepDepthFor(10)).toBe(16)
    expect(deepDepthFor(12)).toBe(16)
    expect(deepDepthFor(16)).toBeUndefined()
  })
})

describe('Mediciones de rendimiento', () => {
  const g = (seconds: number, depth = 12, deepSeconds = 0): GameTiming => ({ seconds, positions: 80, deepPositions: deepSeconds ? 4 : 0, deepSeconds, depth, at: 0 })
  it('resume las partidas medidas', () => {
    expect(summarize(undefined)).toBeNull()
    const s = summarize([g(4, 12, 1), g(6, 12, 1)])!
    expect(s.secondsPerGame).toBe(5)
    expect(s.msPerPosition).toBe(50) // (10 − 2) s / 160 posiciones
    expect(s.deepShare).toBeCloseTo(0.2)
  })
  it('usa lo medido solo con suficientes partidas a esa profundidad', () => {
    const games = [g(4), g(6), g(20, 16)]
    expect(measuredSecondsPerGame(games, 12)).toBeUndefined()
    expect(measuredSecondsPerGame([...games, g(5)], 12)).toBe(5)
  })
  it('guarda las 20 últimas y tolera datos rotos', () => {
    let stats = {}
    for (let i = 0; i < 25; i++) stats = addGameTiming(stats, g(i))
    expect((stats as { games: GameTiming[] }).games).toHaveLength(20)
    const mem = new Map<string, string>([['jaque:perf', '{roto']])
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) }
    expect(readPerf(storage)).toEqual({})
    writePerf({ startupMs: 900 }, storage)
    writePerf({ engineReadyMs: 300 }, storage)
    expect(readPerf(storage)).toEqual({ startupMs: 900, engineReadyMs: 300 })
  })
})
