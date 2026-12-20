import { describe, expect, it } from 'vitest'
import data from '../content/masters.json'
import en from '../i18n/en/masters'
import {
  gradeOf,
  guessIndices,
  guessPoints,
  keyIdeas,
  localizeMaster,
  masterErrors,
  masterPlies,
  masterStars,
  plyLabel,
  scoreCp,
  type MasterGame,
} from './masters'

const GAMES = data.games as MasterGame[]

describe('partidas de maestros (NEW-010)', () => {
  it('el contenido es válido y está traducido', () => {
    expect(masterErrors(GAMES, en)).toEqual([])
    expect(GAMES.length).toBeGreaterThanOrEqual(10)
    for (const l of [3, 4, 5]) expect(GAMES.some((g) => g.level === l)).toBe(true)
  })

  it('las partidas que terminan en mate acaban en mate', () => {
    for (const id of ['morphy-opera-1858', 'reti-tartakower-1910', 'lasker-thomas-1912', 'anderssen-dufresne-1852', 'anderssen-kieseritzky-1851']) {
      const g = GAMES.find((x) => x.id === id)!
      expect(masterPlies(g).at(-1)!.san.endsWith('#')).toBe(true)
    }
  })

  it('etiqueta, tramo y momentos clave', () => {
    expect(plyLabel(0, 'e4')).toBe('1.e4')
    expect(plyLabel(33, 'Qxf3')).toBe('17...Qxf3')
    const g = GAMES.find((x) => x.id === 'morphy-opera-1858')!
    const plies = masterPlies(g)
    const idx = guessIndices(g, plies)
    expect(idx).toHaveLength(13)
    expect(plies[idx[0]].label).toBe('5.Qxf3')
    expect(keyIdeas(g, plies).get(plies.length - 1)).toMatch(/Mate/)
  })

  it('detecta errores de estructura', () => {
    const base = GAMES[0]
    expect(masterErrors([{ ...base, moves: 'e4 e5 Ke3' }])[0]).toMatch(/ilegal 2\.Ke3/)
    expect(masterErrors([{ ...base, start: 9 }]).join()).toMatch(/no mueve el bando ganador/)
    expect(masterErrors([{ ...base, keys: [...base.keys, { move: '1.e4', idea: 'x' }] }]).join()).toMatch(/no es una jugada que se adivina/)
    expect(masterErrors([base], {}).join()).toMatch(/falta la traducción/)
  })

  it('traduce apodo, lugar e ideas', () => {
    const g = localizeMaster(GAMES[0], en)
    expect(g.name).toBe('The Opera Game')
    expect(g.place).toBe('Paris')
    expect(g.keys[0].idea).toMatch(/Queen and bishop/)
  })

  it('puntos según la pérdida y estrellas', () => {
    expect(guessPoints(0)).toBe(8)
    expect(guessPoints(60)).toBe(5)
    expect(guessPoints(150)).toBe(2)
    expect(guessPoints(400)).toBe(0)
    expect(gradeOf(10)).toBe('master')
    expect(gradeOf(0)).toBe('bad')
    expect(masterStars(100, 130)).toBe(2)
    expect(masterStars(110, 130)).toBe(3)
    expect(masterStars(0, 130)).toBe(0)
    expect(scoreCp({ mate: 2 })).toBe(9998)
    expect(scoreCp({ mate: -1 })).toBe(-9999)
    expect(scoreCp({ cp: 35 })).toBe(35)
  })
})
