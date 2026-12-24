import { describe, expect, it } from 'vitest'
import gold from './review.gold.json'
import brilliant from './review.brilliant.json'
import { guideExample } from './classGuide'
import { classWhy, escapedThreat, lossEdges, SCALE } from './classWhy'
import { buildReview, classByLoss, CLASS_ORDER, TUNING, type MoveReview, type ReviewInput } from './review'

const all: MoveReview[] = [...(gold as Omit<ReviewInput, 'gameId'>[]), ...(brilliant as unknown as Omit<ReviewInput, 'gameId'>[])].flatMap((c) => buildReview({ gameId: 'x', ...c }).moves)
const base = all[0]
const byLoss = (loss: number, cls = classByLoss(loss)): MoveReview => ({ ...base, cls, wpBefore: 0.9, wpAfter: 0.9 - loss, reason: { rule: 'loss', loss, edge: { cls: 'best', by: 0 } } })
const zone = (m: MoveReview) => {
  const w = classWhy(m)
  return w?.kind === 'scale' ? SCALE[Math.floor(w.at * SCALE.length)] : undefined
}

describe('«¿Por qué?» de una clase', () => {
  it('la marca cae siempre en la clase puesta, también en jugadas reales', () => {
    let scales = 0
    for (const m of all) {
      const w = classWhy(m)
      expect(w).not.toBeNull()
      if (w!.kind !== 'scale') continue
      scales++
      expect(zone(m)).toBe(m.cls)
    }
    expect(scales).toBeGreaterThan(50)
  })

  it('las fronteras son las de TUNING: al moverlas se mueven', () => {
    lossEdges().forEach((e, i) => {
      expect(zone(byLoss(e))).toBe(SCALE[i])
      expect(zone(byLoss(e + 0.001))).toBe(SCALE[i + 1])
    })
    const old = TUNING.good
    TUNING.good = 0.07
    expect(zone(byLoss(0.06))).toBe('good')
    TUNING.good = old
    expect(zone(byLoss(0.06))).toBe('inaccuracy')
  })

  it('una pérdida redondeada justo en la frontera no cambia de clase', () => {
    expect(zone(byLoss(TUNING.excellent, 'good'))).toBe('good')
    expect(zone(byLoss(TUNING.best, 'excellent'))).toBe('excellent')
  })

  it('si decidió otra regla, no enseña la regla de pérdidas', () => {
    const by = (rule: NonNullable<MoveReview['reason']>['rule'], cls: MoveReview['cls'], wpAfter = 0.4, value?: number) =>
      classWhy({ ...base, cls, wpBefore: 0.8, wpAfter, reason: { rule, loss: 0.8 - wpAfter, edge: { cls: 'best', by: 0 }, value } })
    expect(by('softened', 'mistake', 0.55)).toMatchObject({ kind: 'bars', key: 'notWorse', a: 0.8, b: 0.55 })
    expect(by('softened', 'mistake', 0.4)).toMatchObject({ kind: 'bars', key: 'noMaterial' })
    expect(by('gift', 'miss', 0.4, 0.3)).toMatchObject({ key: 'gift', a: 0.3 })
    expect(by('mateAllowed', 'mistake', 0)).toMatchObject({ key: 'mateAllowed', b: 0 })
    expect(by('only', 'great', 0.8, 0.9)).toMatchObject({ key: 'only', a: 0.8, b: 0 })
    expect(by('sacrifice', 'brilliant', 0.8)).toEqual({ kind: 'rule', key: 'sacrifice' })
  })

  it('con mate en el tablero la pérdida se cuenta en jugadas: no va en la regla', () => {
    const m = { ...byLoss(0.07), wpBefore: 0, wpAfter: 0 }
    expect(classWhy(m)).toEqual({ kind: 'rule', key: 'mateSooner' })
    expect(classWhy({ ...m, wpBefore: 1, wpAfter: 1 })).toEqual({ kind: 'rule', key: 'mateLonger' })
  })

  it('revisiones viejas, sin motivo: solo si la pérdida explica la clase', () => {
    expect(zone({ ...byLoss(0.07), reason: undefined })).toBe('inaccuracy')
    expect(classWhy({ ...byLoss(0.3, 'mistake'), reason: undefined })).toBeNull()
  })
})

describe('amenaza que se escapa', () => {
  it('solo en fallos y si la respuesta consigue algo', () => {
    expect(escapedThreat(guideExample('blunder').move)).toBe('f5e3')
    for (const m of all) if (escapedThreat(m)) expect(['inaccuracy', 'mistake', 'miss', 'blunder']).toContain(m.cls)
  })

  it('no la hay si el rival tenía la misma respuesta tras la mejor jugada', () => {
    const { move } = guideExample('blunder')
    expect(escapedThreat({ ...move, bestPv: [move.bestPv[0], move.replyPv[0]] })).toBeUndefined()
  })
})

describe('guía de las 12 clases', () => {
  for (const cls of CLASS_ORDER) it(`el ejemplo de «${cls}» sale con esa clase`, () => expect(guideExample(cls).move.cls).toBe(cls))
})
