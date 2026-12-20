import { describe, expect, it } from 'vitest'
import {
  nextMission,
  parseSeasonId,
  pickWeeklyTheme,
  seasonId,
  WEEKLY_PUZZLES,
  WEEKLY_THEMES,
  weekIndex,
  weekKey,
  weekStart,
  weeklyComplete,
  weeklyLesson,
  weeklyMissions,
  weeklyPractice,
  type WeeklyActivity,
  type WeeklyState,
} from './weekly'

describe('semana', () => {
  it('empieza el lunes a las 00:00 (local)', () => {
    expect(weekKey(new Date(2026, 11, 20, 23))).toBe('2026-12-14') // domingo → lunes anterior
    expect(weekKey(new Date(2026, 11, 21, 0, 1))).toBe('2026-12-21') // lunes
    expect(weekStart(new Date(2026, 11, 16)).getHours()).toBe(0)
  })
  it('numera las semanas de forma consecutiva', () => {
    expect(weekIndex('2024-01-01')).toBe(0)
    expect(weekIndex('2026-12-21') - weekIndex('2026-12-14')).toBe(1)
  })
})

describe('pickWeeklyTheme', () => {
  const base = { week: '2026-12-14', weaknesses: [], learning: [] }
  it('elige el tema de tu debilidad más grave que esté en el catálogo', () => {
    expect(pickWeeklyTheme({ ...base, weaknesses: [{ themes: ['zzz', 'pin'] }, { themes: ['fork'] }] })).toEqual({ theme: 'pin', why: 'weak' })
  })
  it('sin debilidades, el tema de puzzles con peor acierto', () => {
    const learning = [
      { theme: 'fork', solved: 5, total: 10 },
      { theme: 'skewer', solved: 2, total: 10 },
      { theme: 'mateIn1', solved: 0, total: 10 }, // fuera del catálogo
    ]
    expect(pickWeeklyTheme({ ...base, learning })).toEqual({ theme: 'skewer', why: 'weak' })
  })
  it('no repite el tema de la semana anterior', () => {
    expect(pickWeeklyTheme({ ...base, weaknesses: [{ themes: ['pin', 'fork'] }], prev: 'pin' }).theme).toBe('fork')
  })
  it('sin datos rota por pilares, de forma determinista', () => {
    const weeks = ['2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11']
    const picks = weeks.map((week) => pickWeeklyTheme({ ...base, week }))
    expect(picks.every((p) => p.why === 'rotation')).toBe(true)
    const pillars = picks.map((p) => WEEKLY_THEMES.find((w) => w.theme === p.theme)!.pillar)
    expect(new Set(pillars).size).toBe(5)
    expect(pickWeeklyTheme({ ...base, week: weeks[0] })).toEqual(picks[0])
    // Rotación: el mismo pilar 5 semanas después trae otro tema.
    expect(pickWeeklyTheme({ ...base, week: '2027-01-18' }).theme).not.toBe(picks[0].theme)
  })
})

describe('weeklyLesson y weeklyPractice', () => {
  const cur = [
    { id: 'N1-TAC-05', level: 1, pillar: 'TAC', title: 'A', themes: ['fork'] },
    { id: 'N2-TAC-01', level: 2, pillar: 'TAC', title: 'B', themes: ['fork'] },
    { id: 'N3-TAC-09', level: 3, pillar: 'TAC', title: 'C', themes: ['fork'] },
    { id: 'N2-TAC-03', level: 2, pillar: 'TAC', title: 'D', themes: ['skewer'] },
  ]
  const all = new Set(cur.map((c) => c.id))
  it('prefiere una pendiente del tema a tu nivel', () => {
    expect(weeklyLesson('fork', 2, cur, all, new Set())?.id).toBe('N2-TAC-01')
    expect(weeklyLesson('fork', 2, cur, all, new Set(['N2-TAC-01']))?.id).toBe('N1-TAC-05')
    expect(weeklyLesson('fork', 2, cur, all, new Set(['N2-TAC-01', 'N1-TAC-05']))?.id).toBe('N3-TAC-09')
  })
  it('sin lecciones del tema, una del pilar; sin contenido, ninguna', () => {
    expect(weeklyLesson('pin', 2, cur, all, new Set())?.pillar).toBe('TAC')
    expect(weeklyLesson('fork', 2, cur, new Set(), new Set())).toBeNull()
  })
  it('práctica sin superar del pilar del tema', () => {
    const ps = [
      { id: 'lesson:N1-FIN-01#3', level: 1, pillar: 'FIN', passed: false },
      { id: 'lesson:N1-TAC-01#2', level: 1, pillar: 'TAC', passed: true },
      { id: 'lesson:N2-TAC-01#2', level: 2, pillar: 'TAC', passed: false },
    ]
    expect(weeklyPractice('fork', 2, ps)?.id).toBe('lesson:N2-TAC-01#2')
    expect(weeklyPractice('fork', 1, ps)?.id).toBe('lesson:N1-FIN-01#3')
    expect(weeklyPractice('fork', 1, [])).toBeNull()
  })
})

describe('weeklyMissions', () => {
  const since = new Date(2026, 11, 14).getTime()
  const s: WeeklyState = { week: '2026-12-14', theme: 'pin', why: 'weak', lessonId: 'N2-TAC-02' }
  const empty: WeeklyActivity = {
    since,
    lessons: [],
    lessonThemes: new Map([['N2-MED-01', ['pin']]]),
    attempts: [],
    practiceReviews: [],
    events: [],
    botGames: [],
    convertDue: false,
  }
  it('4 misiones de actividades distintas, sin empezar', () => {
    const ms = weeklyMissions(s, empty)
    expect(ms.map((m) => m.kind)).toEqual(['lesson', 'puzzles', 'practice', 'game'])
    expect(ms[1].total).toBe(WEEKLY_PUZZLES)
    expect(weeklyComplete(ms)).toBe(false)
    expect(nextMission(ms)?.kind).toBe('lesson')
  })
  it('solo cuenta lo hecho desde el lunes', () => {
    const ms = weeklyMissions(s, {
      ...empty,
      lessons: [{ lessonId: 'N2-TAC-02', completedAt: since - 1 }],
      attempts: [{ at: since - 1, themes: ['pin'] }, { at: since + 1, themes: ['pin'] }, { at: since + 2, themes: ['fork'] }],
      botGames: [since - 5],
    })
    expect(ms[0].complete).toBe(false)
    expect(ms[1].done).toBe(1)
    expect(ms[3].complete).toBe(false)
  })
  it('vale cualquier lección del tema, práctica o ventaja rematada, y una partida', () => {
    const ms = weeklyMissions(s, {
      ...empty,
      lessons: [{ lessonId: 'N2-MED-01', completedAt: since + 10 }],
      attempts: Array.from({ length: 20 }, (_, i) => ({ at: since + i, themes: ['pin', 'middlegame'] })),
      events: [{ at: since + 3, source: 'mistake', ref: 'convert:jaque:1#30:ok' }],
      botGames: [since + 100],
    })
    expect(ms.every((m) => m.complete)).toBe(true)
    expect(ms[1].done).toBe(WEEKLY_PUZZLES)
    expect(weeklyComplete(ms)).toBe(true)
    expect(nextMission(ms)).toBeUndefined()
  })
  it('un remate fallido no cuenta; una práctica repasada sí', () => {
    const ko = weeklyMissions(s, { ...empty, events: [{ at: since + 3, source: 'mistake', ref: 'convert:x#1:ko' }] })
    expect(ko[2].complete).toBe(false)
    expect(weeklyMissions(s, { ...empty, practiceReviews: [since + 9] })[2].complete).toBe(true)
  })
  it('sin práctica sugerida, propone rematar si hay ventajas pendientes', () => {
    expect(weeklyMissions(s, { ...empty, convertDue: true })[2].convert).toBe(true)
    expect(weeklyMissions({ ...s, practiceId: 'lesson:N1-FIN-01#3' }, { ...empty, convertDue: true })[2]).toMatchObject({ practiceId: 'lesson:N1-FIN-01#3' })
  })
})

describe('medalla de temporada', () => {
  it('id ida y vuelta', () => {
    expect(parseSeasonId(seasonId('2026-12-14', 'pin'))).toEqual({ week: '2026-12-14', theme: 'pin' })
    expect(parseSeasonId('streak-1')).toBeNull()
  })
})
