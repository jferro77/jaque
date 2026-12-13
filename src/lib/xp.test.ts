import { describe, expect, it } from 'vitest'
import { lessonXp, quizXp, XP } from './xp'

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
