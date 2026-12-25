import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, almostThere, newlyUnlocked, progress, unlocked, type GamiStats } from './achievements.ts'
import { dailyPuzzlePick, tierForLevel } from './dailyPuzzle.ts'
import { EMPTY_GAME_FEATS } from './gameFeats.ts'
import { NO_STUDY, studyFeats } from './studyFeats.ts'
import { DEFAULT_REMINDERS, planReminders } from './reminders.ts'
import { answer, bestScores, currentIndex, end, isOver, skip, startRating, startRun, targetRating, timeLeft } from './rush.ts'
import { computeStreak, MAX_FREEZES } from './streak.ts'
import { addDays, backfillEvents, dayKey, makeXpEvent, xpSummary } from './xp.ts'

const range = (from: string, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i))

describe('xp', () => {
  it('días locales y aritmética de calendario', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
  })

  it('resumen de XP y objetivo diario', () => {
    const now = new Date(2026, 5, 10, 12)
    const ev = [
      makeXpEvent('puzzle', 30, 'a', now),
      makeXpEvent('lesson', 25, 'b', now),
      makeXpEvent('puzzle', 60, 'c', new Date(2026, 5, 8, 12)),
      makeXpEvent('puzzle', 10, 'd', new Date(2026, 4, 1, 12)),
    ]
    const s = xpSummary(ev, 50, '2026-06-10')
    expect(s).toMatchObject({ total: 125, today: 55, week: 115, goalMet: true, goalDays: 2 })
    expect(makeXpEvent('puzzle', -3).amount).toBe(0)
  })

  it('convierte la actividad previa en XP con ids deterministas', () => {
    const at = new Date(2026, 1, 3, 9).getTime()
    const ev = backfillEvents(
      [{ puzzleId: 'x', solved: true, at }, { puzzleId: 'y', solved: false, at: at + 1 }],
      [{ lessonId: 'N1-TAC-01', completedAt: at }, { lessonId: 'N1-TAC-02' }],
    )
    expect(ev.map((e) => [e.id, e.amount, e.day])).toEqual([
      [`bf:p:${at}:x`, 8, '2026-02-03'],
      [`bf:p:${at + 1}:y`, 2, '2026-02-03'],
      ['bf:l:N1-TAC-01', 20, '2026-02-03'],
    ])
  })
})

describe('racha', () => {
  it('cuenta días seguidos y hoy sin actividad está en riesgo', () => {
    const s = computeStreak(range('2026-01-01', 5), '2026-01-06')
    expect(s).toMatchObject({ current: 5, longest: 5, activeToday: false, atRisk: true })
    expect(computeStreak(range('2026-01-01', 6), '2026-01-06')).toMatchObject({ current: 6, activeToday: true, atRisk: false })
  })

  it('un día sin actividad y sin congeladores la rompe', () => {
    const days = [...range('2026-01-01', 3), ...range('2026-01-05', 2)]
    const s = computeStreak(days, '2026-01-06')
    expect(s.current).toBe(2) // 05 y 06 (hoy)
    expect(s.longest).toBe(3)
    expect(s.brokenDays).toEqual(['2026-01-04'])
  })

  it('se gana un congelador cada 7 días y se gasta solo al fallar un día', () => {
    const days = [...range('2026-01-01', 7), ...range('2026-01-09', 3)]
    const s = computeStreak(days, '2026-01-11')
    expect(s.frozenDays).toEqual(['2026-01-08'])
    expect(s.current).toBe(10)
    expect(s.freezes).toBe(0)
  })

  it('como mucho MAX_FREEZES congeladores', () => {
    const s = computeStreak(range('2026-01-01', 50), '2026-02-19')
    expect(s.freezes).toBe(MAX_FREEZES)
    expect(s.current).toBe(50)
  })

  it('sin actividad: todo a cero', () => {
    expect(computeStreak([], '2026-01-01')).toMatchObject({ current: 0, longest: 0, atRisk: false })
  })
})

describe('contrarreloj y sin fallos', () => {
  it('tres fallos terminan la contrarreloj; la dificultad sube', () => {
    let s = startRun('rush3', 0)
    expect(targetRating('rush3', 0)).toBeLessThan(targetRating('rush3', 10))
    s = answer(s, true, 1000)
    s = answer(s, false, 2000)
    s = answer(s, false, 3000)
    expect(isOver(s, 3000)).toBe(false)
    s = answer(s, false, 4000)
    expect(isOver(s, 4000)).toBe(true)
    expect(s.score).toBe(1)
    expect(s.endedAt).toBe(4000)
  })

  it('el reloj acaba la partida y lo que llega tarde no cuenta', () => {
    let s = startRun('rush3', 0)
    expect(timeLeft(s, 60_000)).toBe(120_000)
    s = answer(s, true, 181_000)
    expect(s.score).toBe(0)
    expect(s.endedAt).toBe(180_000)
  })

  it('sin fallos: un error acaba, se puede saltar una vez', () => {
    let s = startRun('streak', 0)
    s = answer(s, true, 1)
    s = skip(s, 2)
    expect(currentIndex(s)).toBe(2)
    expect(skip(s, 3).results.length).toBe(2)
    s = answer(s, false, 4)
    expect(isOver(s, 4)).toBe(true)
    expect(timeLeft(s, 4)).toBeNull()
    expect(end(startRun('survival', 0), 50).endedAt).toBe(50)
  })

  it('mejores puntuaciones por modo', () => {
    const b = bestScores([
      { id: '1', mode: 'rush3', score: 12, mistakes: 3, at: 1, durationMs: 1 },
      { id: '2', mode: 'rush3', score: 9, mistakes: 3, at: 2, durationMs: 1 },
      { id: '3', mode: 'streak', score: 4, mistakes: 1, at: 3, durationMs: 1 },
    ])
    expect(b).toEqual({ rush3: 12, rush5: 0, survival: 0, streak: 4 })
  })
})

describe('puzzle del día', () => {
  const bands = [
    { min: 400, file: 'r0400.json', count: 100 },
    { min: 1000, file: 'r1000.json', count: 50 },
    { min: 1400, file: 'r1400.json', count: 70 },
    { min: 2200, file: 'r2200.json', count: 10 },
  ]
  it('es determinista, de dificultad media y varía con los días', () => {
    const a = dailyPuzzlePick('2026-03-01', bands)!
    expect(dailyPuzzlePick('2026-03-01', bands)).toEqual(a)
    expect(['r1000.json', 'r1400.json']).toContain(a.file)
    const picks = new Set(range('2026-03-01', 20).map((d) => JSON.stringify(dailyPuzzlePick(d, bands))))
    expect(picks.size).toBeGreaterThan(10)
    for (const d of range('2026-03-01', 50)) {
      const p = dailyPuzzlePick(d, bands)!
      expect(p.index).toBeLessThan(bands.find((b) => b.file === p.file)!.count)
    }
    expect(dailyPuzzlePick('2026-03-01', [])).toBeNull()
  })
  it('M-12: la franja depende del nivel', () => {
    expect(tierForLevel(1)).toBe('easy')
    expect(tierForLevel(3)).toBe('medium')
    expect(tierForLevel(5)).toBe('hard')
    for (const d of range('2026-03-01', 20)) {
      expect(dailyPuzzlePick(d, bands, 'easy')!.file).toBe('r1000.json')
      expect(dailyPuzzlePick(d, bands, 'medium')!.file).toBe('r1400.json')
      expect(dailyPuzzlePick(d, bands, 'hard')!.file).toBe('r2200.json')
    }
  })
})

describe('M-12: retos según tu rating', () => {
  it('empiezan en tu rating − 400, nunca por debajo del mínimo del modo', () => {
    expect(startRating('rush3')).toBe(500)
    expect(startRating('rush3', 1800)).toBe(1400)
    expect(startRating('rush3', 700)).toBe(500)
    expect(startRating('streak', 900)).toBe(600)
    expect(targetRating('rush3', 2, 1800)).toBe(1480)
  })
})

describe('logros', () => {
  const zero: GamiStats = {
    totalXp: 0, longestStreak: 0, puzzlesSolved: 0, lessonsCompleted: 0, dailyPuzzles: 0, goalDays: 0, openingLines: 0,
    mistakesFixed: 0, bestRush: 0, bestSurvival: 0, bestStreakRun: 0, puzzleRating: 0, freezesUsed: 0,
    gamesAnalyzed: 0, bestGameAccuracy: 0, brilliantsTotal: 0, bestUpset: 0,
    ...EMPTY_GAME_FEATS, ...studyFeats(NO_STUDY),
  }
  it('ids únicos y desbloqueo por umbral', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length)
    expect(unlocked(zero).size).toBe(0)
    const s = { ...zero, longestStreak: 7, puzzlesSolved: 1 }
    expect([...unlocked(s)].sort()).toEqual(['puzzles-1', 'streak-1', 'streak-2'])
    expect(newlyUnlocked(s, ['streak-1']).map((a) => a.id)).toEqual(['streak-2', 'puzzles-1'])
    expect(progress(ACHIEVEMENTS.find((a) => a.id === 'streak-3')!, s)).toBeCloseTo(7 / 30)
  })
  it('«casi lo tienes»: lo más avanzado sin conseguir, desde la mitad', () => {
    const s = { ...zero, longestStreak: 6, totalXp: 60 }
    expect(almostThere(s, []).map((a) => a.id)).toEqual(['streak-2', 'xp-1'])
    expect(almostThere(s, ['streak-2']).map((a) => a.id)).toEqual(['xp-1'])
    expect(almostThere(zero, [])).toEqual([])
  })
})

describe('recordatorios', () => {
  const on = { ...DEFAULT_REMINDERS, enabled: true }
  const state = { activeToday: false, dailyDoneToday: false, streak: 4, freezes: 0, due: 3 }

  it('desactivados: nada', () => {
    expect(planReminders(new Date(2026, 0, 1, 8), DEFAULT_REMINDERS, state)).toEqual([])
  })

  it('hoy: solo lo que falta y aún no ha pasado', () => {
    const r = planReminders(new Date(2026, 0, 1, 10), on, state, 1)
    expect(r.map((x) => x.kind)).toEqual(['reviews', 'streak'])
    expect(r[1].title).toContain('4 días')
    expect(r[0].body).toContain('3 repasos')
    const done = planReminders(new Date(2026, 0, 1, 8), on, { ...state, activeToday: true, dailyDoneToday: true, due: 0 }, 1)
    expect(done).toEqual([])
  })

  it('varios días con ids únicos y ordenados', () => {
    const r = planReminders(new Date(2026, 0, 1, 8), on, state, 7)
    // 7 días × (diario + racha) + repasos de hoy y mañana
    expect(r.length).toBe(16)
    expect(new Set(r.map((x) => x.id)).size).toBe(r.length)
    expect(r.every((x, i) => i === 0 || x.at >= r[i - 1].at)).toBe(true)
    expect(r.find((x) => x.kind === 'streak' && new Date(x.at).getDate() === 2)!.title).toContain('5 días')
  })
})
