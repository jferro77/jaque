import { describe, expect, it } from 'vitest'
import { eloFeat, levelFeats } from './friendFeats'
import { featsOf, groupFeed, newsOf, type FriendFeat } from './friendFeed'

const cards = [
  { user_id: 'me', name: 'Yo' },
  { user_id: 'a', name: 'Ana' },
]
const feat = (user_id: string, kind: FriendFeat['kind'], value: string, at: string): FriendFeat => ({ user_id, kind, value, at, created_at: at })

describe('logros en el tablón', () => {
  it('niveles: fecha en la que se llegó, sin lo anterior a `since`', () => {
    // Nivel 2 a los 100 XP, 3 a los 225, 4 a los 375.
    const events = [{ at: 30, amount: 200 }, { at: 10, amount: 90 }, { at: 20, amount: 20 }, { at: 40, amount: 70 }]
    expect(levelFeats(events, 0).map((f) => [f.value, f.at])).toEqual([['2', 20], ['3', 30], ['4', 40]])
    expect(levelFeats(events, 25).map((f) => f.value)).toEqual(['3', '4'])
  })
  it('Elo: cada 50 puntos y solo si supera lo ya anunciado', () => {
    expect(eloFeat(1249, [], 1)).toMatchObject({ value: '1200' })
    expect(eloFeat(1249, [1200], 1)).toBeNull()
    expect(eloFeat(1180, [1200, 1100], 1)).toBeNull()
    expect(eloFeat(1251, [1200], 1)).toMatchObject({ value: '1250' })
  })
  it('agrupa por persona, día y tipo; de Elo y nivel queda lo más alto; fuera lo desconocido', () => {
    const items = featsOf(
      [
        feat('a', 'level', '5', '2026-12-22T10:00:00Z'),
        feat('a', 'level', '6', '2026-12-22T11:00:00Z'),
        feat('a', 'achievement', 'puzzles-1', '2026-12-22T11:00:00Z'),
        feat('a', 'achievement', 'streak-1', '2026-12-22T10:30:00Z'),
        feat('me', 'elo', '1250', '2026-12-22T09:00:00Z'),
        feat('a', 'achievement', 'inventado', '2026-12-22T11:00:00Z'),
        feat('a', 'elo', 'NaN', '2026-12-22T11:00:00Z'),
        feat('z', 'elo', '1300', '2026-12-22T11:00:00Z'),
      ],
      cards,
      'me',
    )
    expect(groupFeed(items).map((g) => [g.name, g.kind, g.items.map((i) => i.kind !== 'brilliant' && i.value)])).toEqual([
      ['Ana', 'level', ['6']],
      ['Ana', 'achievement', ['puzzles-1', 'streak-1']],
      ['Yo', 'elo', ['1250']],
    ])
    expect(newsOf(items, Date.parse('2026-12-23T00:00:00Z'))).toMatchObject({ one: { name: 'Ana' }, count: 3, brilliants: false })
  })
})
