import { describe, expect, it } from 'vitest'
import { levelFor, levelsGained, levelStep, tierOf, xpForLevel } from './playerLevel'
import {
  emptyCollection,
  equippedOf,
  ITEMS,
  mergeCollection,
  newlyEarned,
  nextByLevel,
  nextItems,
  owns,
  reviveCollection,
  type CollectStats,
} from './collection'
import { mergeSetting } from './syncSpecs'

const stats = (o: Partial<CollectStats> = {}): CollectStats => ({
  level: 1,
  lessonsCompleted: 0,
  longestStreak: 0,
  puzzlesSolved: 0,
  goalDays: 0,
  achievements: 0,
  freezesUsed: 0,
  openingLines: 0,
  ...o,
})

describe('niveles de jugador', () => {
  it('curva: nivel 2 a 100 XP, cada nivel pide 25 más', () => {
    expect(xpForLevel(1)).toBe(0)
    expect(xpForLevel(2)).toBe(100)
    expect(xpForLevel(3)).toBe(225)
    expect(levelStep(3)).toBe(150)
    expect(xpForLevel(30)).toBe(13050)
  })
  it('levelFor coincide con la curva en los bordes', () => {
    for (let n = 1; n < 60; n++) {
      expect(levelFor(xpForLevel(n)).level).toBe(n)
      if (n > 1) expect(levelFor(xpForLevel(n) - 1).level).toBe(n - 1)
    }
    const l = levelFor(160)
    expect(l).toMatchObject({ level: 2, into: 60, need: 125, nextAt: 225 })
    expect(levelFor(-5).level).toBe(1)
  })
  it('tramos cada 5 niveles y «Leyenda» desde el 31', () => {
    expect(tierOf(1).id).toBe('pawn')
    expect(tierOf(6).id).toBe('knight')
    expect(tierOf(30).id).toBe('king')
    expect(tierOf(99).id).toBe('legend')
  })
  it('niveles ganados entre dos totales', () => {
    expect(levelsGained(90, 99)).toEqual([])
    expect(levelsGained(90, 230)).toEqual([2, 3])
  })
})

describe('desbloqueables', () => {
  it('ids únicos y cada tipo tiene algo de serie', () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length)
    for (const k of ['board', 'pieces', 'coach', 'frame'] as const) expect(ITEMS.some((i) => i.kind === k && !i.need)).toBe(true)
  })
  it('se ganan por hitos y no se vuelven a dar', () => {
    const save = emptyCollection()
    expect(newlyEarned(save, stats())).toEqual([])
    const got = newlyEarned(save, stats({ level: 3 }))
    expect(got.map((i) => i.id)).toEqual(['board:mint', 'pieces:neon'])
    for (const i of got) save.unlocked[i.id] = 1
    expect(newlyEarned(save, stats({ level: 3 }))).toEqual([])
    // Lo guardado se queda aunque la estadística baje (p. ej. otro dispositivo sin sincronizar).
    expect(owns(save, ITEMS.find((i) => i.id === 'board:mint')!, stats())).toBe(true)
  })
  it('lo siguiente, de más cerca a más lejos; siguiente premio por nivel', () => {
    const next = nextItems(emptyCollection(), stats({ level: 1, lessonsCompleted: 4 }))
    expect(next[0].id).toBe('board:marble')
    expect(nextByLevel(1)?.id).toBe('board:mint')
    expect(nextByLevel(12)?.need?.goal).toBe(15)
  })
  it('lo equipado inválido vuelve a lo de serie', () => {
    const s = reviveCollection({ equipped: { board: 'nope', pieces: 'neon' } })
    expect(equippedOf(s, 'board')).toBe('night')
    expect(equippedOf(s, 'pieces')).toBe('neon')
    expect(reviveCollection(null)).toEqual(emptyCollection())
  })
  it('fusión conmutativa: junta lo desbloqueado y gana lo equipado más reciente', () => {
    const a = { unlocked: { 'board:mint': 5, 'pieces:neon': 9 }, equipped: { board: 'mint', pieces: 'classic', coach: 'none', frame: 'none' }, equippedAt: 10 }
    const b = { unlocked: { 'board:mint': 3, 'coach:bow': 4 }, equipped: { board: 'wood', pieces: 'neon', coach: 'bow', frame: 'none' }, equippedAt: 20 }
    const ab = mergeCollection(a, b)
    expect(ab).toEqual(mergeCollection(b, a))
    expect(ab.unlocked).toEqual({ 'board:mint': 3, 'pieces:neon': 9, 'coach:bow': 4 })
    expect(ab.equipped.board).toBe('wood')
    const tie = { ...b, equippedAt: 10 }
    expect(mergeCollection(a, tie)).toEqual(mergeCollection(tie, a))
  })
})

describe('vitrina sincronizada', () => {
  it('mergeSetting fusiona el ajuste «collection» igual en los dos sentidos', () => {
    const a = { key: 'collection', value: { unlocked: { 'board:mint': 5 }, equipped: { board: 'mint' }, equippedAt: 30 }, updatedAt: 30 }
    const b = { key: 'collection', value: { unlocked: { 'frame:silver': 7 }, equipped: { board: 'wood' }, equippedAt: 10 }, updatedAt: 40 }
    const m = mergeSetting(a, b)
    expect(m).toEqual(mergeSetting(b, a))
    expect(m?.updatedAt).toBe(40)
    const v = m?.value as ReturnType<typeof emptyCollection>
    expect(Object.keys(v.unlocked).sort()).toEqual(['board:mint', 'frame:silver'])
    expect(v.equipped.board).toBe('mint')
  })
})
