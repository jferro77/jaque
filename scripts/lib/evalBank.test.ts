import { describe, expect, it } from 'vitest'
import { analysisPlan } from '../../src/lib/device.ts'
import { APP_PROFILES, appPlan, CODE, loadBank, PROFILES, type Group } from './evalBank.ts'
import { allowsShortMate } from './evalCandidates.ts'
import { compare, kindOf, levelOf, near, severe, tally, type Judged, type Measured } from './evalReport.ts'

describe('reparto del banco de la revisión', () => {
  const bank = loadBank()

  it('todas las partidas tienen grupo y ninguna está repetida', () => {
    expect(bank).toHaveLength(49)
    expect(new Set(bank.map((g) => g.id)).size).toBe(49)
    expect(bank.filter((g) => g.group === 'exam')).toHaveLength(15)
  })

  it('ningún jugador está en los dos grupos', () => {
    const players = (k: Group) => new Set(bank.filter((g) => g.group === k).flatMap((g) => [g.white.name.toLowerCase(), g.black.name.toLowerCase()]))
    const exam = players('exam')
    expect([...players('tuning')].filter((p) => exam.has(p))).toEqual([])
  })

  it('cada jugada tiene una clase conocida', () => {
    for (const g of bank) {
      expect(g.labels).toHaveLength(g.moves.length)
      expect(g.labels.filter((l) => !CODE[l])).toEqual([])
    }
  })
})

describe('perfiles como la app', () => {
  it('usan el mismo plan que la app en ese dispositivo', () => {
    for (const id of APP_PROFILES) expect(appPlan(PROFILES[id])).toMatchObject(analysisPlan(PROFILES[id].device!))
  })
  it('los topes de tiempo pasan a nodos, menos cuanto más lento es el aparato', () => {
    const [pc, movil, baja] = APP_PROFILES.map((id) => appPlan(PROFILES[id]))
    expect(pc.baseNodes).toBeGreaterThan(movil.baseNodes!)
    expect(baja.baseNodes).toBeUndefined()
    expect(movil.deepNodes).toBeGreaterThan(baja.deepNodes)
  })
})

describe('medidas', () => {
  it('misma clase o vecina, y grave', () => {
    expect(near('best', 'excellent')).toBe(true)
    expect(near('best', 'good')).toBe(false)
    expect(near('miss', 'mistake')).toBe(true)
    expect(near('book', 'best')).toBe(false)
    expect(severe('mistake', 'good')).toBe(true)
    expect(severe('best', 'miss')).toBe(true)
    expect(severe('inaccuracy', 'blunder')).toBe(false)
    expect(severe('mistake', 'book')).toBe(false)
  })
  it('nivel y tipo de posición, justo en los límites', () => {
    expect([999, 1000, 1399, 1400, 2200].map(levelOf)).toEqual(['menos de 1000', '1000–1399', '1000–1399', '1400–1799', '2200 o más'])
    expect([{ cp: -149 }, { cp: 150 }, { cp: -399 }, { cp: 400 }, { mate: -3 }].map(kindOf)).toEqual(['igualada', 'ventaja', 'ventaja', 'decidida', 'decidida'])
  })
  it('permitir mate corto: solo si ya se perdía por más de 3 y no se recibía mate', () => {
    expect(allowsShortMate({ before: { cp: -301 }, after: { mate: -3 } })).toBe(true)
    expect(allowsShortMate({ before: { cp: -300 }, after: { mate: -3 } })).toBe(false)
    expect(allowsShortMate({ before: { cp: -500 }, after: { mate: -4 } })).toBe(false)
    expect(allowsShortMate({ before: { mate: -5 }, after: { mate: -2 } })).toBe(false)
  })
})

describe('aviso de la línea base', () => {
  const row = (ref: Judged['ref'], ours: Judged['ours'], group: Group = 'exam'): Judged => ({ group, ref, ours, rating: 1500, before: { cp: 0 } })
  const m = (rows: Judged[], ours = 80): Measured => ({ rows, accuracy: [{ group: 'exam', ours, theirs: 80 }] })

  it('sin cambios no avisa', () => {
    const a = m([row('best', 'best'), row('good', 'excellent')])
    expect(compare(a, a)).toEqual([])
    expect(tally(a.rows)).toEqual({ n: 2, exact: 1, near: 2, severe: 0 })
  })
  it('avisa si el examen empeora y dice dónde', () => {
    const out = compare(m([row('best', 'best')]), m([row('best', 'mistake')], 75))
    expect(out.filter((c) => c.level === 'fail').map((c) => c.text)).toEqual([
      'aciertos exactos: 1 → 0',
      'misma clase o la vecina: 1 → 0',
      'discrepancias graves: 0 → 1',
      'desvío de la precisión: 0.00 → 5.00',
    ])
    expect(out.filter((c) => c.level === 'warn').map((c) => c.text)).toContain('Mejor: aciertos 1 → 0, graves 0 → 1')
  })
  it('un cambio que solo mejora no falla, y el grupo de ajuste no cuenta', () => {
    expect(compare(m([row('best', 'good')]), m([row('best', 'best')])).map((c) => c.level)).toEqual(['better', 'better'])
    expect(compare(m([row('best', 'best', 'tuning')]), m([row('best', 'mistake', 'tuning')]))).toEqual([])
  })
})
