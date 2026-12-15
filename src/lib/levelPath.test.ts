import { describe, expect, it } from 'vitest'
import { LEVEL_PATH, levelPath, type PathInput } from './levelPath'

const input = (over: Partial<PathInput> = {}): PathInput => ({
  level: 2,
  lessons: { done: 0, total: 20 },
  practices: { done: 0, total: 9 },
  puzzle: { rating: 1000, provisional: false },
  gamesAnalyzed: 0,
  repertoire: { learned: 0, total: 6 },
  ...over,
})

describe('ruta del nivel (NEW-005)', () => {
  it('cada nivel tiene sus requisitos como datos, con lecciones y prácticas de finales', () => {
    for (const lv of [1, 2, 3, 4, 5]) {
      const ids = LEVEL_PATH[lv].map((r) => r.id)
      expect(ids).toContain('lessons')
      expect(ids).toContain('practices')
      expect(ids).toContain('puzzles')
    }
  })

  it('al empezar no se cumple nada y el siguiente paso es el primero', () => {
    const p = levelPath(input())
    expect(p.reqs.map((r) => r.id)).toEqual(['lessons', 'practices', 'puzzles', 'games', 'repertoire'])
    expect(p.met).toBe(0)
    expect(p.complete).toBe(false)
    expect(p.next?.id).toBe('lessons')
  })

  it('lecciones y prácticas piden el 80 % (redondeando hacia arriba)', () => {
    const p = levelPath(input({ lessons: { done: 16, total: 20 }, practices: { done: 7, total: 9 } }))
    expect(p.reqs[0]).toMatchObject({ value: 16, goal: 16, met: true, ratio: 1 })
    expect(p.reqs[1]).toMatchObject({ value: 7, goal: 8, met: false })
    expect(p.next?.id).toBe('practices')
  })

  it('sin prácticas en el nivel, ese requisito no aparece', () => {
    const p = levelPath(input({ level: 4, practices: { done: 0, total: 0 } }))
    expect(p.reqs.some((r) => r.id === 'practices')).toBe(false)
  })

  it('el rating provisional no cuenta y el anillo va del nivel anterior al objetivo', () => {
    expect(levelPath(input({ puzzle: { rating: 1300, provisional: true } })).reqs[2]).toMatchObject({ met: false, ratio: 0, provisional: true })
    const r = levelPath(input({ puzzle: { rating: 1000, provisional: false } })).reqs[2]
    expect(r.goal).toBe(1200)
    expect(r.ratio).toBeCloseTo(0.5)
    expect(levelPath(input({ puzzle: { rating: 1250, provisional: false } })).reqs[2].met).toBe(true)
  })

  it('el repertorio no pide más líneas de las que tiene', () => {
    expect(levelPath(input({ repertoire: { learned: 2, total: 2 } })).reqs[4]).toMatchObject({ goal: 2, met: true })
    expect(levelPath(input({ repertoire: { learned: 0, total: 0 } })).reqs[4]).toMatchObject({ goal: 3, met: false })
  })

  it('todo cumplido: nivel completado', () => {
    const p = levelPath(
      input({ lessons: { done: 20, total: 20 }, practices: { done: 9, total: 9 }, puzzle: { rating: 1210, provisional: false }, gamesAnalyzed: 12, repertoire: { learned: 3, total: 6 } }),
    )
    expect(p.complete).toBe(true)
    expect(p.met).toBe(5)
    expect(p.next).toBeUndefined()
  })

  it('un nivel sin requisitos nunca se da por completado', () => {
    expect(levelPath(input({ level: 9 })).complete).toBe(false)
  })
})
