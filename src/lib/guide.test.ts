import { describe, expect, it } from 'vitest'
import danes from '../content/guides/danes.json'
import danesEn from '../content/guides-en/danes.json'
import danesStats from '../content/guide-stats/danes.json'
import { findGuides, guideOfRep, GUIDES } from '../content/guideIndex'
import {
  arrowOk,
  assessGuideMove,
  checkGuide,
  fenAfterSans,
  guideParts,
  guideTexts,
  localizeGuide,
  mergeGuideProgress,
  nextPart,
  replyShare,
  reviveGuideProgress,
  uncovered,
  type Guide,
  type GuideStats,
} from './guide'

/** Guía mínima con negras: el formato no puede depender de que el alumno lleve blancas. */
const black = (): Guide => ({
  id: 'prueba',
  name: 'Prueba',
  eco: 'B00',
  color: 'black',
  start: 'e4 d5',
  lead: 'Lead',
  honest: 'Honesto',
  groups: [{ id: 'a', name: 'Grupo' }],
  lines: [
    { id: 'principal', depth: 1, group: 'a', name: 'Principal', san: 'e4 d5 exd5 Qxd5', from: 0 },
    { id: 'avance', depth: 2, group: 'a', name: 'Avance', san: 'e4 d5 e5 c5', from: 2 },
    { id: 'colgada', depth: 3, group: 'a', name: 'Colgada', san: 'e4 d5 Nc3 dxe4', from: 2, mistake: 2 },
  ],
  notes: {
    e4: { text: 'Ocupa el centro.' },
    'e4 d5': { text: 'Ataca {e4}.', arrow: 'd5e4' },
    'e4 d5 exd5 Qxd5': { text: 'Recuperas.' },
    'e4 d5 e5': { text: 'Avanza.' },
    'e4 d5 e5 c5': { text: 'Atacas el centro.', cost: 10 },
    'e4 d5 Nc3': { text: 'Deja {e4}.' },
    'e4 d5 Nc3 dxe4': { text: 'Lo tomas.' },
  },
  plans: [{ id: 'plan', depth: 1, title: 'Plan', after: 'e4 d5 exd5 Qxd5', steps: [{ move: 'Nf6', text: 'Sale.' }, { move: 'Bf5', text: 'También.' }], end: 'Fin.' }],
  avoid: [{ id: 'no', depth: 1, title: 'No', after: 'e4 d5 exd5', bad: 'f6', reply: 'Qh5+', text: 'Mal.', good: 'Qxd5', why: 'Bien.' }],
})

describe('checkGuide', () => {
  it('una guía con negras bien hecha no tiene errores', () => {
    const r = checkGuide(black())
    expect(r.errors).toEqual([])
    expect(r.moves.map((m) => m.san)).toEqual(['d5', 'Qxd5', 'c5', 'dxe4'])
    expect(r.moves.find((m) => m.san === 'dxe4')?.punish).toBe(true)
    expect(r.faults.map((f) => f.san)).toEqual(['Nc3', 'f6'])
  })

  const broken: [string, (g: Guide) => void, RegExp][] = [
    ['falta el porqué', (g) => delete g.notes['e4 d5'], /falta el porqué de d5/],
    ['nota de más', (g) => (g.notes['e4 c5'] = { text: 'x' }), /sin usar/],
    ['jugada ilegal', (g) => (g.lines[1].san = 'e4 d5 e5 Kd4'), /ilegal/],
    ['acaba en jugada del rival', (g) => (g.lines[0].san = 'e4 d5 exd5'), /acabar en jugada del alumno/],
    ['dos respuestas en la misma posición', (g) => (g.lines[1].san = 'e4 e5 Nf3 Nc6'), /pero prueba\/principal juega/],
    ['flecha que no apunta', (g) => (g.notes['e4 d5'].arrow = 'd5h1'), /flecha/],
    ['plan imposible', (g) => (g.plans[0].steps[0].move = 'Ra3'), /no se puede jugar/],
    ['aviso que contradice la guía', (g) => (g.avoid[0].good = 'c6'), /la buena es c6/],
    ['texto larguísimo', (g) => (g.lead = 'a'.repeat(200)), /200 caracteres/],
    ['coste en jugada del rival', (g) => (g.notes['e4 d5 e5'].cost = 5), /cost en una jugada del rival/],
    ['error que no es del rival', (g) => (g.lines[2].mistake = 3), /mistake/],
  ]
  it.each(broken)('avisa: %s', (_, spoil, msg) => {
    const g = black()
    spoil(g)
    expect(checkGuide(g).errors.join('\n')).toMatch(msg)
  })
})

describe('assessGuideMove', () => {
  const m = { san: 'c3', uci: 'c2c3' }
  const top = [{ uci: 'd1d4', score: 50 }]
  it('una jugada floja tiene que decir lo que cuesta', () => {
    expect(assessGuideMove(m, top, 0).errors).toEqual([])
    expect(assessGuideMove(m, top, -40).errors[0]).toMatch(/pierde 90/)
    expect(assessGuideMove({ ...m, cost: 90 }, top, -40).errors).toEqual([])
    expect(assessGuideMove({ ...m, cost: 20 }, top, -40).errors[0]).toMatch(/cuesta 90/)
  })
  it('un castigo tiene que ganar algo', () => {
    expect(assessGuideMove({ ...m, punish: true }, top, 40).errors[0]).toMatch(/no castiga/)
    expect(assessGuideMove({ ...m, punish: true }, [{ uci: 'c2c3', score: 200 }], 200).errors).toEqual([])
  })
})

describe('partes y progreso', () => {
  const g = black()
  it('subir de nivel añade partes sin cambiar las de antes', () => {
    const one = guideParts(g, 1).map((p) => p.key)
    expect(one).toEqual(['l:principal', 'p:plan', 'a:no'])
    expect(guideParts(g, 3).map((p) => p.key).slice(0, 3)).toEqual(one)
    expect(nextPart(guideParts(g, 2), { 'l:principal': 1, 'p:plan': 1, 'a:no': 1 })?.key).toBe('l:avance')
  })
  it('dos dispositivos suman lo hecho', () => {
    expect(mergeGuideProgress({ depth: 1, done: { a: 5, b: 9 } }, { depth: 3, done: { b: 2, c: 7 } })).toEqual({ depth: 3, done: { a: 5, b: 2, c: 7 } })
    expect(reviveGuideProgress({ depth: 9, done: { a: 'x', b: 1 } })).toEqual({ depth: 0, done: { b: 1 } })
    expect(reviveGuideProgress(null)).toEqual({ depth: 0, done: {} })
  })
})

it('arrowOk: la pieza ataca la casilla o puede ir', () => {
  const fen = fenAfterSans('e4 e5 Bc4')
  expect(arrowOk(fen, 'c4f7')).toBe(true)
  expect(arrowOk(fen, 'c4c5')).toBe(false)
  expect(arrowOk(fen, 'e4e5')).toBe(false)
  expect(arrowOk(fen, 'd4d5')).toBe(false)
})

describe('el danés', () => {
  const g = danes as unknown as Guide
  const stats = danesStats as unknown as GuideStats
  it('bien formado, traducido y con las respuestas frecuentes contestadas', () => {
    expect(checkGuide(g).errors).toEqual([])
    expect(guideTexts(g).filter((s) => !(danesEn as Record<string, string>)[s])).toEqual([])
    expect(uncovered(g, stats)).toEqual([])
  })
  it('las frecuencias salen de la muestra', () => {
    const l = g.lines.find((x) => x.id === 'no-nc6')!
    expect(replyShare(stats, l)).toMatchObject({ pct: 11 })
    expect(replyShare(stats, g.lines[0])).toBeNull()
  })
  it('en inglés cambia el texto, no las jugadas', () => {
    const en = localizeGuide(g, danesEn, 'en')
    expect(en.name).toBe('Danish Gambit')
    expect(en.lines.map((l) => l.san)).toEqual(g.lines.map((l) => l.san))
    expect(guideTexts(en).some((s) => s.includes('{'))).toBe(false)
  })
})

describe('buscador de guías', () => {
  it('encuentra el danés por nombre, inglés o código', () => {
    for (const q of ['danés', 'danes', 'Gambito dan', 'danish', 'c21']) expect(findGuides(q).map((g) => g.id)).toEqual(['danes'])
    expect(findGuides('siciliana')).toEqual([])
    expect(findGuides(' ')).toEqual([])
  })
  it('reconoce las líneas que vienen de una guía', () => {
    expect(guideOfRep('g:danes')).toBe(GUIDES[0])
    expect(guideOfRep('n1-italiana')).toBeUndefined()
    expect(guideOfRep(undefined)).toBeUndefined()
  })
})
