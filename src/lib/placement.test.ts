import { describe, expect, it } from 'vitest'
import { answer, isFinished, nextTarget, placementReport, placementResult, PLACEMENT_QUESTIONS, startPlacement } from './placement'
import { findDeviation } from './deviations'
import { REPERTOIRES } from '../content/repertoireData'
import { Chess } from './chessjs.ts'

describe('prueba de nivel', () => {
  it('sube con aciertos y baja con fallos', () => {
    let up = startPlacement()
    let down = startPlacement()
    for (let i = 0; i < PLACEMENT_QUESTIONS; i++) {
      up = answer(up, { id: `u${i}`, rating: nextTarget(up) }, true)
      down = answer(down, { id: `d${i}`, rating: nextTarget(down) }, false)
    }
    expect(isFinished(up)).toBe(true)
    expect(placementResult(up).rating).toBeGreaterThan(1600)
    expect(placementResult(down).level.id).toBe(1)
  })
})

describe('resultado explicado (M-09)', () => {
  it('da margen, niveles posibles y temas fuertes y flojos', () => {
    let s = startPlacement()
    for (let i = 0; i < PLACEMENT_QUESTIONS; i++) {
      const fork = i % 2 === 0
      s = answer(s, { id: `p${i}`, rating: nextTarget(s), themes: fork ? ['fork', 'short', 'middlegame'] : ['mateIn2', 'long'] }, fork)
    }
    const r = placementReport(s)
    expect(r.margin).toBeGreaterThanOrEqual(80)
    expect(r.margin).toBeLessThanOrEqual(300)
    expect(r.low.id).toBeLessThanOrEqual(r.level.id)
    expect(r.high.id).toBeGreaterThanOrEqual(r.level.id)
    expect(r.strong).toEqual(['Ataque doble'])
    expect(r.weak).toEqual(['Mate en 2'])
    expect(r.weakIds).toEqual(['mateIn2'])
    expect(r.solved).toBe(6)
  })
})

describe('desviaciones del repertorio', () => {
  const line = { id: 'w:e2e4 e7e5 g1f3', name: 'Italiana', color: 'white' as const, uci: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'] }
  it('detecta tu desviación', () => {
    expect(findDeviation(['e2e4', 'e7e5', 'f1c4'], 'white', [line])).toMatchObject({ ply: 2, expected: 'g1f3', played: 'f1c4' })
  })
  it('no cuenta si el rival se sale antes', () => {
    expect(findDeviation(['e2e4', 'c7c5', 'g1f3'], 'white', [line])).toBeNull()
    expect(findDeviation(['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'], 'white', [line])).toBeNull()
  })
})

describe('repertorios', () => {
  it('todas las líneas son legales y cada nivel tiene las tres casillas', () => {
    for (const o of REPERTOIRES) {
      const c = new Chess()
      for (const san of o.san.split(' ')) expect(() => c.move(san), `${o.id} ${san}`).not.toThrow()
    }
    for (let l = 1; l <= 5; l++)
      for (const s of ['white', 'vsE4', 'vsD4']) expect(REPERTOIRES.some((o) => o.level === l && o.slot === s)).toBe(true)
  })
})

describe('repertorios en el entrenador', () => {
  it('cada línea de cada repertorio se carga como línea del entrenador y acaba en jugada del alumno', async () => {
    const { lineSteps } = await import('./openings')
    const { sanLineToUci } = await import('./chess')
    const { SLOT_COLOR } = await import('../content/repertoires')
    let n = 0
    for (const o of REPERTOIRES)
      for (const l of o.lines) {
        const steps = lineSteps(sanLineToUci(new Chess().fen(), l.san.split(' ')), SLOT_COLOR[o.slot])
        expect(steps.at(-1)?.byUser, `${o.id}/${l.name}`).toBe(true)
        n++
      }
    expect(REPERTOIRES.length).toBe(30)
    // Fase 3 (JQ-004): el repertorio de Iniciación pasó de 64 a 22 líneas cortas.
    expect(n).toBeGreaterThan(450)
  })
})
