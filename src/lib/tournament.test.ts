import { describe, expect, it } from 'vitest'
import type { Weakness } from './insights'
import { DEFAULT_PLAN_SETTINGS, planProgress, samePlanDay, type PlanInput } from './plan'
import { combine, daysBetween, prepDays, prepFocus as focusOf, prepKey, prepPlan, tournamentProblem, TRAINS, type Effort, type Tournament, type Train } from './tournament'

const w = (id: string, theme: string): Weakness => ({ id, label: id, detail: '', severity: 0.6, themes: [theme], pillar: 'TAC' })
const W = [w('horquillas', 'fork'), w('clavadas', 'pin'), w('finales', 'endgame'), w('cuarta', 'skewer')]
const cup = (date: string, p: Partial<Tournament> = {}): Tournament => ({ id: date, name: date, date, created: '2027-01-01', done: [], ...p })
const prepFocus = (left: number, weaknesses: Weakness[], mistakes: boolean, effort?: Effort, train: Train[] = TRAINS) => focusOf({ left, effort, train }, weaknesses, mistakes)
const input = (p: Partial<PlanInput> = {}): PlanInput => ({
  level: 2,
  settings: DEFAULT_PLAN_SETTINGS,
  weaknesses: W,
  due: { puzzle: 0, opening: 12, mistake: 8 },
  done: new Set(),
  available: new Set(),
  curriculum: [],
  hasRepertoire: true,
  reviewedGames: 30,
  ...p,
})

describe('preparar un torneo', () => {
  it('cuenta los días sin líos de horario de verano ni de mes', () => {
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2)
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(daysBetween('2026-12-30', '2026-12-29')).toBe(-1)
  })

  it('un plan largo toca tus tres puntos débiles, errores, partidas y aperturas, y afloja al final', () => {
    const days = prepDays('2027-01-01', [cup('2027-01-10')], W, true)
    expect(days).toHaveLength(10)
    expect(days.at(-1)).toMatchObject({ day: '2027-01-10', left: 0, focus: { kind: 'event' } })
    expect(days.at(-2)!.focus.kind).toBe('light')
    expect(new Set(days.map((d) => d.focus.kind))).toEqual(new Set(['weakness', 'game', 'mistakes', 'openings', 'light', 'event']))
    expect(new Set(days.flatMap((d) => (d.focus.weakness ? [d.focus.weakness.id] : [])))).toEqual(new Set(['horquillas', 'clavadas', 'finales']))
  })

  it('con pocos días, primero tu peor fallo; pasado el torneo no queda nada', () => {
    expect(prepDays('2027-01-01', [cup('2027-01-04')], W, true)[0].focus.weakness!.id).toBe('horquillas')
    expect(prepDays('2027-01-05', [cup('2027-01-04')], W, true)).toEqual([])
  })

  it('sin partidas analizadas: táctica variada en vez de fallos', () => {
    expect(prepFocus(3, [], false).kind).toBe('mix')
    expect(prepFocus(5, [], false).kind).toBe('mix')
    expect(prepPlan({ kind: 'mix' }, input({ weaknesses: [], due: { puzzle: 0, opening: 0, mistake: 0 } })).tasks.length).toBeGreaterThan(0)
  })

  it('cada día respeta los minutos y lleva lo que toca', () => {
    for (const minutes of [5, 10, 20, 40])
      for (let left = 3; left < 12; left++) {
        const focus = prepFocus(left, W, true)
        const plan = prepPlan(focus, input({ settings: { ...DEFAULT_PLAN_SETTINGS, minutes: minutes as 20 } }))
        expect(plan.minutes, `${left}/${minutes}`).toBeLessThanOrEqual(minutes)
        expect(plan.tasks.length).toBeGreaterThan(0)
        if (focus.kind !== 'weakness') expect(plan.tasks[0].kind).toBe(focus.kind)
      }
    const plan = prepPlan({ kind: 'weakness', weakness: W[1] }, input())
    expect(plan.focus!.id).toBe('clavadas')
    expect(plan.tasks.some((x) => x.kind === 'puzzles' && x.theme === 'pin')).toBe(true)
  })

  it('víspera y día del torneo: suave, sin lecciones ni partidas', () => {
    expect(prepPlan({ kind: 'light' }, input()).tasks.map((x) => x.kind)).toEqual(['openings', 'puzzles'])
    expect(prepPlan({ kind: 'event' }, input()).tasks.map((x) => x.kind)).toEqual(['puzzles'])
  })

  it('la partida cuenta al jugarla y el plan guardado caduca al poner o quitar el torneo', () => {
    const { tasks } = prepPlan({ kind: 'game' }, input())
    const a = { events: [], done: new Set<string>(), hasRepertoire: true, reviewedGames: 1 }
    expect(planProgress(tasks, a)[0].complete).toBe(false)
    expect(planProgress(tasks, { ...a, gamesToday: 1 })[0].complete).toBe(true)
    const saved = { day: '2027-01-01', level: 2, minutes: 10, plan: { tasks: [], minutes: 0 } }
    expect(samePlanDay(saved, '2027-01-01', 2, 10, 'x')).toBe(false)
    expect(samePlanDay({ ...saved, prep: 'x' }, '2027-01-01', 2, 10, 'x')).toBe(true)
    expect(samePlanDay({ ...saved, prep: 'x' }, '2027-01-01', 2, 10)).toBe(false)
  })

  it('varios torneos: manda el más cercano en los días, el más serio en el ritmo y se junta lo elegido', () => {
    const a = cup('2027-01-05', { effort: 'easy', train: ['openings'] })
    const b = cup('2027-01-12', { effort: 'max', train: ['game'] })
    expect(combine([a, b], '2027-01-01')).toEqual({ left: 4, effort: 'max', minutes: 40, train: ['openings', 'game'] })
    expect(combine([a, b], '2027-01-06')).toEqual({ left: 6, effort: 'max', minutes: 40, train: ['game'] })
    expect(combine([a, b], '2027-01-13')).toBeNull()
    const days = prepDays('2027-01-01', [a, b], W, true)
    expect(days).toHaveLength(12)
    expect(days.filter((d) => d.events.length).map((d) => [d.day, d.focus.kind])).toEqual([['2027-01-05', 'event'], ['2027-01-12', 'event']])
    expect(days.filter((d) => d.focus.kind === 'light').map((d) => d.day)).toEqual(['2027-01-04', '2027-01-11'])
  })

  it('un torneo de antes, sin intensidad, sigue con los minutos del plan diario y todo activado', () => {
    expect(combine([cup('2027-01-05')], '2027-01-01')).toEqual({ left: 4, effort: undefined, minutes: undefined, train: TRAINS })
    expect(prepKey([cup('2027-01-05')])).toBe('2027-01-05:2027-01-05')
    expect(prepKey([cup('2027-01-05', { effort: 'max' })])).not.toBe(prepKey([cup('2027-01-05', { effort: 'easy' })]))
  })

  it('solo toca lo elegido, y a tope hay más partidas', () => {
    const kinds = (effort?: Effort, train?: Train[]) => Array.from({ length: 36 }, (_, i) => prepFocus(i + 3, W, true, effort, train).kind)
    for (const x of TRAINS) expect(new Set(kinds('serious', [x]))).toEqual(new Set([x]))
    const games = (e: Effort) => kinds(e).filter((k) => k === 'game').length
    expect(games('max')).toBeGreaterThan(games('serious'))
    expect(prepFocus(2, W, true, 'easy', ['game']).kind).toBe('game')
    expect(prepFocus(3, W, false, 'easy', ['mistakes']).kind).toBe('mix')
    expect(prepPlan({ kind: 'mix' }, input()).focus).toBeUndefined()
  })

  it('valida nombre y fecha', () => {
    expect(tournamentProblem(' ', '2027-01-02', '2027-01-01')).toBe('name')
    expect(tournamentProblem('Open', '2026-12-31', '2027-01-01')).toBe('date')
    expect(tournamentProblem('Open', '', '2027-01-01')).toBe('date')
    expect(tournamentProblem('Open', '2027-01-01', '2027-01-01')).toBeNull()
  })
})
