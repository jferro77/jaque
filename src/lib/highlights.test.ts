import { describe, expect, it } from 'vitest'
import { gameMerit, gameStats, MIN_OWN_MOVES, outcomeOf, periodSummary, type GameItem } from './highlights'
import type { GameReview, MoveClass, MoveReview, PlayerSummary } from './review'
import type { ImportedGame } from './types'

const NOW = Date.parse('2026-12-11T12:00:00Z')
const DAY = 86_400_000

function game(id: string, daysAgo: number, result: ImportedGame['result'], oppRating = 1500): ImportedGame {
  return { id, source: 'lichess', playedAt: NOW - daysAgo * DAY, speed: 'blitz', white: 'yo', black: 'rival', blackRating: oppRating, userColor: 'white', result, moves: [] }
}
function side(accuracy: number, brilliant = 0, performance = 1500): PlayerSummary {
  const counts = { brilliant } as Record<MoveClass, number>
  return { accuracy, performance, counts }
}
/** Jugadas de la partida: `n` tuyas (blancas) fuera de teoría, con la evaluación de `wp` (desde las blancas). */
function moves(n: number, opts: { book?: number; wp?: (i: number) => number; cls?: (i: number) => MoveClass } = {}): MoveReview[] {
  const out: MoveReview[] = []
  const total = n + (opts.book ?? 0)
  for (let i = 0; i < total * 2; i++) {
    const own = i % 2 === 0
    const k = Math.floor(i / 2)
    const book = k < (opts.book ?? 0)
    const wpWhite = opts.wp?.(i) ?? 0.55
    out.push({ ply: i, color: own ? 'w' : 'b', cls: book ? 'book' : own ? (opts.cls?.(k) ?? 'good') : 'good', wpWhite, wpBefore: own ? wpWhite : 1 - wpWhite } as MoveReview)
  }
  return out
}
function item(g: ImportedGame, mine?: PlayerSummary, mv: MoveReview[] = moves(25)): GameItem {
  return { game: g, review: mine ? ({ gameId: g.id, white: mine, black: side(50), moves: mv } as GameReview) : undefined }
}

const items: GameItem[] = [
  item(game('a', 1, '1-0', 1400), side(92, 0, 1800)),
  item(game('b', 3, '0-1'), side(70, 2, 1200)),
  item(game('c', 20, '1-0', 1900), side(85, 1, 1600)),
  item(game('d', 200, '1-0', 2100), side(97, 3, 2200)),
  item(game('e', 2, '1/2-1/2')),
]

describe('periodSummary', () => {
  it('semana: solo las de los últimos 7 días', () => {
    const s = periodSummary(items, 'week', NOW)
    expect([s.games, s.wins, s.draws, s.losses, s.analyzed]).toEqual([3, 1, 1, 1, 2])
    expect(s.accuracy).toBe(81)
    expect(s.bestAccuracy?.item.game.id).toBe('a')
    expect(s.mostBrilliants?.item.game.id).toBe('b')
    expect(s.bestPerformance?.item.game.id).toBe('a')
    expect(s.bestWin?.item.game.id).toBe('a')
  })

  it('mes y siempre amplían el periodo', () => {
    expect(periodSummary(items, 'month', NOW).bestWin?.value).toBe(1900)
    const all = periodSummary(items, 'all', NOW)
    expect(all.bestAccuracy?.item.game.id).toBe('d')
    expect(all.mostBrilliants?.value).toBe(3)
  })

  it('sin brillantes no hay «más brillantes»; racha de victorias', () => {
    const s = periodSummary([item(game('x', 1, '1-0'), side(80)), item(game('y', 2, '1-0'), side(80))], 'week', NOW)
    expect(s.mostBrilliants).toBeUndefined()
    expect(s.winStreak).toBe(2)
  })

  it('resultado desde el punto de vista del jugador', () => {
    expect(outcomeOf({ ...game('z', 0, '0-1'), userColor: 'black' })).toBe('win')
    expect(outcomeOf(game('z', 0, '*'))).toBe('unknown')
  })
})

describe('gameStats', () => {
  it('estadísticas para los logros', () => {
    const won = { ...game('w', 1, '1-0', 1800), whiteRating: 1500 }
    expect(gameStats([item(won, side(91.7, 2)), item(game('l', 1, '0-1', 2000), side(60, 1)), item(game('n', 1, '1-0'))])).toMatchObject({
      gamesAnalyzed: 2,
      bestGameAccuracy: 91,
      brilliantsTotal: 3,
      bestUpset: 300,
    })
  })
})

describe('M-17 y «Tu mejor partida»', () => {
  it('«Mejor precisión» pide el mínimo de jugadas propias fuera de teoría', () => {
    const short = item(game('corta', 1, '1-0'), side(100), moves(3, { book: 3 }))
    const real = item(game('real', 2, '1-0'), side(88), moves(MIN_OWN_MOVES))
    const s = periodSummary([short, real], 'week', NOW)
    expect(s.bestAccuracy?.item.game.id).toBe('real')
    expect(s.bestGame?.item.game.id).toBe('real')
    expect(gameMerit(short.game, short.review!)).toBeNull()
    // Tampoco cuenta para el logro de precisión.
    expect(gameStats([short]).bestGameAccuracy).toBe(0)
  })

  it('premia remontar contra un rival fuerte frente a ganar fácil a uno flojo', () => {
    const easy = item({ ...game('facil', 1, '1-0', 1200), whiteRating: 1600 }, side(95), moves(22))
    // Posición peor a mitad de partida (wp 0,2) que acaba en victoria, con muchos vaivenes.
    const swing = (i: number) => (i < 20 ? 0.5 : i < 40 ? 0.2 + (i % 3) * 0.05 : 0.9)
    const hard = item({ ...game('remontada', 2, '1-0', 1900), whiteRating: 1600 }, side(84), moves(42, { wp: swing }))
    const s = periodSummary([easy, hard], 'week', NOW)
    expect(s.bestGame?.item.game.id).toBe('remontada')
    expect(s.bestGame?.why).toBe('42 jugadas, remontaste una posición peor contra un 1900')
    expect(s.bestAccuracy?.item.game.id).toBe('facil')
  })

  it('los errores en momentos críticos restan', () => {
    const clean = gameMerit(game('a', 1, '1-0', 1500), { white: side(85), black: side(50), moves: moves(30) } as GameReview)!
    const errs = gameMerit(game('b', 1, '1-0', 1500), {
      white: side(85),
      black: side(50),
      moves: moves(30, { cls: (k) => (k % 10 === 5 ? 'blunder' : 'good') }),
    } as GameReview)!
    expect(clean.score).toBeGreaterThan(errs.score)
    expect(clean.why).toBe('30 jugadas, sin errores en los momentos clave contra un 1500')
  })
})
