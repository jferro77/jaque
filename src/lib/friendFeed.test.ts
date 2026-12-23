import { describe, expect, it } from 'vitest'
import { feedOf, groupFeed, newsOf, type FriendBrilliant } from './friendFeed'

const FEN = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'
const NOW = Date.parse('2026-12-23T12:00:00Z')
const row = (user_id: string, key: string, day: string, over: Partial<FriendBrilliant> = {}): FriendBrilliant => ({ user_id, key, fen: FEN, uci: 'a1a8', game: 'g', ply: 6, played_at: `${day}T10:00:00Z`, created_at: `${day}T11:00:00Z`, ...over })
const cards = [
  { user_id: 'me', name: 'Yo' },
  { user_id: 'a', name: 'Ana' },
  { user_id: 'b', name: 'Bea' },
]

describe('tablón de amigos', () => {
  it('ordena por fecha y calcula la jugada; fuera lo ilegal, lo corrupto y los desconocidos', () => {
    const rows = [row('a', '1', '2026-12-20'), row('b', '2', '2026-12-22'), row('a', '3', '2026-12-21', { uci: 'a1b8' }), row('a', '4', '2026-12-21', { fen: 'basura' }), row('z', '5', '2026-12-21')]
    expect(feedOf(rows, cards, 'me').map((i) => [i.name, i.san])).toEqual([
      ['Bea', 'Ra8#'],
      ['Ana', 'Ra8#'],
    ])
  })
  it('cada brillante es una tarjeta, con su rival si se sabe', () => {
    const items = feedOf([row('a', '1', '2026-12-22'), row('a', '2', '2026-12-22', { game: 'h' })], cards, 'me', new Map([['a:g', 'rival']]))
    expect(groupFeed(items).map((g) => g.items.map((i) => i.kind === 'brilliant' && i.rival))).toEqual([['rival'], [undefined]])
  })
  it('avisa solo de lo reciente y de los demás, en un único aviso', () => {
    const news = (...rows: FriendBrilliant[]) => newsOf(feedOf(rows, cards, 'me'), NOW)
    expect(news(row('a', '1', '2026-11-01'), row('me', '2', '2026-12-23'))).toBeNull()
    expect(news(row('a', '1', '2026-12-22'), row('a', '2', '2026-12-21'))).toMatchObject({ one: { name: 'Ana' }, count: 2 })
    expect(news(row('a', '1', '2026-12-22'), row('b', '2', '2026-12-21'))).toMatchObject({ one: null, count: 2 })
  })
})
