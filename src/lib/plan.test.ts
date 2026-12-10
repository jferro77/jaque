import { describe, expect, it } from 'vitest'
import curriculum from '../content/curriculum.json'
import type { Weakness } from './insights'
import { courseOrder, dailyPlan, DEFAULT_PLAN_SETTINGS, type PlanInput } from './plan'

const hanging: Weakness = { id: 'hangingPiece', label: 'Piezas colgadas', detail: '', severity: 0.9, themes: ['hangingPiece'], pillar: 'TAC' }
const endgame: Weakness = { id: 'endgame', label: 'Finales', detail: '', severity: 0.6, themes: ['endgame'], pillar: 'FIN' }

const base = (over: Partial<PlanInput> = {}): PlanInput => ({
  level: 2,
  settings: DEFAULT_PLAN_SETTINGS,
  weaknesses: [],
  due: { puzzle: 0, opening: 0, mistake: 0 },
  done: new Set(),
  available: new Set(),
  curriculum,
  hasRepertoire: true,
  reviewedGames: 5,
  ...over,
})

describe('curso adaptado', () => {
  it('sin debilidades respeta el orden de cada pilar', () => {
    const c = courseOrder(base())
    expect(c[0].item.level).toBe(2)
    expect(c.every((x) => /-0[1-3]$/.test(x.item.id))).toBe(true)
  })
  it('las debilidades suben su pilar y sus temas', () => {
    const c = courseOrder(base({ weaknesses: [endgame] }))
    expect(c[0].item.pillar).toBe('FIN')
    const h = courseOrder(base({ weaknesses: [hanging] }))
    expect(h[0].item.themes).toContain('hangingPiece')
    expect(h[0].reason).toMatch(/piezas colgadas/)
  })
  it('el peso de un pilar cambia el orden', () => {
    const c = courseOrder(base({ settings: { minutes: 10, weights: { ...DEFAULT_PLAN_SETTINGS.weights, EST: 2 } } }))
    expect(c[0].item.pillar).toBe('EST')
  })
})

describe('plan diario', () => {
  it('cabe en la duración elegida y empieza por tus errores', () => {
    for (const minutes of [5, 10, 20] as const) {
      const p = dailyPlan(base({ settings: { ...DEFAULT_PLAN_SETTINGS, minutes }, weaknesses: [hanging], due: { puzzle: 4, opening: 6, mistake: 5 } }))
      expect(p.minutes).toBeLessThanOrEqual(minutes)
      expect(p.tasks[0].kind).toBe('mistakes')
      expect(p.focus?.id).toBe('hangingPiece')
    }
  })
  it('sin partidas analizadas propone analizarlas; sin repertorio, elegirlo', () => {
    const p = dailyPlan(base({ reviewedGames: 0, hasRepertoire: false }))
    expect(p.tasks.map((t) => t.kind)).toContain('analyze')
    expect(p.tasks.map((t) => t.kind)).toContain('repertoire')
  })
  it('practica los temas de la debilidad principal', () => {
    const p = dailyPlan(base({ weaknesses: [hanging], level: 1 }))
    expect(p.tasks.some((t) => t.kind === 'puzzles' && t.theme === 'hangingPiece')).toBe(true)
  })
})
