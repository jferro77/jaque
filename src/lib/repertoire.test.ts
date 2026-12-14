import { describe, expect, it } from 'vitest'
import { assessRepMove, checkRepertoire, fenKey, MOVE_NOTE_MAX, moveNote, unknownLessons, type RepOption } from './repertoire'

const base: RepOption = {
  id: 'n1-w-test',
  level: 1,
  slot: 'white',
  name: 'Test',
  eco: 'C50',
  idea: 'Idea',
  lines: [
    { name: 'Principal', san: 'e4 e5 Nf3 Nc6 Bc4' },
    { name: '2…d6', san: 'e4 d6 d4' },
  ],
}

describe('checkRepertoire', () => {
  it('acepta un repertorio correcto y recoge las jugadas del alumno', () => {
    const r = checkRepertoire(base)
    expect(r.errors).toEqual([])
    expect([...r.userMoves.values()].map((m) => m.san).sort()).toEqual(['Bc4', 'Nf3', 'd4', 'e4'])
  })
  it('detecta jugadas ilegales, finales del rival y prefijos', () => {
    const r = checkRepertoire({
      ...base,
      lines: [
        { name: 'A', san: 'e4 e5 Nf3 Nc6' },
        { name: 'B', san: 'e4 e5 Nf3 Nc6 Bc4' },
        { name: 'C', san: 'e4 e5 Ke3' },
      ],
    })
    expect(r.errors.some((e) => e.includes('acabar en jugada del alumno'))).toBe(true)
    expect(r.errors.some((e) => e.includes('ilegal'))).toBe(true)
    expect(r.errors.some((e) => e.includes('sobra'))).toBe(true)
    const p = checkRepertoire({ ...base, lines: [{ name: 'A', san: 'e4' }, { name: 'B', san: 'e4 e5 Nf3' }] })
    expect(p.errors).toEqual([`n1-w-test: "A" es el principio de "B" (sobra)`])
  })
  it('exige la misma jugada del alumno en cada posición, también por transposición', () => {
    const r = checkRepertoire({
      ...base,
      lines: [
        { name: 'A', san: 'e4 e5 Nf3 Nc6 Bc4' },
        { name: 'B', san: 'e4 e5 Nf3 Nc6 Bb5' },
      ],
    })
    expect(r.errors[0]).toContain('pero n1-w-test/A juega Bc4')
    const t = checkRepertoire({
      ...base,
      slot: 'vsD4',
      id: 'n1-d4-test',
      lines: [
        { name: 'A', san: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Be7' },
        { name: 'B', san: 'd4 d5 c4 e6 Nf3 Nf6 Nc3 c5' },
      ],
    })
    expect(t.errors.length).toBe(1)
  })
  it('comprueba la primera jugada según la casilla', () => {
    const r = checkRepertoire({ ...base, id: 'n1-e4-x', slot: 'vsE4', lines: [{ name: 'A', san: 'd4 d5' }] })
    expect(r.errors).toContain('n1-e4-x/A: debe empezar por e4')
  })
})

describe('notas por jugada (JQ-003)', () => {
  it('acepta notas en jugadas del alumno que están en alguna línea', () => {
    const o = { ...base, notes: { 'e4 e5 Nf3': 'Ataca e5 y desarrolla.', 'e4 d6 d4': 'Toma el centro.' } }
    expect(checkRepertoire(o).errors).toEqual([])
    expect(moveNote(o, ['e4', 'e5', 'Nf3'])).toBe('Ataca e5 y desarrolla.')
    expect(moveNote(o, ['e4', 'e5'])).toBeUndefined()
    expect(moveNote(undefined, ['e4'])).toBeUndefined()
  })
  it('rechaza notas fuera de línea, en jugada del rival, vacías, largas o mal espaciadas', () => {
    const errs = checkRepertoire({
      ...base,
      notes: {
        'e4 c5 Nf3': 'x',
        'e4 e5': 'del rival',
        'e4 e5 Nf3 Nc6 Bc4': ' ',
        e4: 'y'.repeat(MOVE_NOTE_MAX + 1),
        'e4  d6 d4': 'z',
      },
    }).errors.join('\n')
    expect(errs).toMatch(/"e4 c5 Nf3" no es el principio/)
    expect(errs).toMatch(/"e4 e5" debe acabar en jugada del alumno/)
    expect(errs).toMatch(/"e4 e5 Nf3 Nc6 Bc4" está vacía/)
    expect(errs).toMatch(/"e4" pasa de 160/)
    expect(errs).toMatch(/un solo espacio/)
  })
})

describe('utilidades', () => {
  it('fenKey quita los contadores', () => {
    expect(fenKey('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')).toBe(
      'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -',
    )
  })
  it('unknownLessons', () => {
    expect(unknownLessons([{ ...base, lessons: ['N1-APE-01', 'N1-APE-99'] }], ['N1-APE-01'])).toEqual([
      'n1-w-test: lección N1-APE-99 no existe',
    ])
  })
  it('assessRepMove', () => {
    expect(assessRepMove({ san: 'e4', best: 30, played: 20 })).toBeNull()
    expect(assessRepMove({ san: 'g4', best: 30, played: -70 })).toContain('pierde 100')
    expect(assessRepMove({ san: 'Qa5', best: -60, played: -170 }, 200)).toContain('-170')
    expect(assessRepMove({ san: 'Nxe5', best: 900, played: 600 })).toBeNull()
  })
})
