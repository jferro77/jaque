import { describe, expect, it } from 'vitest'
import type { LessonStep } from '../content/schema.ts'
import { lessonOutcome } from './lessonObjectives'
import { validateLesson } from './lesson'
import example from '../content/lessons/N1-TAC-02.json'

const FEN = '8/8/8/8/8/8/8/K6k w - - 0 1'
const explain: LessonStep = { type: 'explain', fen: FEN, text: 'x' }
const quiz = (objective?: number): LessonStep => ({ type: 'quiz', text: 'q', options: ['a', 'b'], answer: 0, explanation: 'e', objective })
const guess = (objective?: number): LessonStep => ({ type: 'guess', fen: FEN, text: 'g', solution: ['Kb2'], success: 'ok', objective })

describe('lessonOutcome (M-04)', () => {
  it('con objective: marca cada objetivo según sus ejercicios', () => {
    const l = { objectives: ['A', 'B', 'C'], steps: [explain, guess(0), quiz(0), quiz(1)] }
    const r = lessonOutcome(l, { 1: true, 2: true, 3: false })
    expect(r.states).toEqual(['ok', 'review', 'pending'])
    expect(r).toMatchObject({ played: 3, firstTry: 2, failed: [3] })
  })

  it('sin objective: todo ok solo si todo salió a la primera', () => {
    const l = { objectives: ['A', 'B'], steps: [guess(), quiz()] }
    expect(lessonOutcome(l, { 0: true, 1: true }).states).toEqual(['ok', 'ok'])
    expect(lessonOutcome(l, { 0: true, 1: false }).states).toEqual(['mixed', 'mixed'])
    expect(lessonOutcome(l, {}).states).toEqual(['pending', 'pending'])
  })

  it('ignora los ejercicios no jugados (lección retomada a medias)', () => {
    const l = { objectives: ['A', 'B'], steps: [guess(0), quiz(1)] }
    expect(lessonOutcome(l, { 1: true }).states).toEqual(['pending', 'ok'])
  })

  it('el validador comprueba el índice de objective', () => {
    const steps = example.steps.map((s) => (s.type === 'quiz' ? { ...s, objective: 9 } : s))
    expect(validateLesson({ ...example, steps }).some((e) => e.includes('objective'))).toBe(true)
    const ok = example.steps.map((s) => (s.type === 'quiz' ? { ...s, objective: 0 } : s))
    expect(validateLesson({ ...example, steps: ok })).toEqual([])
  })
})
