import { describe, expect, it } from 'vitest'
import { bossStars, buildUnits, currentUnit, EMPTY_PATH, lessonStars, mergePath, pathView, splitSizes, type PathLesson } from './lessonPath'
import { mergeLesson, mergeSetting } from './syncSpecs'

const L = (pillar: string, n: number, level = 1, extra: Partial<PathLesson> = {}): PathLesson[] =>
  Array.from({ length: n }, (_, i) => ({ id: `N${level}-${pillar}-${String(i + 1).padStart(2, '0')}`, level, pillar, ...extra }))

describe('unidades', () => {
  it('parte los pilares largos en trozos parecidos de como mucho 6', () => {
    expect(splitSizes(9)).toEqual([5, 4])
    expect(splitSizes(10)).toEqual([5, 5])
    expect(splitSizes(6)).toEqual([6])
    expect(splitSizes(13)).toEqual([5, 4, 4])
    expect(splitSizes(0)).toEqual([])
  })

  it('alterna pilares: primero la parte 1 de cada uno y luego las segundas', () => {
    const units = buildUnits([...L('APE', 3), ...L('TAC', 9), ...L('CAL', 4), ...L('TAC', 2, 2)], 1)
    expect(units.map((u) => u.id)).toEqual(['1-TAC-1', '1-CAL-1', '1-APE-1', '1-TAC-2'])
    expect(units.map((u) => u.n)).toEqual([1, 2, 3, 4])
    expect(units[0].lessons).toEqual(['N1-TAC-01', 'N1-TAC-02', 'N1-TAC-03', 'N1-TAC-04', 'N1-TAC-05'])
    expect(units[3].lessons[0]).toBe('N1-TAC-06')
    expect(units[0].chestAfter).toBe(3)
    expect(units.flatMap((u) => u.lessons)).toHaveLength(16)
  })

  it('reúne los temas de puzzles y las prácticas de la unidad', () => {
    const lessons = [
      { id: 'N1-FIN-01', level: 1, pillar: 'FIN', puzzleThemes: ['endgame', 'mate'], practices: [{ step: 4 }] },
      { id: 'N1-FIN-02', level: 1, pillar: 'FIN', puzzleThemes: ['mate'] },
    ]
    const [u] = buildUnits(lessons, 1)
    expect(u.themes).toEqual(['endgame', 'mate'])
    expect(u.practices).toEqual(['lesson:N1-FIN-01#4'])
  })

  it('con el curso real, cada unidad del nivel 1 tiene entre 3 y 6 lecciones', () => {
    const files = import.meta.glob<PathLesson>('../content/lessons/*.json', { eager: true, import: 'default' })
    const all = Object.values(files)
    const units = buildUnits(all, 1)
    expect(units.length).toBeGreaterThanOrEqual(7)
    for (const u of units) expect(u.lessons.length).toBeGreaterThanOrEqual(3)
    for (const u of units) expect(u.lessons.length).toBeLessThanOrEqual(6)
    expect(new Set(units.flatMap((u) => u.lessons)).size).toBe(all.filter((l) => l.level === 1).length)
  })
})

describe('estrellas', () => {
  it('lección: 3 todo a la primera, 2 desde el 60 %, si no 1; sin ejercicios 3', () => {
    expect(lessonStars(4, 4)).toBe(3)
    expect(lessonStars(3, 4)).toBe(2)
    expect(lessonStars(3, 5)).toBe(2)
    expect(lessonStars(2, 5)).toBe(1)
    expect(lessonStars(0, 3)).toBe(1)
    expect(lessonStars(0, 0)).toBe(3)
  })

  it('jefe: 0 por debajo de la mitad (se reintenta), luego 1, 2 y 3', () => {
    expect(bossStars(2, 6)).toBe(0)
    expect(bossStars(3, 6)).toBe(1)
    expect(bossStars(5, 6)).toBe(2)
    expect(bossStars(6, 6)).toBe(3)
    expect(bossStars(0, 0)).toBe(0)
  })
})

describe('estado de los nodos', () => {
  const units = buildUnits([...L('TAC', 4), ...L('CAL', 3)], 1)

  it('sin progreso: la primera lección es la actual y el resto está por hacer', () => {
    const v = pathView(units, { done: new Map(), due: new Set(), save: EMPTY_PATH })
    expect(v[0].nodes.map((n) => `${n.kind}:${n.state}`)).toEqual([
      'lesson:current',
      'lesson:todo',
      'chest:todo',
      'lesson:todo',
      'lesson:todo',
      'boss:todo',
    ])
    expect(v.flatMap((u) => u.nodes).filter((n) => n.state === 'current')).toHaveLength(1)
    expect(currentUnit(v)?.unit.id).toBe('1-TAC-1')
  })

  it('el cofre está listo al hacer las lecciones de antes y pasa a ser lo actual', () => {
    const done = new Map([
      ['N1-TAC-01', 3],
      ['N1-TAC-02', 2],
    ])
    const v = pathView(units, { done, due: new Set(), save: EMPTY_PATH })
    const chest = v[0].nodes[2]
    expect(chest).toMatchObject({ kind: 'chest', ready: true, opened: false, state: 'current' })
    expect(v[0].nodes[0]).toMatchObject({ state: 'done', stars: 3 })
    const opened = pathView(units, { done, due: new Set(), save: { chests: ['1-TAC-1'], bosses: {} } })
    expect(opened[0].nodes[2]).toMatchObject({ opened: true, state: 'done' })
    expect(opened[0].nodes[3].state).toBe('current')
  })

  it('el jefe es lo actual cuando están todas las lecciones; superado, la unidad queda dominada', () => {
    const done = new Map(['N1-TAC-01', 'N1-TAC-02', 'N1-TAC-03', 'N1-TAC-04'].map((id) => [id, 0]))
    const save = { chests: ['1-TAC-1'], bosses: {} }
    const v = pathView(units, { done, due: new Set(), save })
    expect(v[0].nodes.at(-1)).toMatchObject({ kind: 'boss', ready: true, state: 'current' })
    expect(v[0].nodes[0]).toMatchObject({ stars: 1 }) // terminada antes de las estrellas → 1
    expect(v[0].mastered).toBe(false)
    const won = pathView(units, { done, due: new Set(), save: { ...save, bosses: { '1-TAC-1': 2 } } })
    expect(won[0].mastered).toBe(true)
    expect(won[1].nodes[0].state).toBe('current')
    expect(currentUnit(won)?.unit.id).toBe('1-CAL-1')
  })

  it('una lección hecha con repaso pendiente se agrieta y la unidad deja de estar dominada', () => {
    const done = new Map(['N1-TAC-01', 'N1-TAC-02', 'N1-TAC-03', 'N1-TAC-04'].map((id) => [id, 3]))
    const save = { chests: ['1-TAC-1'], bosses: { '1-TAC-1': 3 } }
    const v = pathView(units, { done, due: new Set(['N1-TAC-02', 'N1-CAL-01']), save })
    expect(v[0].nodes[1]).toMatchObject({ kind: 'lesson', cracked: true, state: 'done' })
    expect(v[0].cracked).toBe(1)
    expect(v[0].mastered).toBe(false)
    // Una lección sin hacer no se agrieta aunque tenga tarjetas.
    expect(v[1].nodes[0]).toMatchObject({ cracked: false })
  })

  it('una unidad de una sola lección no tiene cofre', () => {
    const [u] = pathView(buildUnits(L('ANA', 1), 1), { done: new Map(), due: new Set(), save: EMPTY_PATH })
    expect(u.nodes.map((n) => n.kind)).toEqual(['lesson', 'boss'])
  })
})

describe('sincronización', () => {
  it('junta cofres y mejores estrellas del camino, en cualquier orden', () => {
    const a = { chests: ['1-TAC-1'], bosses: { '1-TAC-1': 1 } }
    const b = { chests: ['1-CAL-1', '1-TAC-1'], bosses: { '1-TAC-1': 3, '1-CAL-1': 1 } }
    expect(mergePath(a, b)).toEqual({ chests: ['1-CAL-1', '1-TAC-1'], bosses: { '1-TAC-1': 3, '1-CAL-1': 1 } })
    expect(mergePath(b, a)).toEqual(mergePath(a, b))
    const ra = { key: 'path', value: a, updatedAt: 5 }
    const rb = { key: 'path', value: b, updatedAt: 9 }
    expect(mergeSetting(ra, rb)).toEqual(mergeSetting(rb, ra))
    expect(mergeSetting(ra, rb)?.updatedAt).toBe(9)
  })

  it('las estrellas de una lección se quedan con la mejor', () => {
    const m = mergeLesson({ lessonId: 'x', step: 2, updatedAt: 1, completedAt: 5, stars: 3 }, { lessonId: 'x', step: 3, updatedAt: 2, completedAt: 4, stars: 1 })
    expect(m).toMatchObject({ stars: 3, completedAt: 4, step: 3 })
    expect(mergeLesson({ lessonId: 'x', step: 0, updatedAt: 1 }, { lessonId: 'x', step: 0, updatedAt: 2 })).not.toHaveProperty('stars')
  })
})

describe('lecciones agrietadas', () => {
  it('vencida y sin practicar en 12 h → agrietada; recién fallada o no vencida → no', async () => {
    const { crackedLessons } = await import('./lessonPath')
    const now = Date.UTC(2026, 11, 20, 12)
    const h = 3600_000
    const cards = [
      { ref: 'A', due: now - h, card: { last_review: new Date(now - 3 * 24 * h) } },
      { ref: 'B', due: now - 1000, card: { last_review: new Date(now - 10 * 60_000) } },
      { ref: 'C', due: now + h, card: { last_review: new Date(now - 5 * 24 * h) } },
      { ref: 'D', due: now - h, card: { last_review: new Date(now - 13 * h).toISOString() } },
    ]
    expect([...crackedLessons(cards, now)].sort()).toEqual(['A', 'D'])
  })
})

describe('jefe de unidad', () => {
  it('rating dentro de la franja del nivel', async () => {
    const { bossRating } = await import('./lessonPath')
    expect(bossRating(1000, { min: 0, max: 800 })).toBe(700)
    expect(bossRating(300, { min: 0, max: 800 })).toBe(500)
    expect(bossRating(1500, { min: 1200, max: 1600 })).toBe(1500)
    expect(bossRating(3000, { min: 2000, max: Infinity })).toBe(2600)
  })

  it('temas en rueda y ronda final: práctica propia, de otra lección hecha o ninguna', async () => {
    const { bossThemes, bossFinal } = await import('./lessonPath')
    const units = buildUnits(
      [
        ...L('TAC', 2, 1, { puzzleThemes: ['fork'] }),
        { id: 'N1-FIN-01', level: 1, pillar: 'FIN', practices: [{ step: 3 }] },
        { id: 'N1-FIN-02', level: 1, pillar: 'FIN', practices: [{ step: 5 }] },
      ],
      1,
    )
    expect(bossThemes({ themes: ['a', 'b'] }, 5)).toEqual(['a', 'b', 'a', 'b', 'a'])
    expect(bossThemes({ themes: [] }, 2)).toEqual([undefined, undefined])
    const [tac, fin] = units
    expect(bossFinal(fin, units, new Set())).toBe('lesson:N1-FIN-02#5')
    expect(bossFinal(tac, units, new Set())).toBeNull()
    expect(bossFinal(tac, units, new Set(['N1-FIN-02']))).toBe('lesson:N1-FIN-02#5')
  })
})
