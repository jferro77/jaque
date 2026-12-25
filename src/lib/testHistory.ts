import type { GameReview, MoveClass, MoveReview } from './review.ts'
import type { ImportedGame } from './types.ts'

/**
 * Historial inventado para los tests: alguien de unos 1500, con las frecuencias medidas en 2.500 partidas evaluadas de
 * Lichess de 1400–1650 (por victoria: 5 % sin errores, 11 % remontadas, 5,5 % finales igualados; mates, 27 %).
 */
function random(seed: number) {
  let s = seed * 7919
  return () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

export function fakeGames(n: number, seed = 1): { game: ImportedGame; review: GameReview }[] {
  const rnd = random(seed)
  return Array.from({ length: n }, (_, i) => {
    const win = rnd() < 0.5
    const own = 20 + Math.floor(rnd() * 25)
    const comeback = win && rnd() < 0.11
    const endgame = rnd() < 0.12
    const mate = win && rnd() < 0.27
    const r = rnd()
    const last = !mate ? 'Kg1' : r < 0.66 ? 'Qh7#' : r < 0.92 ? 'Rd8#' : r < 0.95 ? 'Nf7#' : r < 0.98 ? 'Bb5#' : 'g4#'
    const moves = Array.from({ length: own * 2 - 1 }, (_, ply): MoveReview => {
      const x = rnd()
      const cls: MoveClass = ply < 6 ? 'book' : x < 0.09 ? 'mistake' : x < 0.19 ? 'inaccuracy' : x < 0.197 ? 'brilliant' : 'good'
      const end = win ? 0.95 : 0.05
      const wpWhite = comeback && ply === 21 ? 0.06 : ply > own * 1.6 ? end : 0.5
      return {
        ply, color: ply % 2 ? 'b' : 'w', cls, wpWhite, wpBefore: 0.5, wpAfter: 0.5, accuracy: 80, phase: endgame && ply > own ? 'endgame' : 'middlegame',
        san: 'x', uci: 'e2e4', fenBefore: '', evalAfter: { cp: 0 }, bestUci: null, bestPv: [], replyPv: [], allowed: [], missed: [],
        ...(cls === 'brilliant' ? { sacrifice: { square: 'h7', piece: 'b', gain: 3 } } : {}),
      } as MoveReview
    })
    const id = `lichess:sim${i}`
    const side = (color: string) => ({ accuracy: 70 + rnd() * 20, counts: { brilliant: moves.filter((m) => m.color === color && m.cls === 'brilliant').length } })
    return {
      game: {
        id, source: 'lichess', playedAt: Date.UTC(2026, 8, 1) + i * 43_200_000, speed: 'blitz', white: 'yo', black: 'rival', whiteRating: 1500,
        blackRating: 1400 + Math.floor(rnd() * 220), userColor: 'white', result: win ? '1-0' : '0-1', moves: [...moves.slice(1).map(() => 'x'), last], termination: mate ? 'mate' : 'resign',
      },
      review: { gameId: id, version: 12, depth: 14, moves, white: side('w'), black: side('b'), keyMoments: [], analyzedAt: 1 } as unknown as GameReview,
    }
  })
}

const THEMES = ['fork', 'pin', 'sacrifice', 'hangingPiece', 'discoveredAttack', 'deflection', 'skewer', 'attraction', 'trappedPiece', 'mateIn2', 'endgame', 'crushing']

export function fakeAttempts(n: number, seed = 1) {
  const rnd = random(seed + 100)
  return Array.from({ length: n }, (_, i) => ({
    puzzleId: `sim${i}`,
    puzzleRating: 1300 + Math.floor(rnd() * 450),
    solved: rnd() < 0.65,
    ratingAfter: 1500,
    at: Date.UTC(2026, 11, 12) + i * 3_600_000,
    themes: [THEMES[Math.floor(rnd() ** 1.6 * THEMES.length)]],
  }))
}
