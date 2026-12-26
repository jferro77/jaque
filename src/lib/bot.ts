import type { EngineLine } from './review.ts'
import type { Color } from './chess.ts'
import { speedOfClock, type Clock } from './pace.ts'
import type { ImportedGame } from './types.ts'

/**
 * Rivales de «Jugar contra el entrenador» (NEW-001). En vez del `Skill Level` de Stockfish (que juega
 * perfecto y de pronto regala algo absurdo), el rival pide varias líneas (MultiPV) y elige entre las que
 * pierden como mucho `maxLoss` centipeones respecto a la mejor, con más probabilidad cuanto menos pierden
 * (`temperature`). Un rival flojo acepta jugadas peores, pero no tira piezas sin motivo.
 */
export interface BotProfile {
  /** Nivel de la app (1–5) que imita. */
  level: number
  /** Rating aproximado que se guarda en la partida (para la ficha y el rendimiento). */
  rating: number
  /** Líneas que pide al motor. */
  multipv: number
  /** Profundidad y tiempo máximos de la búsqueda (ms). */
  depth: number
  movetime: number
  /** Pérdida máxima tolerada respecto a la mejor jugada (cp). */
  maxLoss: number
  /** Cuánto pesa la pérdida al sortear: más alta, más igualadas las probabilidades. */
  temperature: number
  /** Probabilidad de no ver un mate a favor (solo los rivales flojos). */
  missMate: number
}

export const BOTS: readonly BotProfile[] = [
  { level: 1, rating: 600, multipv: 6, depth: 6, movetime: 250, maxLoss: 300, temperature: 160, missMate: 0.35 },
  { level: 2, rating: 1000, multipv: 5, depth: 8, movetime: 300, maxLoss: 180, temperature: 90, missMate: 0.15 },
  { level: 3, rating: 1400, multipv: 5, depth: 10, movetime: 400, maxLoss: 100, temperature: 50, missMate: 0 },
  { level: 4, rating: 1800, multipv: 4, depth: 12, movetime: 500, maxLoss: 55, temperature: 25, missMate: 0 },
  { level: 5, rating: 2200, multipv: 4, depth: 14, movetime: 700, maxLoss: 30, temperature: 12, missMate: 0 },
]

/**
 * Rival de las prácticas jugables (NEW-002): siempre la mejor jugada del motor (fuerza completa). Con
 * `maxLoss` 0 y una sola línea, `pickBotMove` no sortea nada.
 */
export const FULL_STRENGTH: BotProfile = { level: 5, rating: 2800, multipv: 1, depth: 18, movetime: 1200, maxLoss: 0, temperature: 1, missMate: 0 }

export const botFor = (level: number): BotProfile => BOTS.find((b) => b.level === level) ?? BOTS[0]

const MATE = 100_000

/** Puntuación comparable de una línea (desde el bando que mueve): un mate vale más cuanto más cerca. */
export function lineScore(l: Pick<EngineLine, 'cp' | 'mate'>): number {
  if (l.mate !== undefined && l.mate !== null) return l.mate > 0 ? MATE - l.mate : -MATE - l.mate
  return l.cp ?? 0
}

/**
 * Elige la jugada del rival entre las líneas del motor (ordenadas o no). `rnd` devuelve [0, 1): se inyecta
 * para los tests. Devuelve null si no hay líneas con jugada.
 */
export function pickBotMove(lines: readonly EngineLine[], bot: BotProfile, rnd: () => number = Math.random): string | null {
  const scored = lines.filter((l) => l.pv?.length).map((l) => ({ uci: l.pv[0], score: lineScore(l) }))
  if (!scored.length) return null
  scored.sort((a, b) => b.score - a.score)
  const best = scored[0].score
  // Mate a favor: los rivales fuertes siempre lo ven; los flojos a veces no y juegan otra cosa razonable.
  if (best > MATE / 2) {
    const nonMate = scored.filter((s) => s.score < MATE / 2)
    if (!nonMate.length || rnd() >= bot.missMate) return scored[0].uci
    return pickWithin(nonMate, bot, rnd)
  }
  return pickWithin(scored, bot, rnd)
}

function pickWithin(scored: { uci: string; score: number }[], bot: BotProfile, rnd: () => number): string {
  const best = scored[0].score
  const pool = scored.filter((s) => best - s.score <= bot.maxLoss)
  const weights = pool.map((s) => Math.exp(-(best - s.score) / bot.temperature))
  const total = weights.reduce((a, w) => a + w, 0)
  let r = rnd() * total
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r < 0) return pool[i].uci
  }
  return pool[pool.length - 1].uci
}

/**
 * NEW-014 Rival «humano»: modelos de Maia-1 que usamos (rating de Lichess) para cada nivel de la app.
 * Maia-1 solo cubre 1100–1900: el nivel 1 juega como un 1100 (algo más fuerte que el rival «entrenador»).
 */
export const MAIA_RATINGS = [1100, 1300, 1500, 1700, 1900] as const
export const maiaRating = (level: number): number => MAIA_RATINGS[Math.min(5, Math.max(1, Math.round(level))) - 1]

/** Perfil del rival humano: el mismo nivel, con el rating del modelo (se guarda en la partida). */
export const humanBot = (level: number): BotProfile => ({ ...botFor(level), rating: maiaRating(level) })

/**
 * Jugada del rival: la de Maia (siempre legal: sale de las jugadas legales) si la hay; si no (modelo sin
 * descargar, con error o rival «entrenador»), la elección por MultiPV de siempre.
 */
export function chooseBotMove(maiaUci: string | null, lines: readonly EngineLine[], bot: BotProfile, rnd: () => number = Math.random): string | null {
  return maiaUci ?? pickBotMove(lines, bot, rnd)
}

/**
 * ¿Acepta el rival unas tablas? Solo si su evaluación (desde su lado, cp) no es claramente favorable y la
 * partida ya ha durado algo.
 */
export function botAcceptsDraw(botEval: number | null, ply: number): boolean {
  return botEval !== null && ply >= 30 && botEval <= 30
}

export type GameOutcome = 'win' | 'loss' | 'draw'

/**
 * Partida contra el entrenador como partida propia (`source: 'jaque'`), para que el análisis, Insights y
 * «Tus errores» la traten igual que una importada. `practice`: se usaron ayudas (no cuenta para tu nivel).
 */
export function ownGame(input: {
  id: string
  moves: string[]
  userColor: Color
  bot: BotProfile
  botName: string
  userName: string
  outcome: GameOutcome
  termination: string
  practice: boolean
  playedAt: number
  clock?: Clock
  clocks?: number[]
  /** Partida de 960: su posición inicial. */
  startFen?: string
}): ImportedGame {
  const { userColor, outcome } = input
  const userWins = userColor === 'white' ? '1-0' : '0-1'
  const botWins = userColor === 'white' ? '0-1' : '1-0'
  return {
    id: `jaque:${input.id}`,
    source: 'jaque',
    playedAt: input.playedAt,
    speed: input.clock ? speedOfClock(input.clock) : 'untimed',
    ...(input.clock && { initialTime: input.clock.minutes * 60, increment: input.clock.increment, clocks: input.clocks }),
    ...(input.startFen && { startFen: input.startFen, variant: 'chess960' as const }),
    white: userColor === 'white' ? input.userName : input.botName,
    black: userColor === 'black' ? input.userName : input.botName,
    whiteRating: userColor === 'black' ? input.bot.rating : undefined,
    blackRating: userColor === 'white' ? input.bot.rating : undefined,
    userColor,
    result: outcome === 'win' ? userWins : outcome === 'loss' ? botWins : '1/2-1/2',
    moves: input.moves,
    termination: input.termination,
    ...(input.practice ? { practice: true } : {}),
  }
}
