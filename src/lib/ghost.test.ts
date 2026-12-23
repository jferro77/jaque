import { describe, expect, it } from 'vitest'
import { ghostRace, tally, weekStart } from './ghost'
import { aliasProblem, groupGoal, newFriendCode, parseFriendCode, weekBoard, type FriendCard } from './friends'
import type { XpEvent, XpSource } from './xp'

let n = 0
const ev = (day: string, amount: number, source: XpSource = 'puzzle'): XpEvent => ({ id: String(n++), at: 0, day, source, amount })

describe('fantasma de tu semana pasada', () => {
  it('la semana empieza el lunes', () => {
    expect(weekStart('2026-12-20')).toBe('2026-12-14') // domingo
    expect(weekStart('2026-12-14')).toBe('2026-12-14') // lunes
    expect(weekStart('2026-12-16')).toBe('2026-12-14')
  })
  it('suma XP, días, puzzles resueltos y lecciones del tramo', () => {
    const t = tally([ev('2026-12-14', 8), ev('2026-12-14', 2), ev('2026-12-15', 20, 'lesson'), ev('2026-12-22', 50)], '2026-12-14', '2026-12-20')
    expect(t).toEqual({ xp: 30, days: 2, puzzles: 1, lessons: 1 })
  })
  it('compara con la semana pasada a estas alturas', () => {
    // Hoy miércoles 16; la semana pasada: lunes 7 (40), miércoles 9 (30), viernes 11 (100).
    const events = [ev('2026-12-07', 40), ev('2026-12-09', 30), ev('2026-12-11', 100), ev('2026-12-14', 50)]
    const r = ghostRace(events, '2026-12-16')
    expect(r.ghost.xp).toBe(70)
    expect(r.ghostWeek.xp).toBe(170)
    expect(r.you.xp).toBe(50)
    expect(r).toMatchObject({ behind: 20, ahead: 0, daysLeft: 4, beatWeek: false, noGhost: false })
    const r2 = ghostRace([...events, ev('2026-12-16', 130)], '2026-12-16')
    expect(r2).toMatchObject({ ahead: 110, beatWeek: true })
    expect(ghostRace([ev('2026-12-14', 5)], '2026-12-20')).toMatchObject({ noGhost: true, daysLeft: 0 })
  })
})

const card = (user_id: string, name: string, xp: number, week = '2026-12-14', days = 1): FriendCard => ({
  user_id,
  code: 'ABCDEF',
  name,
  week,
  xp,
  days,
  lessons: 0,
  puzzles: 0,
  level: 1,
  frame: 'none',
  share_games: false,
  share_since: null,
  elo: null,
  brilliants: 0,
})

describe('amigos', () => {
  it('códigos de 6 caracteres sin letras que se confunden', () => {
    const c = newFriendCode()
    expect(parseFriendCode(c)).toBe(c)
    expect(parseFriendCode(' abc-def ')).toBe('ABCDEF')
    expect(parseFriendCode('ABCDE0')).toBeNull()
    expect(parseFriendCode('ABC')).toBeNull()
  })
  it('alias de 2 a 24 caracteres', () => {
    expect(aliasProblem(' a ')).toBe('short')
    expect(aliasProblem('x'.repeat(25))).toBe('long')
    expect(aliasProblem('Ana')).toBeNull()
  })
  it('clasificación de la semana: las tarjetas viejas cuentan 0 y los empates comparten puesto', () => {
    const rows = weekBoard([card('a', 'Ana', 120), card('b', 'Bea', 300, '2026-12-07'), card('me', 'Yo', 120), card('c', 'Cris', 200)], 'me', '2026-12-14')
    expect(rows.map((r) => [r.card.name, r.xp, r.rank])).toEqual([
      ['Cris', 200, 1],
      ['Ana', 120, 2],
      ['Yo', 120, 2],
      ['Bea', 0, 4],
    ])
    expect(rows.find((r) => r.me)?.card.name).toBe('Yo')
    expect(groupGoal(rows)).toEqual({ total: 440, goal: 1200, progress: 440 / 1200 })
  })
})
