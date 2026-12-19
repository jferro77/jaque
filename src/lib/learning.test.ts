import { describe, expect, it } from 'vitest'
import { lessonForTheme, lessonMap, ratingCurve, themeMastery, weakestTheme } from './learning'

const DAY = 86_400_000
const now = 100 * DAY

describe('progreso de aprendizaje (M-14)', () => {
  it('curva de rating: puntos limitados, rating actual y cambio en 30 días', () => {
    const att = Array.from({ length: 200 }, (_, i) => ({ at: now - (200 - i) * DAY * 0.4, solved: true, ratingAfter: 1000 + i }))
    const c = ratingCurve(att, now)!
    expect(c.points.length).toBeLessThanOrEqual(61)
    expect(c.points.at(-1)!.rating).toBe(1199)
    expect(c.current).toBe(1199)
    // Hace 30 días: el último intento anterior a la ventana (i = 124 → 1124).
    expect(c.delta30).toBe(75)
    expect(ratingCurve([], now)).toBeNull()
  })
  it('temas: dominado con ≥6 intentos y ≥75 %; sin datos, nada; ignora las etiquetas internas', () => {
    const mk = (themes: string[], solved: boolean) => ({ at: 0, solved, ratingAfter: 1000, themes })
    const att = [
      ...Array.from({ length: 6 }, (_, i) => mk(['fork', 'short'], i < 5)),
      ...Array.from({ length: 6 }, (_, i) => mk(['pin'], i < 2)),
      ...Array.from({ length: 3 }, () => mk(['skewer'], true)),
      { at: 0, solved: true, ratingAfter: 1000 },
    ]
    const m = themeMastery(att)
    expect(m.mastered.map((s) => s.theme)).toEqual(['fork'])
    expect(m.learning.map((s) => s.theme)).toEqual(['pin'])
  })
  it('mapa de lecciones por nivel y pilar, solo con las que existen', () => {
    const cur = [
      { id: 'a', level: 1, pillar: 'TAC', title: '', themes: [] },
      { id: 'b', level: 1, pillar: 'TAC', title: '', themes: [] },
      { id: 'c', level: 2, pillar: 'FIN', title: '', themes: [] },
      { id: 'd', level: 2, pillar: 'FIN', title: '', themes: [] },
    ]
    const m = lessonMap(cur, new Set(['a']), new Set(['a', 'b', 'c']), ['TAC', 'FIN'])
    expect(m).toEqual([
      { level: 1, cells: [{ pillar: 'TAC', done: 1, total: 2 }, { pillar: 'FIN', done: 0, total: 0 }] },
      { level: 2, cells: [{ pillar: 'TAC', done: 0, total: 0 }, { pillar: 'FIN', done: 0, total: 1 }] },
    ])
  })
})

describe('tema más flojo y lección del tema (MEJ-002, MEJ-005)', () => {
  const att = (themes: string[], solved: boolean) => ({ at: 0, solved, ratingAfter: 1500, themes })
  it('elige el tema con peor acierto entre los que tienen intentos suficientes', () => {
    const list = [
      ...Array.from({ length: 6 }, (_, i) => att(['fork'], i < 5)),
      ...Array.from({ length: 6 }, (_, i) => att(['pin'], i < 2)),
      ...Array.from({ length: 2 }, () => att(['skewer'], false)),
    ]
    expect(weakestTheme(list)?.theme).toBe('pin')
    expect(weakestTheme([att(['fork'], false)])).toBeNull()
  })
  it('enlaza el tema con la lección de nivel más bajo que lo practica', () => {
    const lessons = [
      { id: 'N2-TAC-01', level: 2, puzzleThemes: ['fork'] },
      { id: 'N1-TAC-04', level: 1, puzzleThemes: ['pin', 'fork'] },
      { id: 'N1-FIN-01', level: 1 },
    ]
    expect(lessonForTheme(lessons, 'fork')?.id).toBe('N1-TAC-04')
    expect(lessonForTheme(lessons, 'mateIn2')).toBeNull()
  })
})
