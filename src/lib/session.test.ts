import { describe, expect, it } from 'vitest'
import {
  bestComboOf,
  bonusFreezeDays,
  chestRef,
  comboBonus,
  COMBO_BONUS_MAX,
  nextCombo,
  sessionAccuracy,
  sessionChest,
  sessionStars,
  SESSION_CHESTS_PER_DAY,
  type ChestInput,
} from './session'
import { computeStreak, MAX_FREEZES } from './streak'
import { addSessionMarks, countsAsPerfect, PERFECT_MIN_EXERCISES, dailyProgress, mergeMarks, missionRef, MISSION_XP, MISSIONS_ALL_XP, pendingRewards, pickDailyMissions, emptyMarks, type MissionContext } from './missions'
import { addDays, XP } from './xp'
import { mergeSetting } from './syncSpecs'

describe('resultado de sesión', () => {
  it('precisión y estrellas como las lecciones del mapa', () => {
    expect(sessionAccuracy({ total: 4, firstTry: 3 })).toBe(0.75)
    expect(sessionAccuracy({ total: 0, firstTry: 0 })).toBe(1)
    expect(sessionStars({ total: 5, firstTry: 5 })).toBe(3)
    expect(sessionStars({ total: 5, firstTry: 3 })).toBe(2)
    expect(sessionStars({ total: 5, firstTry: 2 })).toBe(1)
  })
})

describe('combo', () => {
  it('sube con cada acierto a la primera y vuelve a 0 con un fallo', () => {
    let c = 0
    for (const ok of [true, true, true]) c = nextCombo(c, ok)
    expect(c).toBe(3)
    expect(nextCombo(c, false)).toBe(0)
    expect(bestComboOf([true, true, false, true, true, true, false])).toBe(3)
    expect(bestComboOf([])).toBe(0)
  })
  it('la bonificación empieza en ×3, crece de 3 en 3 y tiene tope', () => {
    expect(comboBonus(0)).toBe(0)
    expect(comboBonus(2)).toBe(0)
    expect(comboBonus(3)).toBe(3)
    expect(comboBonus(4)).toBe(6)
    expect(comboBonus(50)).toBe(COMBO_BONUS_MAX)
  })
})

describe('cofre de fin de sesión', () => {
  const base: ChestInput = { stars: 3, total: 5, chestsToday: 0, freezes: 0, streak: 3, seed: 'x' }
  it('solo con 3 estrellas, ejercicios suficientes y por debajo del tope diario', () => {
    expect(sessionChest(base)).not.toBeNull()
    expect(sessionChest({ ...base, stars: 2 })).toBeNull()
    expect(sessionChest({ ...base, total: 2 })).toBeNull()
    expect(sessionChest({ ...base, chestsToday: SESSION_CHESTS_PER_DAY })).toBeNull()
  })
  it('el contenido es determinista por la semilla', () => {
    for (const seed of ['a', 'b', 'c', 'd']) expect(sessionChest({ ...base, seed })).toEqual(sessionChest({ ...base, seed }))
  })
  it('da XP (10/15/20) o un congelador; nunca congelador sin racha o con el máximo guardado', () => {
    const seeds = Array.from({ length: 60 }, (_, i) => `s${i}`)
    const loots = seeds.map((seed) => sessionChest({ ...base, seed })!)
    expect(loots.some((l) => l.kind === 'freeze')).toBe(true)
    expect(loots.some((l) => l.kind === 'xp')).toBe(true)
    for (const l of loots) if (l.kind === 'xp') expect([10, 15, 20]).toContain(l.xp)
    for (const seed of seeds) {
      expect(sessionChest({ ...base, seed, streak: 0 })!.kind).toBe('xp')
      expect(sessionChest({ ...base, seed, freezes: MAX_FREEZES })!.kind).toBe('xp')
    }
  })
  it('un cofre con congelador suma un congelador a la racha (con el mismo tope)', () => {
    const days = ['2026-01-01', '2026-01-02', '2026-01-03']
    const ev = [{ source: 'chest', ref: chestRef('abc', { kind: 'freeze', xp: 5 }), day: '2026-01-02' }, { source: 'chest', ref: 'chest:1-TAC-1', day: '2026-01-02' }]
    expect(bonusFreezeDays(ev)).toEqual(['2026-01-02'])
    expect(computeStreak(days, '2026-01-03').freezes).toBe(0)
    expect(computeStreak(days, '2026-01-03', bonusFreezeDays(ev)).freezes).toBe(1)
    // Protege un día sin actividad.
    const s = computeStreak([...days, '2026-01-05'], '2026-01-05', ['2026-01-02'])
    expect(s).toMatchObject({ current: 4, frozenDays: ['2026-01-04'] })
    expect(computeStreak(days, '2026-01-03', ['2026-01-01', '2026-01-02', '2026-01-03']).freezes).toBe(MAX_FREEZES)
  })
})

describe('misiones diarias', () => {
  const all: MissionContext = { reviewDue: 10, openingDue: 10, lessonsLeft: true, practices: true }
  it('tres, una de cada grupo, deterministas por día', () => {
    const m = pickDailyMissions('2026-12-20', all)
    expect(m).toHaveLength(3)
    expect(['puzzles', 'lesson', 'practice']).toContain(m[0].kind)
    expect(['combo', 'stars']).toContain(m[1].kind)
    expect(['review', 'openings', 'goal']).toContain(m[2].kind)
    expect(pickDailyMissions('2026-12-20', all)).toEqual(m)
  })
  it('varían entre días', () => {
    const kinds = new Set(Array.from({ length: 30 }, (_, i) => pickDailyMissions(addDays('2026-12-01', i), all).map((d) => d.kind).join()))
    expect(kinds.size).toBeGreaterThan(3)
  })
  it('solo propone lo que se puede hacer hoy', () => {
    const none: MissionContext = { reviewDue: 0, openingDue: 2, lessonsLeft: false, practices: false }
    for (let i = 0; i < 30; i++) {
      const m = pickDailyMissions(addDays('2026-12-01', i), none)
      expect(m[0].kind).toBe('puzzles')
      expect(m[2].kind).toBe('goal')
    }
  })
  it('progreso por eventos y marcas; el XP de misiones no cuenta para el objetivo', () => {
    const day = '2026-12-20'
    const defs = [
      { kind: 'puzzles' as const, total: 5 },
      { kind: 'combo' as const, total: 5 },
      { kind: 'goal' as const, total: 1 },
    ]
    const events = [
      ...Array.from({ length: 4 }, () => ({ source: 'puzzle', amount: XP.puzzleSolved })),
      { source: 'puzzle', amount: XP.puzzleFailed },
      { source: 'daily', amount: XP.daily },
      { source: 'mission', amount: MISSION_XP, ref: missionRef(day, 'puzzles') },
    ]
    const marks = addSessionMarks(addSessionMarks(null, day, { bestCombo: 3, stars: 3, total: 5 }), day, { bestCombo: 6, stars: 2, total: 5 })
    expect(marks).toEqual({ day, bestCombo: 6, perfect: 1 })
    const ms = dailyProgress(day, defs, { events, marks, xpToday: 50 + MISSION_XP, goal: 60 })
    expect(ms.map((m) => [m.done, m.complete, m.claimed])).toEqual([
      [5, true, true],
      [5, true, false],
      [0, false, false],
    ])
    expect(pendingRewards(day, ms, events)).toEqual([{ ref: missionRef(day, 'combo'), xp: MISSION_XP, kind: 'combo' }])
    const done = ms.map((m) => ({ ...m, complete: true }))
    expect(pendingRewards(day, done, events).map((r) => r.kind)).toEqual(['combo', 'goal', 'all'])
    expect(pendingRewards(day, done, [...events, { source: 'mission', ref: missionRef(day, 'all') }]).some((r) => r.kind === 'all')).toBe(false)
    expect(MISSIONS_ALL_XP).toBeGreaterThan(0)
  })
  it('marcas de otro día empiezan de cero; al sincronizar se queda el máximo', () => {
    expect(addSessionMarks({ day: '2026-12-19', bestCombo: 9, perfect: 3 }, '2026-12-20', { bestCombo: 2, stars: 1, total: 4 })).toEqual({ day: '2026-12-20', bestCombo: 2, perfect: 0 })
    expect(mergeMarks({ day: '2026-12-20', bestCombo: 2, perfect: 1 }, { day: '2026-12-20', bestCombo: 5, perfect: 0 })).toEqual({ day: '2026-12-20', bestCombo: 5, perfect: 1 })
    expect(mergeMarks(emptyMarks('2026-12-19'), emptyMarks('2026-12-20')).day).toBe('2026-12-20')
  })
  it('F9: la misión de 3 estrellas pide al menos 3 ejercicios y cada sesión cuenta una vez', () => {
    const day = '2026-12-21'
    // Una sesión de un solo ejercicio (puzzle del día) o de dos no cuenta.
    expect(addSessionMarks(null, day, { bestCombo: 1, stars: 3, total: 1, id: 'a' }).perfect).toBe(0)
    expect(addSessionMarks(null, day, { bestCombo: 2, stars: 3, total: 2, id: 'b' }).perfect).toBe(0)
    const m = addSessionMarks(null, day, { bestCombo: 3, stars: 3, total: PERFECT_MIN_EXERCISES, id: 'c' })
    expect(m.perfect).toBe(1)
    // La misma sesión otra vez (la pantalla de fin se vuelve a montar) no suma.
    expect(addSessionMarks(m, day, { bestCombo: 3, stars: 3, total: 3, id: 'c' })).toBe(m)
    expect(countsAsPerfect({ stars: 2, total: 10 })).toBe(false)
    // Al sincronizar se unen los ids.
    expect(mergeMarks({ ...m, sessions: ['c'] }, { day, bestCombo: 0, perfect: 0, sessions: ['d'] }).sessions).toEqual(['c', 'd'])
  })
})

describe('sincronización de misiones y marcas', () => {
  it('dayMarks: máximo del mismo día', () => {
    const r = mergeSetting({ key: 'dayMarks', value: { day: 'd', bestCombo: 4, perfect: 0 }, updatedAt: 1 }, { key: 'dayMarks', value: { day: 'd', bestCombo: 2, perfect: 2 }, updatedAt: 2 })
    expect(r?.value).toEqual({ day: 'd', bestCombo: 4, perfect: 2 })
  })
  it('dailyMissions: del mismo día, las elegidas primero', () => {
    const a = { key: 'dailyMissions', value: { day: 'd', defs: [], at: 5 }, updatedAt: 9 }
    const b = { key: 'dailyMissions', value: { day: 'd', defs: [], at: 3 }, updatedAt: 1 }
    expect(mergeSetting(a, b)).toBe(b)
    expect(mergeSetting(b, a)).toBe(b)
  })
})
