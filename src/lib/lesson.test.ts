import { describe, expect, it } from 'vitest'
import { assessGuessMove, assessPlayStart, engineScore, guessUserPositions, MATE_SCORE, unknownThemes, validateLesson, validateStep } from './lesson'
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

  it('acepta why por opción y lo comprueba', () => {
    const quiz = (why: unknown) => ({
      ...example,
      steps: [{ type: 'quiz', text: 'a', options: ['x', 'y', 'z'], answer: 1, explanation: 'b', why }],
    })
    expect(validateLesson(quiz(['Mira quién defiende.', '', 'Cuenta atacantes.']))).toEqual([])
    expect(validateLesson(quiz(undefined))).toEqual([])
    expect(validateLesson(quiz(['a', ''])).some((e) => e.includes('un texto por opción'))).toBe(true)
    expect(validateLesson(quiz(['a', 'b', 'c'])).some((e) => e.includes('correcta'))).toBe(true)
    expect(validateLesson(quiz(['', '', 'c'])).some((e) => e.includes('falta why[0]'))).toBe(true)
    expect(validateLesson(quiz(['x'.repeat(121), '', 'c'])).some((e) => e.includes('120'))).toBe(true)
  })

  it('extrae las posiciones del alumno', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    const pos = guessUserPositions(start, ['e4', 'e5', 'Nf3'])
    expect(pos.map((p) => p.uci)).toEqual(['e2e4', 'g1f3'])
  })
})

describe('comprobación con motor', () => {
  it('convierte mates y centipeones a una sola escala', () => {
    expect(engineScore({ cp: 35 })).toBe(35)
    expect(engineScore({ mate: 2 })).toBe(MATE_SCORE - 2)
    expect(engineScore({ mate: -3 })).toBe(-MATE_SCORE + 3)
    expect(engineScore({ mate: 0 })).toBe(-MATE_SCORE)
  })

  it('acepta la mejor jugada y las que pierden poco', () => {
    const lines = [{ uci: 'e2e4', score: 50 }, { uci: 'd2d4', score: -200 }]
    expect(assessGuessMove({ san: 'e4', uci: 'e2e4', played: 50, lines })).toEqual({})
    expect(assessGuessMove({ san: 'Nf3', uci: 'g1f3', played: 0, lines }).error).toBeUndefined()
    expect(assessGuessMove({ san: 'g4', uci: 'g2g4', played: -100, lines }).error).toContain('150 cp')
  })

  it('no penaliza ganar más despacio si se sigue ganando', () => {
    const lines = [{ uci: 'b2b6', score: MATE_SCORE - 14 }, { uci: 'a1b2', score: 900 }]
    expect(assessGuessMove({ san: 'Kb2', uci: 'a1b2', played: 900, lines }).error).toBeUndefined()
    expect(assessGuessMove({ san: 'Kb1', uci: 'a1b1', played: 300, lines }).error).toContain('200 cp')
  })

  it('avisa si hay otra jugada igual de buena, salvo dos mates en 1', () => {
    const near = [{ uci: 'e2e4', score: 300 }, { uci: 'd2d4', score: 290 }]
    expect(assessGuessMove({ san: 'e4', uci: 'e2e4', played: 300, lines: near }).warning).toContain('d2d4')
    const mates = [{ uci: 'd1h5', score: MATE_SCORE - 1 }, { uci: 'd1d8', score: MATE_SCORE - 1 }]
    expect(assessGuessMove({ san: 'Qh5#', uci: 'd1h5', played: MATE_SCORE - 1, lines: mates })).toEqual({})
    const slow = [{ uci: 'e7e8q', score: MATE_SCORE - 5 }, { uci: 'e7e8r', score: MATE_SCORE - 9 }]
    expect(assessGuessMove({ san: 'e8=Q', uci: 'e7e8q', played: MATE_SCORE - 5, lines: slow })).toEqual({})
    expect(assessGuessMove({ san: 'e4', uci: 'e2e4', played: 300, lines: near }, 60, 30, ['d2d4'])).toEqual({})
  })

  it('valida las jugadas alternativas aceptadas', () => {
    const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    const step = { type: 'guess' as const, fen, text: 'a', success: 'b', solution: ['e4'], alsoAccept: ['d4'] }
    expect(validateLesson({ ...example, steps: [step] })).toEqual([])
    expect(validateLesson({ ...example, steps: [{ ...step, alsoAccept: ['e5'] }] }).join()).toContain('ilegal')
    expect(validateLesson({ ...example, steps: [{ ...step, solution: ['e4', 'e5', 'd4'] }] }).join()).toContain('alsoAccept')
  })

  it('detecta etiquetas de puzzles desconocidas', () => {
    expect(unknownThemes({ puzzleThemes: ['fork', 'smothered'] }, ['fork', 'pin'])).toEqual(['smothered'])
  })
})

describe('assessPlayStart (NEW-002)', () => {
  it('ganar o coronar pide ventaja decisiva', () => {
    expect(assessPlayStart({ goal: 'promote', score: 800 })).toBeNull()
    expect(assessPlayStart({ goal: 'win', score: 120 })).toMatch(/no alcanzable/)
  })
  it('mate en un máximo de jugadas: el mate más rápido debe caber', () => {
    expect(assessPlayStart({ goal: 'mate', maxMoves: 10, score: MATE_SCORE - 8 })).toBeNull()
    expect(assessPlayStart({ goal: 'mate', maxMoves: 5, score: MATE_SCORE - 8 })).toMatch(/más rápido es en 8/)
    expect(assessPlayStart({ goal: 'mate', maxMoves: 5, score: 900 })).toMatch(/no se ve mate/)
    expect(assessPlayStart({ goal: 'mate', score: 900 })).toBeNull()
  })
  it('tablas: la posición no puede estar perdida', () => {
    expect(assessPlayStart({ goal: 'draw', maxMoves: 10, score: 0 })).toBeNull()
    expect(assessPlayStart({ goal: 'draw', maxMoves: 10, score: -700 })).toMatch(/no alcanzable/)
  })
})

describe('validateStep play', () => {
  const base = { type: 'play' as const, text: 'Ahora tú', success: '¡Bien!', side: 'white' as const }
  it('acepta un paso correcto', () => {
    expect(validateStep({ ...base, fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'mate', maxMoves: 12 })).toEqual([])
  })
  it('detecta bando, maxMoves y peones', () => {
    expect(validateStep({ ...base, fen: '8/8/8/4k3/8/8/8/3QK3 b - - 0 1', goal: 'mate' })).toContain('side debe ser el bando que mueve en fen')
    expect(validateStep({ ...base, fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'draw' }).join()).toMatch(/maxMoves/)
    expect(validateStep({ ...base, fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'promote' })).toContain('goal promote sin peones del alumno')
  })
})
