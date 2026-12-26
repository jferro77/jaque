import { Chess } from './chessjs.ts'
import { BOTS, MAIA_RATINGS } from './bot.ts'
import type { GameReview, MoveReview } from './review.ts'
import type { ImportedGame } from './types.ts'

/**
 * Hazañas de tus partidas para los logros (lógica pura). Solo cuentan partidas de verdad (`isFair`) y lo que se
 * puede comprobar con las jugadas y su análisis; en la duda, no cuenta. Los números de cada logro se calibraron con
 * partidas evaluadas de Lichess de jugadores de 1400–1650 (docs/STATUS.md, «Logros nuevos»).
 */

export interface GameFeats {
  /** Victorias con un sacrificio brillante tuyo. */
  sacrificeWins: number
  /** Más jugadas brillantes tuyas en una sola victoria. */
  brilliantsInWin: number
  /** Victorias sin errores, errores graves ni oportunidades perdidas (`CLEAN_MOVES` jugadas tuyas o más). */
  cleanWins: number
  /** Victorias de `PERFECT_MOVES` jugadas tuyas o más sin una sola imprecisión. */
  perfectWins: number
  /** Victorias remontando una posición casi perdida. */
  comebackWins: number
  /** Victorias en un final que empezó igualado. */
  endgameWins: number
  /** De esas, sin errores en todo el final. */
  cleanEndgameWins: number
  /** Victorias contra rivales con `GIANT` puntos más que tú. */
  giantsBeaten: number
  bestWinStreak: number
  /** Con cuántas piezas distintas has dado mate (peón, caballo, alfil, torre y dama). */
  matePieces: number
  /** Mates de la coz: caballo solo, con el rey encerrado por sus propias piezas. */
  smotheredMates: number
  /** Victoria más larga, en jugadas. */
  longestWin: number
  /** Nivel del entrenador más alto al que has dado mate sin ayudas. */
  bestCoachLevel: number
  /** Victorias con `THEORY_MOVES` jugadas tuyas de teoría. */
  theoryWins: number
}

export const EMPTY_GAME_FEATS: GameFeats = {
  sacrificeWins: 0,
  brilliantsInWin: 0,
  cleanWins: 0,
  perfectWins: 0,
  comebackWins: 0,
  endgameWins: 0,
  cleanEndgameWins: 0,
  giantsBeaten: 0,
  bestWinStreak: 0,
  matePieces: 0,
  smotheredMates: 0,
  longestWin: 0,
  bestCoachLevel: 0,
  theoryWins: 0,
}

export const CLEAN_MOVES = 20
export const PERFECT_MOVES = 30
/** Casi perdida: como mucho esta probabilidad de ganar (unos seis peones por debajo). */
export const LOST = 0.1
export const GIANT = 100
export const THEORY_MOVES = 6
/** Un final «igualado» y con recorrido: ventaja al empezar y jugadas tuyas mínimas. */
const EVEN: [number, number] = [0.3, 0.6]
export const ENDGAME_MOVES = 10
/** Contra el entrenador, las hazañas cuentan desde este nivel. */
export const COACH_FROM = 3

/** Nivel (1–5) del entrenador de la partida por el rating que se guardó, o 0 si no se reconoce. */
export function coachLevel(g: ImportedGame): number {
  if (g.source !== 'jaque') return 0
  const rating = g.userColor === 'white' ? g.blackRating : g.whiteRating
  const bot = BOTS.find((b) => b.rating === rating)
  if (bot) return bot.level
  return (MAIA_RATINGS as readonly number[]).indexOf(rating ?? 0) + 1
}

/** ¿Cuenta para las hazañas? Sin ayudas y, contra el entrenador, desde el nivel `COACH_FROM`. */
export const isFair = (g: ImportedGame) => !g.practice && (g.source !== 'jaque' || coachLevel(g) >= COACH_FROM)

const won = (g: ImportedGame) => g.result === (g.userColor === 'white' ? '1-0' : '0-1')

/** Pieza que hizo la jugada de mate (la nueva, si coronó; la torre, si fue enroque). El rey no cuenta. */
export function matePiece(san: string): 'P' | 'N' | 'B' | 'R' | 'Q' | null {
  if (!san.endsWith('#')) return null
  const promo = /=([QRBN])/.exec(san)?.[1]
  if (promo) return promo as 'Q'
  if (san[0] === 'O') return 'R'
  if (san[0] === 'K') return null
  return /^[QRBN]/.test(san) ? (san[0] as 'Q') : 'P'
}

/** Mate de la coz: la última jugada es de caballo, solo él da jaque y al rey lo tapan sus propias piezas. */
export function isSmothered(moves: string[]): boolean {
  if (!/^N.*#$/.test(moves[moves.length - 1] ?? '')) return false
  const c = new Chess()
  try {
    for (const m of moves) c.move(m)
  } catch {
    return false
  }
  if (!c.isCheckmate()) return false
  const loser = c.turn()
  const king = c.findPiece({ type: 'k', color: loser })[0]
  const checkers = c.attackers(king, loser === 'w' ? 'b' : 'w')
  if (checkers.length !== 1 || c.get(checkers[0])?.type !== 'n') return false
  const file = king.charCodeAt(0)
  const rank = Number(king[1])
  for (let df = -1; df <= 1; df++)
    for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue
      const f = file + df
      const r = rank + dr
      if (f < 97 || f > 104 || r < 1 || r > 8) continue
      if (c.get(`${String.fromCharCode(f)}${r}` as typeof king)?.color !== loser) return false
    }
  return true
}

const ERRORS = new Set(['mistake', 'blunder', 'miss'])

/** Hazañas de una victoria analizada. */
function reviewed(g: ImportedGame, r: GameReview) {
  const white = g.userColor === 'white'
  const mine = (m: MoveReview) => m.color === (white ? 'w' : 'b')
  const wp = (m: MoveReview) => (white ? m.wpWhite : 1 - m.wpWhite)
  const own = r.moves.filter(mine)
  const played = own.filter((m) => m.cls !== 'book')
  const noErrors = !played.some((m) => ERRORS.has(m.cls))
  const brilliants = own.filter((m) => m.cls === 'brilliant')
  // Que se gane en el tablero: por tiempo o por abandono en mala posición no es remontar ni ganar un final.
  const last = r.moves[r.moves.length - 1]
  const real = g.termination !== 'timeout' && !!last && wp(last) >= 0.5
  const start = r.moves.findIndex((m) => m.phase === 'endgame')
  const endgame = start < 0 ? [] : r.moves.slice(start).filter(mine)
  const before = start > 0 ? wp(r.moves[start - 1]) : 0
  const fromEven = real && endgame.length >= ENDGAME_MOVES && before >= EVEN[0] && before <= EVEN[1]
  return {
    sacrifice: brilliants.some((m) => !!m.sacrifice),
    brilliants: brilliants.length,
    clean: played.length >= CLEAN_MOVES && noErrors,
    perfect: played.length >= PERFECT_MOVES && noErrors && !played.some((m) => m.cls === 'inaccuracy'),
    // Tras la jugada del rival y te toca: si él acaba de fallar, la posición ya no está perdida.
    comeback: real && r.moves.some((m, i) => i > 0 && mine(m) && wp(r.moves[i - 1]) <= LOST),
    endgame: fromEven,
    cleanEndgame: fromEven && !endgame.some((m) => ERRORS.has(m.cls)),
    theory: own.length - played.length >= THEORY_MOVES,
  }
}

export function gameFeats(items: { game: ImportedGame; review?: GameReview }[]): GameFeats {
  const f = { ...EMPTY_GAME_FEATS }
  const pieces = new Set<string>()
  let run = 0
  for (const { game, review } of [...items].sort((a, b) => a.game.playedAt - b.game.playedAt)) {
    const win = won(game)
    // Racha y gigantes: solo contra personas.
    if (game.source !== 'jaque') {
      run = win ? run + 1 : 0
      f.bestWinStreak = Math.max(f.bestWinStreak, run)
      const [me, rival] = game.userColor === 'white' ? [game.whiteRating, game.blackRating] : [game.blackRating, game.whiteRating]
      if (win && me && rival && rival - me >= GIANT) f.giantsBeaten++
    }
    if (!win || !isFair(game)) continue
    const last = game.moves[game.moves.length - 1] ?? ''
    if (game.source === 'jaque' && game.termination === 'mate') f.bestCoachLevel = Math.max(f.bestCoachLevel, coachLevel(game))
    const piece = matePiece(last)
    if (piece) pieces.add(piece)
    if (isSmothered(game.moves)) f.smotheredMates++
    if (game.termination !== 'timeout') f.longestWin = Math.max(f.longestWin, Math.ceil(game.moves.length / 2))
    if (!review?.moves?.length) continue
    const r = reviewed(game, review)
    f.brilliantsInWin = Math.max(f.brilliantsInWin, r.brilliants)
    if (r.sacrifice) f.sacrificeWins++
    if (r.clean) f.cleanWins++
    if (r.perfect) f.perfectWins++
    if (r.comeback) f.comebackWins++
    if (r.endgame) f.endgameWins++
    if (r.cleanEndgame) f.cleanEndgameWins++
    if (r.theory) f.theoryWins++
  }
  f.matePieces = pieces.size
  return f
}
