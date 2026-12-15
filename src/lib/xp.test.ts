import { describe, expect, it } from 'vitest'
import { failXp, lessonXp, quizXp, RANDOM_FAIL_MS, XP } from './xp'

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
