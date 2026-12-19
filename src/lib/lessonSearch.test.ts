import { describe, expect, it } from 'vitest'
import { fold, searchLessons } from './lessonSearch'

const L = [
  { id: 'N2-TAC-01', title: 'La clavada', level: 2, pillar: 'TAC', puzzleThemes: ['pin'] },
  { id: 'N1-TAC-04', title: 'Ataque doble', level: 1, pillar: 'TAC', puzzleThemes: ['fork', 'pin'] },
  { id: 'N1-FIN-01', title: 'Rey y dama contra rey', level: 1, pillar: 'FIN' },
]
const pillar = (p: string) => ({ TAC: 'Táctica', FIN: 'Finales' })[p] ?? p
const theme = (t: string) => ({ pin: 'Clavada', fork: 'Ataque doble' })[t] ?? t

describe('buscar lección (MEJ-010)', () => {
  it('ignora tildes y mayúsculas', () => expect(fold('Táctica')).toBe('tactica'))
  it('busca por título, poniendo antes las que lo tienen en el título', () => {
    expect(searchLessons(L, 'clavada', pillar, theme).map((l) => l.id)).toEqual(['N2-TAC-01', 'N1-TAC-04'])
  })
  it('busca por pilar, id y varias palabras', () => {
    expect(searchLessons(L, 'finales', pillar, theme).map((l) => l.id)).toEqual(['N1-FIN-01'])
    expect(searchLessons(L, 'n1-tac', pillar, theme).map((l) => l.id)).toEqual(['N1-TAC-04'])
    expect(searchLessons(L, 'rey dama', pillar, theme).map((l) => l.id)).toEqual(['N1-FIN-01'])
    expect(searchLessons(L, '  ', pillar, theme)).toEqual([])
  })
})
