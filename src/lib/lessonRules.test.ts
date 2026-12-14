import { describe, expect, it } from 'vitest'
import type { Lesson, LessonStep } from '../content/schema.ts'
import { practiceCount, practiceWarnings, quizLengthStats, quizLengthWarnings } from './lessonRules'

const FEN = '8/8/8/8/8/8/8/K6k w - - 0 1'
const quiz = (options: string[], answer = 0, extra: Partial<LessonStep> = {}): LessonStep =>
  ({ type: 'quiz', text: 'q', options, answer, explanation: 'e', ...extra }) as LessonStep
const guess: LessonStep = { type: 'guess', fen: FEN, text: 'g', solution: ['Kb2'], success: 'ok' }
const explain: LessonStep = { type: 'explain', fen: FEN, text: 'x' }
const lesson = (level: Lesson['level'], steps: LessonStep[]) => ({ level, steps })

describe('lessonRules', () => {
  it('A-01: avisa si la correcta es estrictamente la más larga', () => {
    expect(quizLengthWarnings(lesson(1, [quiz(['aaaaaaaaaaaaaa', 'aaaaaaaaaaaaa', 'aaa'])]))).toHaveLength(1)
    // Empate con un distractor: no delata.
    expect(quizLengthWarnings(lesson(1, [quiz(['aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaa'])]))).toEqual([])
    // La correcta más corta nunca avisa.
    expect(quizLengthWarnings(lesson(1, [quiz(['a', 'aaaaaaaaaaaaaa'], 0)]))).toEqual([])
    expect(quizLengthWarnings(lesson(1, [explain, quiz(['bb', 'aaaaaaaaaaaaaa'], 1)]))[0]).toMatch(/^paso 2:/)
  })

  it('A-01: no avisa si todas las opciones son cortas (de una palabra)', () => {
    expect(quizLengthWarnings(lesson(1, [quiz(['La torre', 'El caballo', 'El alfil'], 1)]))).toEqual([])
  })

  it('A-01: cuenta los quiz donde la correcta es la más larga', () => {
    const ls = [lesson(1, [quiz(['aaa', 'aa'], 0), quiz(['aa', 'aa'], 0), quiz(['a', 'aa'], 0)])]
    expect(quizLengthStats(ls)).toEqual({ quizzes: 3, longest: 1 })
  })

  it('A-04: N1–N2 no tienen mínimo', () => {
    expect(practiceWarnings(lesson(2, [explain, quiz(['a', 'b'])]))).toEqual([])
  })

  it('A-04: N3+ pide 2 guess o un quiz con posición y why completo', () => {
    expect(practiceWarnings(lesson(3, [explain, quiz(['a', 'b'])]))).toHaveLength(1)
    expect(practiceWarnings(lesson(4, [guess]))).toHaveLength(1)
    expect(practiceWarnings(lesson(4, [guess, guess]))).toEqual([])
    const withFen = quiz(['a', 'b', 'c'], 1, { fen: FEN, why: ['no', '', 'tampoco'] } as Partial<LessonStep>)
    expect(practiceWarnings(lesson(5, [withFen]))).toEqual([])
    const missingWhy = quiz(['a', 'b', 'c'], 1, { fen: FEN, why: ['no', '', ''] } as Partial<LessonStep>)
    expect(practiceCount(lesson(5, [missingWhy, guess]))).toEqual({ guesses: 1, positionQuizzes: 0 })
    expect(practiceWarnings(lesson(5, [missingWhy]))).toHaveLength(1)
  })
})
