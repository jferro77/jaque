import { describe, expect, it } from 'vitest'
import { guideReplies, mergeReplies, parseGuideGames } from './guideStats.ts'

const GAMES = parseGuideGames(['w e4 e5 d4 exd4', 'b d4 e5 e4 exd4', 'd e4 e5 d4 Nc6', 'w e4 e5 d4', 'w e4 c5'].join('\n'))
const LINE = [['e4', 'e5', 'd4']]

describe('frecuencias de las guías', () => {
  it('suma lo que se jugó en la posición, aunque se llegue por otro orden', () => {
    const r = guideReplies(GAMES, LINE).get('e4 e5 d4')!
    // 1.d4 e5 2.e4 llega a la misma posición; la partida que acaba ahí no cuenta como respuesta.
    expect(r).toMatchObject({ n: 4, moved: 3, white: 2, draws: 1 })
    expect(r.moves).toEqual([{ san: 'exd4', n: 2, white: 1 }, { san: 'Nc6', n: 1, white: 0 }])
  })
  it('repartir las partidas da lo mismo que contarlas juntas', () => {
    const parts = [0, 1].map((p) => guideReplies(GAMES.filter((_, i) => i % 2 === p), LINE))
    expect(mergeReplies(parts).get('e4 e5 d4')).toEqual(guideReplies(GAMES, LINE).get('e4 e5 d4'))
  })
})
