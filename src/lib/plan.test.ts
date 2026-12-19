import { describe, expect, it } from 'vitest'
import curriculum from '../content/curriculum.json'
import type { Weakness } from './insights'
import { carryOverPlan, courseOrder, dailyPlan, DEFAULT_PLAN_SETTINGS, EXPRESS_REVIEW, expressPending, nextTask, planComplete, planProgress, REPERTOIRE_AFTER, samePlanDay, type PlanInput, type PlanTask } from './plan'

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

describe('calentamiento de visión (NEW-004)', () => {
  it('solo en N1, primero y de 1 minuto', () => {
    const n1 = dailyPlan(base({ level: 1 }))
    expect(n1.tasks[0]).toMatchObject({ kind: 'vision', minutes: 1 })
    expect(dailyPlan(base({ level: 2 })).tasks.some((t) => t.kind === 'vision')).toBe(false)
    expect(planProgress([n1.tasks[0]], { events: [{ source: 'vision' }], done: new Set(), hasRepertoire: false, reviewedGames: 0 })[0].complete).toBe(true)
  })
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
    expect(p.tasks.find((t) => t.kind === 'analyze')!.reason).toContain('Conecta')
    // Con la cuenta ya conectada no pide conectarla (M-11).
    const q = dailyPlan(base({ reviewedGames: 0, importedGames: 12 }))
    expect(q.tasks.find((t) => t.kind === 'analyze')!.reason).toBe('Ya tienes 12 partidas: analízalas para personalizar el plan.')
  })
  it('propone la siguiente lección de aperturas del repertorio si hay tiempo', () => {
    const openingLessons = [
      { id: 'N2-APE-01', title: 'Italiana' },
      { id: 'N2-APE-02', title: 'Escandinava' },
    ]
    const available = new Set(['N2-APE-01', 'N2-APE-02'])
    const p = dailyPlan(base({ openingLessons, available, done: new Set(['N2-APE-01']) }))
    expect(p.tasks.find((t) => t.lessonId?.includes('APE'))?.lessonId).toBe('N2-APE-02')
    const all = dailyPlan(base({ openingLessons, available, done: new Set(['N2-APE-01', 'N2-APE-02']) }))
    expect(all.tasks.some((t) => t.lessonId?.includes('APE'))).toBe(false)
    const short = dailyPlan(base({ openingLessons, available, settings: { ...DEFAULT_PLAN_SETTINGS, minutes: 5 } }))
    expect(short.minutes).toBeLessThanOrEqual(5)
  })
  it('practica los temas de la debilidad principal', () => {
    const p = dailyPlan(base({ weaknesses: [hanging], level: 1 }))
    expect(p.tasks.some((t) => t.kind === 'puzzles' && t.theme === 'hangingPiece')).toBe(true)
  })
})

describe('lección del día y foco', () => {
  it('la lección propuesta tiene que ver con el foco', () => {
    // Aunque otro pilar pese el doble, la lección sigue a la debilidad principal.
    const settings = { ...DEFAULT_PLAN_SETTINGS, weights: { ...DEFAULT_PLAN_SETTINGS.weights, EST: 2 } }
    const available = new Set(curriculum.map((c) => c.id))
    const p = dailyPlan(base({ weaknesses: [hanging], settings, available }))
    const id = p.tasks.find((t) => t.kind === 'lesson')?.lessonId
    expect(curriculum.find((c) => c.id === id)?.themes).toContain('hangingPiece')
  })
})

describe('Fase 3: repasos de lección, líneas nuevas y repaso exprés', () => {
  const all = new Set(curriculum.map((c) => c.id))
  it('M-05: los ejercicios de lección vencidos entran en el plan', () => {
    const p = dailyPlan(base({ due: { puzzle: 0, opening: 0, mistake: 0, lesson: 5 } }))
    const t = p.tasks.find((x) => x.kind === 'lessonReview')
    expect(t?.title).toBe('Repasa 3 ejercicios de tus lecciones')
  })
  it('M-06: sin repasos de aperturas, propone aprender una línea nueva', () => {
    const p = dailyPlan(base({ unlearnedLines: 36 }))
    expect(p.tasks.find((x) => x.kind === 'learnLine')?.reason).toBe('Te quedan 36 líneas por aprender.')
    const q = dailyPlan(base({ unlearnedLines: 36, due: { puzzle: 0, opening: 4, mistake: 0 } }))
    expect(q.tasks.some((x) => x.kind === 'learnLine')).toBe(false)
  })
  it('M-10: repaso exprés del nivel anterior, una lección al día', () => {
    const pending = expressPending(2, new Set(['N1-TAC-02']), all)
    expect(pending).toEqual(EXPRESS_REVIEW[2].slice(1))
    const p = dailyPlan(base({ available: all, settings: { ...DEFAULT_PLAN_SETTINGS, minutes: 20 }, express: pending.map((id) => ({ id, title: id })) }))
    const t = p.tasks.find((x) => x.title.startsWith('Repaso exprés'))
    expect(t?.title).toBe('Repaso exprés (2/6): N1-TAC-05')
    expect(t?.lessonId).toBe('N1-TAC-05')
    for (const ids of Object.values(EXPRESS_REVIEW)) for (const id of ids) expect(all.has(id), id).toBe(true)
  })
})

describe('Remata tu ventaja en el plan (NEW-003)', () => {
  it('con posiciones pendientes añade la tarea tras los errores; sin ellas, no', () => {
    const p = dailyPlan(base({ due: { puzzle: 0, opening: 0, mistake: 3, convert: 4 } }))
    expect(p.tasks.map((x) => x.kind).slice(0, 2)).toEqual(['mistakes', 'convert'])
    expect(p.tasks[1].count).toBe(1)
    expect(dailyPlan(base({ settings: { ...DEFAULT_PLAN_SETTINGS, minutes: 20 }, due: { puzzle: 0, opening: 0, mistake: 0, convert: 4 } })).tasks[0].count).toBe(2)
    expect(dailyPlan(base()).tasks.some((x) => x.kind === 'convert')).toBe(false)
  })
  it('cuenta las ventajas rematadas aparte de los errores', () => {
    const tasks: PlanTask[] = [
      { kind: 'mistakes', title: '', reason: '', minutes: 1, count: 1 },
      { kind: 'convert', title: '', reason: '', minutes: 3, count: 1 },
    ]
    const p = planProgress(tasks, { events: [{ source: 'mistake', ref: 'convert:g#12:ok' }], done: new Set(), hasRepertoire: true, reviewedGames: 1 })
    expect(p.map((x) => x.done)).toEqual([0, 1])
  })
})

describe('plan fijo del día (M-11)', () => {
  const tasks: PlanTask[] = [
    { kind: 'mistakes', title: 'Repasa 2 errores', reason: '', minutes: 2, count: 2 },
    { kind: 'lesson', title: 'Lección', reason: '', minutes: 5, lessonId: 'N2-TAC-01' },
    { kind: 'puzzles', title: '3 puzzles', reason: '', minutes: 3, count: 3 },
    { kind: 'puzzles', title: '2 puzzles', reason: '', minutes: 2, count: 2 },
    { kind: 'analyze', title: 'Analiza', reason: '', minutes: 0 },
  ]
  const act = (events: { source: string; ref?: string }[], done: string[] = []) => ({ events, done: new Set(done), hasRepertoire: true, reviewedGames: 0 })
  it('marca lo hecho y reparte los eventos entre tareas del mismo tipo', () => {
    const p = planProgress(tasks, act([{ source: 'mistake' }, { source: 'puzzle' }, { source: 'puzzle' }, { source: 'puzzle' }, { source: 'puzzle' }]))
    expect(p.map((x) => x.done)).toEqual([1, 0, 3, 1, 0])
    expect(p[2].complete).toBe(true)
    expect(p[3].complete).toBe(false)
    expect(planComplete(tasks, p)).toBe(false)
    expect(nextTask(tasks, p)?.kind).toBe('mistakes')
  })
  it('termina sin «Analiza» (opcional) y la lección cuenta al completarla', () => {
    const ev = [{ source: 'mistake' }, { source: 'mistake' }, ...Array.from({ length: 5 }, () => ({ source: 'puzzle' }))]
    const p = planProgress(tasks, act(ev, ['N2-TAC-01']))
    expect(planComplete(tasks, p)).toBe(true)
    expect(nextTask(tasks, p)).toBeUndefined()
  })
  it('los repasos de lecciones no cuentan como puzzles fallados', () => {
    const t: PlanTask[] = [
      { kind: 'review', title: '', reason: '', minutes: 1, count: 1 },
      { kind: 'lessonReview', title: '', reason: '', minutes: 1, count: 1 },
    ]
    const p = planProgress(t, act([{ source: 'review', ref: 'lesson:N1-TAC-01#3' }]))
    expect(p.map((x) => x.complete)).toEqual([false, true])
  })
  it('la siguiente tarea salta la lección recién terminada', () => {
    const p = planProgress(tasks, act([{ source: 'mistake' }, { source: 'mistake' }]))
    expect(nextTask(tasks, p, 'N2-TAC-01')?.kind).toBe('puzzles')
  })
  it('el plan guardado solo vale el mismo día, nivel y duración', () => {
    const saved = { day: '2026-12-14', level: 2, minutes: 10, plan: { tasks, minutes: 10 } }
    expect(samePlanDay(saved, '2026-12-14', 2, 10)).toBe(true)
    expect(samePlanDay(saved, '2026-12-15', 2, 10)).toBe(false)
    expect(samePlanDay(saved, '2026-12-14', 3, 10)).toBe(false)
    expect(samePlanDay(null, '2026-12-14', 2, 10)).toBe(false)
  })
  it('en Iniciación el repertorio espera a tener base (M-08); el repaso dice «para que no se te olvide» (B-12)', () => {
    const kinds = (o: Partial<PlanInput>) => dailyPlan(base({ hasRepertoire: false, ...o })).tasks.map((t) => t.kind)
    expect(kinds({ level: 1 })).not.toContain('repertoire')
    const done = new Set(curriculum.filter((c) => c.level === 1).slice(0, REPERTOIRE_AFTER).map((c) => c.id))
    expect(kinds({ level: 1, done })).toContain('repertoire')
    const r = dailyPlan(base({ due: { puzzle: 3, opening: 0, mistake: 0 } })).tasks.find((t) => t.kind === 'review')
    expect(r?.reason).toBe('Para que no se te olvide.')
  })
})

describe('plan rehecho a mitad del día (JQ-016)', () => {
  const task = (kind: PlanTask['kind'], minutes: number, extra: Partial<PlanTask> = {}): PlanTask => ({ kind, title: kind, reason: '', minutes, ...extra })
  const prog = (done: number, total = 1) => ({ done, total, complete: done >= total })
  const old = { minutes: 10, tasks: [task('lesson', 4, { lessonId: 'N1-A' }), task('puzzles', 4, { count: 4 }), task('review', 2, { count: 2 })] }
  const fresh = { minutes: 10, tasks: [task('lesson', 4, { lessonId: 'N2-A' }), task('puzzles', 4, { count: 4 }), task('mistakes', 2, { count: 2 })] }

  it('conserva las tareas empezadas y completa con las nuevas hasta los minutos del plan', () => {
    const plan = carryOverPlan(old, [prog(1), prog(2, 4), prog(0, 2)], fresh)
    expect(plan.tasks.map((t) => t.lessonId ?? t.kind)).toEqual(['N1-A', 'puzzles', 'mistakes'])
  })
  it('si el plan ya estaba terminado, no cambia', () => {
    expect(carryOverPlan(old, [prog(1), prog(4, 4), prog(2, 2)], fresh)).toBe(old)
  })
  it('sin nada hecho, el plan nuevo entero', () => {
    expect(carryOverPlan(old, [prog(0), prog(0, 4), prog(0, 2)], fresh)).toBe(fresh)
  })
  it('lo conservado sigue contando: terminarlo da el plan por terminado', () => {
    const plan = carryOverPlan(old, [prog(1), prog(4, 4), prog(0, 2)], { minutes: 10, tasks: [task('lesson', 6, { lessonId: 'N2-A' })] })
    expect(plan.tasks.map((t) => t.kind)).toEqual(['lesson', 'puzzles'])
    const p = planProgress(plan.tasks, { events: Array(4).fill({ source: 'puzzle' }), done: new Set(['N1-A']), hasRepertoire: false, reviewedGames: 0 })
    expect(planComplete(plan.tasks, p)).toBe(true)
  })
})

describe('invitación a conectar (JQ-030)', () => {
  const reason = (o: Partial<PlanInput>) => dailyPlan(base({ reviewedGames: 0, importedGames: 0, ...o })).tasks.find((t) => t.kind === 'analyze')?.reason
  it('sin cuenta enlazada invita a conectar; con cuenta, no', () => {
    expect(reason({})).toMatch(/^Conecta/)
    expect(reason({ linkedAccounts: 1 })).toMatch(/^Ya estás conectado/)
  })
})
