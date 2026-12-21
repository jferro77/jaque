import { describe, expect, it } from 'vitest'
import { coachNudge, type NudgeInput } from './coachNudge.ts'
import { computeStreak, repairOffer } from './streak.ts'
import { addDays } from './xp.ts'

const base: NudgeInput = {
  hour: 10,
  streak: { current: 0, longest: 0, activeToday: false, atRisk: false, freezes: 0 },
  xpToday: 0,
  goal: 50,
  goalMet: false,
  dailyDone: false,
  rescue: 0,
  due: 0,
  chests: 0,
  repair: null,
  away: 0,
}

describe('avisos del entrenador', () => {
  it('lo más urgente primero', () => {
    expect(coachNudge({ ...base, repair: { streak: 6 } }).kind).toBe('repair')
    expect(coachNudge({ ...base, repair: { streak: 6 }, goalMet: true })).toMatchObject({ kind: 'repairReady', action: 'repair' })
    const risk = { ...base, hour: 20, streak: { current: 5, longest: 5, activeToday: false, atRisk: true, freezes: 0 }, rescue: 3 }
    expect(coachNudge(risk)).toMatchObject({ kind: 'risk', action: 'daily' })
    // Por la mañana la racha aún no apura: primero el rescate.
    expect(coachNudge({ ...risk, hour: 9 })).toMatchObject({ kind: 'rescue', action: 'recall' })
    // F9: con muchas pendientes no se da la cifra (abruma); se propone una tanda.
    expect(coachNudge({ ...risk, hour: 9, rescue: 336 }).text).not.toContain('336')
    expect(coachNudge({ ...base, chests: 1 }).kind).toBe('chest')
    expect(coachNudge({ ...base, away: 4, streak: { ...base.streak, longest: 3 } }).kind).toBe('comeback')
    expect(coachNudge({ ...base, goalMet: true }).kind).toBe('goal')
    expect(coachNudge(base)).toMatchObject({ kind: 'hello', action: 'daily' })
  })
})

describe('recuperar la racha', () => {
  const today = '2026-03-10'
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => addDays(today, -to + i))
  it('se ofrece si se perdió ayer una racha de 3+ días', () => {
    const days = run(2, 6) // 5 días seguidos hasta anteayer
    expect(repairOffer(days, today)).toEqual({ day: addDays(today, -1), streak: 6 })
    // Racha corta, o perdida hace más de un día: no.
    expect(repairOffer(run(2, 3), today)).toBeNull()
    expect(repairOffer(run(3, 7), today)).toBeNull()
    // Ya hubo una recuperación hace poco.
    expect(repairOffer(days, today, [], [addDays(today, -10)])).toBeNull()
  })
  it('el día recuperado no rompe la racha', () => {
    const days = [...run(2, 6), today]
    expect(computeStreak(days, today).current).toBe(1)
    expect(computeStreak(days, today, [], [addDays(today, -1)]).current).toBe(6)
  })
})
