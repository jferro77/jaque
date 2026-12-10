import { describe, expect, it } from 'vitest'
import { guessUserPositions, validateLesson } from './lesson'
import example from '../content/lessons/N1-TAC-02.json'

describe('lesson', () => {
  it('la lección de ejemplo es válida', () => {
    expect(validateLesson(example)).toEqual([])
  })

  it('detecta FEN, jugadas y campos inválidos', () => {
    const bad = {
      ...example,
      id: 'X',
      steps: [
        { type: 'explain', fen: 'no-fen', text: 'a' },
        { type: 'demo', fen: example.steps[2].fen, text: 'a', moves: ['e4', 'e4'] },
        { type: 'guess', fen: example.steps[2].fen, text: 'a', solution: ['e4', 'e5'], success: 'ok' },
        { type: 'quiz', text: 'a', options: ['x', 'y'], answer: 5, explanation: 'z' },
        { type: 'explain', fen: example.steps[2].fen, text: 'a', arrows: ['z9a1'] },
      ],
    }
    const errs = validateLesson(bad)
    expect(errs.some((e) => e.startsWith('id inválido'))).toBe(true)
    expect(errs.some((e) => e.includes('paso 1') && e.includes('FEN'))).toBe(true)
    expect(errs.some((e) => e.includes('paso 2') && e.includes('ilegal'))).toBe(true)
    expect(errs.some((e) => e.includes('paso 3') && e.includes('alumno'))).toBe(true)
    expect(errs.some((e) => e.includes('paso 4') && e.includes('answer'))).toBe(true)
    expect(errs.some((e) => e.includes('paso 5') && e.includes('flecha'))).toBe(true)
  })

  it('extrae las posiciones del alumno', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    const pos = guessUserPositions(start, ['e4', 'e5', 'Nf3'])
    expect(pos.map((p) => p.uci)).toEqual(['e2e4', 'g1f3'])
  })
})
