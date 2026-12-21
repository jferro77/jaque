import { describe, expect, it } from 'vitest'
import { failXp, lessonXp, paidToday, quizXp, RANDOM_FAIL_MS, XP } from './xp'

describe('XP de lecciones y quiz', () => {
  it('un quiz acertado a la primera da la XP completa; si no, la mitad', () => {
    expect(quizXp(true)).toBe(XP.quiz)
    expect(quizXp(false)).toBe(XP.quiz / 2)
  })
  it('la lección suma su base y la de cada quiz', () => {
    expect(lessonXp([])).toBe(XP.lesson)
    expect(lessonXp([true, false])).toBe(XP.lesson + XP.quiz + XP.quiz / 2)
  })
})

describe('XP de un fallo (JQ-007)', () => {
  it('un fallo en menos de 3 s (jugada al azar) no da XP', () => {
    expect(failXp(XP.puzzleFailed, 0)).toBe(0)
    expect(failXp(XP.puzzleFailed, RANDOM_FAIL_MS - 1)).toBe(0)
  })
  it('un fallo pensado da la XP de consolación', () => {
    expect(failXp(XP.puzzleFailed, RANDOM_FAIL_MS)).toBe(XP.puzzleFailed)
    expect(failXp(XP.mistakeFailed, 20_000)).toBe(XP.mistakeFailed)
  })
})

describe('F9: XP una vez al día', () => {
  it('la misma fuente y ref ya pagada hoy se detecta; otro día u otra ref no', () => {
    const ev = [{ day: '2026-12-21', source: 'opening', ref: 'l1' }]
    expect(paidToday(ev, '2026-12-21', 'opening', 'l1')).toBe(true)
    expect(paidToday(ev, '2026-12-22', 'opening', 'l1')).toBe(false)
    expect(paidToday(ev, '2026-12-21', 'opening', 'l2')).toBe(false)
    expect(paidToday(ev, '2026-12-21', 'review', 'l1')).toBe(false)
  })
})
