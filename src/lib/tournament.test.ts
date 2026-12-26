import { readdirSync, readFileSync } from 'node:fs'
import curriculum from '../content/curriculum.json'
import { describe, expect, it } from 'vitest'
import type { Weakness } from './insights'
import { clockId, fitsSpec, type Clock } from './pace'
import { viewFromSearch, viewToSearch } from './route'
import { DEFAULT_PLAN_SETTINGS, planProgress, samePlanDay, type PlanInput } from './plan'
import { combine, daysBetween, prepDays, prepFocus as focusOf, prepKey, prepPlan, practiceClock, tournamentProblem, TRAINS, type Effort, type Tournament, type Train } from './tournament'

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

describe('ritmo y modalidad', () => {
  const C = (minutes: number, increment = 0): Clock => ({ minutes, increment })
  const [B, R, L] = [C(5, 3), C(15, 10), C(60)]
  const DAY = '2027-01-01'
  /** Plan de cada día hasta el torneo, como lo monta la app. */
  const plans = (cups: Tournament[], minutes = 20, p: Partial<PlanInput> = {}) =>
    prepDays(DAY, cups, W, true).map((d) => {
      const prep = combine(cups, d.day)!
      return { ...d, plan: prepPlan(d.focus, input({ settings: { ...DEFAULT_PLAN_SETTINGS, minutes: (prep.minutes ?? minutes) as 20 }, ...p }), prep.styles) }
    })
  const kinds = (cups: Tournament[]) => prepDays(DAY, cups, W, true).map((d) => d.focus.kind)
  const n = (list: string[], k: string) => list.filter((x) => x === k).length
  const far = (p: Partial<Tournament>) => cup('2027-02-15', p)
  const games = (ps: ReturnType<typeof plans>) => ps.flatMap((d) => d.plan.tasks.filter((x) => x.kind === 'game'))

  it('blitz: táctica corta, más repertorio y más partidas; largo: cálculo y finales', () => {
    const [none, blitz, rapid, long] = [undefined, B, R, L].map((clock) => kinds([far({ clock })]))
    expect(n(blitz, 'game')).toBeGreaterThan(n(none, 'game'))
    expect(n(blitz, 'openings')).toBeGreaterThan(n(long, 'openings'))
    expect(n(blitz, 'tactics')).toBeGreaterThan(0)
    expect(n(blitz, 'calc') + n(blitz, 'endgames')).toBe(0)
    expect(n(long, 'calc')).toBeGreaterThan(n(long, 'game') - 1)
    expect(n(long, 'endgames')).toBeGreaterThan(n(rapid, 'endgames'))
    expect(n(long, 'tactics')).toBe(0)
    for (const list of [none, blitz, rapid, long]) expect(list.slice(-2)).toEqual(['light', 'event'])
  })

  it('las partidas van al ritmo del torneo; si no cabe en el día, una versión corta', () => {
    expect(games(plans([far({ clock: B })])).every((x) => clockId(x.play!.clock!) === '5+3' && x.count === 2)).toBe(true)
    expect(games(plans([far({ clock: L })])).every((x) => clockId(x.play!.clock!) === '60+0')).toBe(true)
    expect(clockId(practiceClock(C(90, 30), 10))).toBe('15+10')
    expect(clockId(practiceClock(C(90, 30), 20))).toBe('45+15')
    expect(clockId(practiceClock(C(90, 30), 40))).toBe('90+30')
    expect(clockId(practiceClock(C(180, 60), 5))).toBe('10+0')
    // El día de la partida larga no se pide nada más.
    const day = plans([far({ clock: L })]).find((d) => d.focus.kind === 'game')!
    expect(day.plan.tasks).toHaveLength(1)
  })

  it('960: ni repasar, ni aprender, ni elegir repertorio; salidas y partidas de 960', () => {
    for (const clock of [undefined, B, R, L])
      for (const hasRepertoire of [true, false]) {
        const ps = plans([far({ clock, variant: 'chess960' })], 20, {
          hasRepertoire,
          unlearnedLines: 4,
          openingLessons: [{ id: 'N1-APE-01', title: 'Italiana' }],
          available: new Set(['N1-APE-01']),
        })
        const tasks = ps.flatMap((d) => d.plan.tasks)
        expect(tasks.filter((x) => ['openings', 'learnLine', 'repertoire'].includes(x.kind) || x.lessonId?.includes('APE'))).toEqual([])
        expect(tasks.filter((x) => x.kind === 'game').every((x) => x.play?.v960)).toBe(true)
        expect(tasks.some((x) => x.play?.opening)).toBe(true)
        expect(ps.some((d) => d.focus.kind === 'openings')).toBe(false)
      }
  })

  it('960 y normal a la vez: el repertorio sigue por el normal y se turnan partidas y salidas', () => {
    const ps = plans([cup('2027-02-10', { clock: B, variant: 'chess960' }), cup('2027-02-15', { clock: L })])
    const tasks = ps.flatMap((d) => d.plan.tasks)
    expect(tasks.some((x) => x.kind === 'openings')).toBe(true)
    expect(tasks.some((x) => x.play?.opening)).toBe(true)
    const specs = new Set(games(ps).filter((x) => !x.play!.opening).map((x) => `${x.play!.v960 ? '960 ' : ''}${clockId(x.play!.clock!)}`))
    expect(specs).toEqual(new Set(['960 5+3', '60+0']))
    // Víspera del de 960, sin repertorio; víspera del normal, con él.
    expect(ps.find((d) => d.day === '2027-02-09')!.plan.tasks.map((x) => x.kind)).toEqual(['puzzles'])
    expect(ps.find((d) => d.day === '2027-02-14')!.plan.tasks.map((x) => x.kind)).toEqual(['openings', 'puzzles'])
  })

  it('un torneo antiguo da el mismo plan que siempre, y uno sin ritmo al lado de otro no estorba', () => {
    const old = cup('2027-01-20')
    expect(combine([old], DAY)).not.toHaveProperty('styles')
    expect(kinds([old]).slice(0, 6)).toEqual(['openings', 'weakness', 'mistakes', 'game', 'weakness', 'weakness'])
    expect(games(plans([old])).every((x) => !x.play && x.title === 'Juega una partida seria')).toBe(true)
    const mixed = games(plans([cup('2027-02-10', { clock: B }), far({})]))
    expect(new Set(mixed.map((x) => !!x.play))).toEqual(new Set([true, false]))
  })

  it('cambiar ritmo, modalidad o duración rehace el plan de hoy; los de antes conservan su clave', () => {
    const keys = [{}, { clock: B }, { clock: R }, { variant: 'chess960' as const }, { days: 3 }].map((p) => prepKey([far(p)]))
    expect(new Set(keys).size).toBe(keys.length)
    expect(prepKey([far({ days: 1 })])).toBe(prepKey([far({})]))
  })

  it('mientras se juega, solo calentar, y hasta el último día sigue en marcha', () => {
    const c = cup('2027-01-03', { days: 3, clock: L })
    expect(kinds([c])).toEqual(['openings', 'light', 'event', 'event', 'event'])
    expect(combine([c], '2027-01-05')!.left).toBe(0)
    expect(combine([c], '2027-01-06')).toBeNull()
  })

  it('todo ritmo, intensidad y nivel da tareas que se pueden hacer y llevan a su pantalla', () => {
    const themes = JSON.parse(readFileSync('public/data/puzzles/index.json', 'utf8')).themes
    const lessons = new Set(readdirSync('src/content/lessons').map((f) => f.replace('.json', '')))
    for (const clock of [undefined, C(1), C(3, 2), B, C(10), R, C(30, 30), L, C(90, 30), C(180, 60)])
      for (const variant of [undefined, 'chess960' as const])
        for (const [effort, minutes] of [[undefined, 5], [undefined, 20], ['easy', 10], ['serious', 10], ['max', 10]] as const)
          for (const level of [1, 3, 5])
              for (const d of plans([cup('2027-01-18', { clock, variant, effort })], minutes, { level, curriculum: curriculum as PlanInput['curriculum'], available: lessons })) {
                expect(d.plan.tasks.length).toBeGreaterThan(0)
                for (const x of d.plan.tasks) {
                  expect(x.minutes, x.title).toBeGreaterThan(0)
                  if (x.theme) expect(themes[x.theme], x.theme).toBeGreaterThan(0)
                  if (x.kind === 'puzzles') expect(x.count).toBeGreaterThan(0)
                  if (x.kind === 'lesson') expect(lessons.has(x.lessonId!)).toBe(true)
                  if (x.play?.clock) {
                    const v = { name: 'match' as const, clock: clockId(x.play.clock), ...(x.play.v960 && { v960: true }) }
                    expect(viewFromSearch(viewToSearch(v))).toEqual(v)
                  }
                }
                const ids = d.plan.tasks.flatMap((x) => x.lessonId ?? [])
                expect(new Set(ids).size).toBe(ids.length)
              }
  })

  it('cuentan las partidas de esa modalidad y a un ritmo parecido, aquí o fuera', () => {
    const g = (minutes: number, increment = 0, p = {}) => ({ source: 'lichess' as const, speed: 'blitz', initialTime: minutes * 60, increment, ...p })
    expect(fitsSpec(g(5, 3), { clock: B })).toBe(true)
    expect(fitsSpec(g(3, 2), { clock: B })).toBe(true)
    expect(fitsSpec(g(1), { clock: B })).toBe(false)
    expect(fitsSpec(g(60), { clock: B })).toBe(false)
    expect(fitsSpec(g(5), { clock: L })).toBe(false)
    expect(fitsSpec(g(90, 30), { clock: L })).toBe(true)
    expect(fitsSpec(g(5, 3), { clock: B, v960: true })).toBe(false)
    expect(fitsSpec(g(5, 3, { variant: 'chess960' }), { clock: B, v960: true })).toBe(true)
    expect(fitsSpec({ source: 'jaque', speed: 'untimed' }, { clock: B })).toBe(false)
    const task = { kind: 'game' as const, title: '', reason: '', minutes: 14, count: 2, play: { clock: B } }
    const a = { events: [], done: new Set<string>(), hasRepertoire: true, reviewedGames: 1, gamesToday: 2, games: [g(5, 3), g(1)] }
    expect(planProgress([task], a)[0]).toEqual({ done: 1, total: 2, complete: false })
    const start = { ...task, play: { v960: true, opening: true } }
    expect(planProgress([start], { ...a, events: [{ source: 'practice', ref: 'start960:7' }, { source: 'practice', ref: 'lesson:x' }] })[0].done).toBe(1)
  })
})
