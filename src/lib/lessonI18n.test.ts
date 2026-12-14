import { describe, expect, it } from 'vitest'
import type { Lesson } from '../content/schema'
import { badMoveMarks, localizeLesson, renderMoves, translationErrors } from './lessonI18n'

const es: Lesson = {
  id: 'N1-X-01',
  title: 'Título',
  level: 1,
  pillar: 'TAC',
  summary: 'Resumen',
  objectives: ['Uno'],
  steps: [
    { type: 'guess', fen: '8/8/8/8/8/8/8/K6k w - - 0 1', text: 'Juega {Kb2}', solution: ['Kb2'], success: 'Bien' },
    { type: 'quiz', text: '¿Cuál?', options: ['a', 'b'], answer: 1, explanation: 'Porque', why: ['x', ''] },
  ],
}
const en: Lesson = JSON.parse(
  JSON.stringify(es)
    .replace('Título', 'Title')
    .replace('Juega', 'Play')
    .replace('¿Cuál?', 'Which?')
    .replace('"Bien"', '"Good"'),
)

describe('traducciones de lecciones', () => {
  it('muestra las jugadas marcadas en la notación del idioma', () => {
    expect(renderMoves('Juega {Nf3} y luego {O-O}, no {exd5}', 'es')).toBe('Juega Cf3 y luego O-O, no exd5')
    expect(renderMoves('Play {Nf3}', 'en')).toBe('Play Nf3')
    expect(renderMoves('{Qxf7#}', 'es')).toBe('Dxf7#')
    expect(localizeLesson(es, 'es').steps[0].text).toBe('Juega Rb2')
    expect(localizeLesson(es, 'es').steps[0]).toMatchObject({ solution: ['Kb2'] }) // las jugadas de verdad no se tocan
  })

  it('acepta una traducción que solo cambia el texto', () => {
    expect(translationErrors(es, en)).toEqual([])
  })

  it('rechaza cambios de posición, jugadas, respuesta u opciones', () => {
    const bad = JSON.parse(JSON.stringify(en)) as Lesson
    Object.assign(bad.steps[0], { solution: ['Kb1'] })
    Object.assign(bad.steps[1], { answer: 0, options: ['a', 'b', 'c'] })
    bad.level = 2
    const errs = translationErrors(es, bad)
    expect(errs).toContain('level no coincide con la lección original')
    expect(errs).toContain('paso 1 no coincide con la lección original')
    expect(errs).toContain('paso 2 no coincide con la lección original')
    expect(translationErrors(es, { ...en, steps: en.steps.slice(0, 1) })).toEqual(['tiene 1 pasos y la original 2'])
  })

  it('avisa de marcas de jugada mal escritas', () => {
    expect(badMoveMarks('Play {Nf3}, {Cf3} or {e9}')).toEqual(['{Cf3}', '{e9}'])
    expect(translationErrors(es, { ...en, summary: 'See {Cf3}' })).toEqual(['marca de jugada no válida: {Cf3}'])
  })
})
