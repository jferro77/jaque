import { describe, expect, it } from 'vitest'
import type { ImportedGame } from './types'
import type { GameReview, MoveReview, Score } from './review'
import { CONVERT_MIN, HOLD_MOVES, convertCardId, holdRating, holdThreshold, keepsAdvantage, findConversions, pendingSpots, scoreFor, spotStatus } from './convert'

/** Partida de `evals.length` medias jugadas; `evals[i]` es la evaluación (desde las blancas) tras la jugada i. */
function game(id: string, userColor: 'white' | 'black', result: ImportedGame['result'], evals: Score[], playedAt = 1): { game: ImportedGame; review: GameReview } {
  const g: ImportedGame = { id, source: 'lichess', playedAt, speed: 'blitz', white: 'yo', black: 'rival', userColor, result, moves: evals.map(() => 'e4') }
  const moves = evals.map((e, i) => ({ ply: i, color: i % 2 ? 'b' : 'w', fenBefore: `fen${i}`, evalAfter: e }) as unknown as MoveReview)
  return { game: g, review: { gameId: id, moves } as unknown as GameReview }
}
const cp = (n: number): Score => ({ cp: n })
const flat = (n: number) => Array.from({ length: n }, () => cp(0))

describe('Remata tu ventaja (NEW-003)', () => {
  it('scoreFor convierte la evaluación de las blancas al punto de vista del usuario', () => {
    expect(scoreFor(cp(250), 'white')).toBe(250)
    expect(scoreFor(cp(250), 'black')).toBe(-250)
    expect(scoreFor({ mate: 3 }, 'white')).toBe(99_997)
    expect(scoreFor({ mate: 3 }, 'black')).toBe(-99_997)
    expect(scoreFor({ mate: -2 }, 'black')).toBe(99_998)
    expect(scoreFor({}, 'white')).toBeNull()
  })

  it('toma la primera posición con ventaja ≥ umbral en una partida perdida, con el usuario al turno', () => {
    // Blancas: tras la jugada 8 (negras) van +350; la 9 es la suya.
    const evals = [...flat(8), cp(100), cp(350), cp(500), cp(450), cp(-200), cp(-900)]
    // Índices: 8 → +100 (tras jugada de blancas), 9 → +350 tras la jugada de negras → la 10 (blancas) es la buena.
    const [s] = findConversions([game('a', 'white', '0-1', evals)])
    expect(s.ply).toBe(10)
    expect(s.fen).toBe('fen10')
    expect(s.score).toBe(350)
    expect(s.side).toBe('white')
    expect(s.result).toBe('loss')
    expect(s.id).toBe(convertCardId('a', 10))
  })

  it('funciona con negras y con mate a favor', () => {
    const evals = [...flat(9), { mate: -4 }, cp(0), cp(0)]
    // Índice 9 (jugada de negras) deja mate en contra de blancas… pero lo que cuenta es antes de la jugada del usuario:
    // tras la 9 juegan blancas, así que sigue sin valer. Añadimos una jugada de blancas que deja mate a favor de negras.
    const e2 = [...flat(10), { mate: -3 }, cp(0), cp(0)]
    const none = findConversions([game('b', 'black', '1/2-1/2', evals)])
    expect(none).toHaveLength(0)
    const [s] = findConversions([game('c', 'black', '1/2-1/2', e2)])
    expect(s.ply).toBe(11)
    expect(s.mate).toBe(3)
    expect(s.result).toBe('draw')
  })

  it('ignora partidas ganadas, sin terminar, ventajas pequeñas y la apertura', () => {
    const big = [...flat(8), cp(400), cp(400), cp(400)]
    expect(findConversions([game('w', 'white', '1-0', big)])).toHaveLength(0)
    expect(findConversions([game('u', 'white', '*', big)])).toHaveLength(0)
    expect(findConversions([game('s', 'white', '0-1', [...flat(8), cp(CONVERT_MIN - 1), cp(CONVERT_MIN - 1), cp(0)])])).toHaveLength(0)
    // Ventaja enorme en la jugada 2 (apertura): no cuenta.
    expect(findConversions([game('o', 'white', '0-1', [cp(0), cp(800), cp(0), cp(0)])])).toHaveLength(0)
  })

  it('ordena de más reciente a más antigua', () => {
    const evals = [...flat(9), cp(400), cp(0)]
    const r = findConversions([game('x', 'white', '0-1', evals, 1), game('y', 'white', '0-1', evals, 5)])
    expect(r.map((s) => s.gameId)).toEqual(['y', 'x'])
  })

  it('estado: nueva sin tarjeta, pendiente si vence, superada si el repaso es futuro', () => {
    const cards = new Map([
      ['convert:a#1', { due: 50 }],
      ['convert:b#1', { due: 500 }],
    ])
    expect(spotStatus({ id: 'convert:z#1' }, cards, 100)).toBe('new')
    expect(spotStatus({ id: 'convert:a#1' }, cards, 100)).toBe('due')
    expect(spotStatus({ id: 'convert:b#1' }, cards, 100)).toBe('done')
    expect(pendingSpots([{ id: 'convert:z#1' }, { id: 'convert:a#1' }, { id: 'convert:b#1' }], cards, 100).map((s) => s.id)).toEqual(['convert:z#1', 'convert:a#1'])
  })
})

describe('Mantén la ventaja (reto corto)', () => {
  it('el margen es de 2,5 peones, con suelo en +2 y tope en +10', () => {
    expect(holdThreshold(300)).toBe(200)
    expect(holdThreshold(600)).toBe(350)
    expect(holdThreshold(99_997)).toBe(750)
  })
  it('keepsAdvantage lee la evaluación desde el rival', () => {
    expect(keepsAdvantage({ cp: -400 }, 600)).toBe(true)
    expect(keepsAdvantage({ cp: -300 }, 600)).toBe(false)
    expect(keepsAdvantage({ mate: -2 }, 300)).toBe(true)
    expect(keepsAdvantage({ mate: 0 }, 300)).toBe(true)
    expect(keepsAdvantage({ mate: 3 }, 300)).toBe(false)
  })
  it('holdRating', () => {
    expect(holdRating(HOLD_MOVES, 0)).toBe('good')
    expect(holdRating(1, 0)).toBe('hard')
    expect(holdRating(2, 1)).toBe('again')
  })
})
