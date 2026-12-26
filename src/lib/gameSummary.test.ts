import { describe, expect, it } from 'vitest'
import { summarizeGame } from './gameSummary'
import type { GameReview, MoveClass, MoveReview, Phase } from './review'
import type { ImportedGame } from './types'

const game: ImportedGame = { id: 'g', source: 'lichess', playedAt: 0, speed: 'blitz', white: 'yo', black: 'rival', userColor: 'white', result: '1-0', moves: [] }

function mv(ply: number, cls: MoveClass, wpBefore: number, wpAfter: number, wpWhite: number, phase: Phase = 'middlegame', accuracy = 90, gap?: number): MoveReview {
  return { ply, san: ply % 2 ? 'Nf6' : 'Nf3', uci: '', color: ply % 2 ? 'b' : 'w', fenBefore: `8/8/8/8/8/8/8/8 ${ply % 2 ? 'b' : 'w'} - - 0 ${Math.floor(ply / 2) + 1}`, cls, wpBefore, wpAfter, wpWhite, evalAfter: {}, accuracy, bestUci: null, bestPv: [], replyPv: [], phase, allowed: [], missed: [], gap } as MoveReview
}

function review(moves: MoveReview[], acc = 85): GameReview {
  const s = { accuracy: acc, performance: 1500, counts: {} as Record<MoveClass, number> }
  return { gameId: 'g', version: 1, depth: 12, moves, white: s, black: { ...s, accuracy: 60 }, keyMoments: [], analyzedAt: 0 }
}

describe('summarizeGame', () => {
  const moves = [
    mv(0, 'book', 0.5, 0.5, 0.5, 'opening', 100),
    mv(1, 'good', 0.5, 0.5, 0.5, 'opening'),
    mv(2, 'brilliant', 0.55, 0.55, 0.55),
    mv(3, 'blunder', 0.45, 0.1, 0.9),
    mv(4, 'mistake', 0.9, 0.7, 0.7),
    mv(5, 'good', 0.3, 0.3, 0.7),
  ]

  it('titular según precisión y resultado', () => {
    expect(summarizeGame(game, review(moves, 92)).headline).toBe('¡Partidaza! y victoria')
    expect(summarizeGame(game, review(moves, 55)).headline).toBe('Victoria con apuros')
    expect(summarizeGame({ ...game, result: '0-1' }, review(moves, 80)).headline).toBe('Buena partida aunque se perdió')
  })

  it('tres momentos distintos y ordenados: mejor, giro y peor', () => {
    const s = summarizeGame(game, review(moves), (x) => x.replace('N', 'C'))
    expect(s.moments.map((m) => [m.kind, m.ply])).toEqual([
      ['best', 2],
      ['turn', 3],
      ['worst', 4],
    ])
    expect(s.moments[0].text).toContain('2. Cf3')
    expect(s.moments[1].text).toContain('Tu rival falló')
    expect(s.moments[2].text).toContain('20 %')
  })

  it('sin jugadas que destaquen no inventa momentos', () => {
    const quiet = [mv(0, 'good', 0.5, 0.5, 0.5), mv(1, 'good', 0.5, 0.5, 0.5), mv(2, 'good', 0.5, 0.48, 0.48)]
    const s = summarizeGame(game, review(quiet))
    expect(s.moments).toEqual([])
    expect(s.sentences.at(-1)).toContain('Sin errores graves')
  })
})
