/**
 * Visión del tablero (NEW-004): minijuegos de 60 s para leer el tablero sin pensar.
 * Lógica pura: casillas, colores, saltos de caballo, casillas atacadas, puntuación, medallas y estadística por casilla.
 */

export type VisionGame = 'find' | 'color' | 'knight' | 'attacks'
export const VISION_GAMES: VisionGame[] = ['find', 'color', 'knight', 'attacks']
/** Duración de cada partida. */
export const VISION_MS = 60_000

export const FILES = 'abcdefgh'
export const SQUARES: string[] = Array.from({ length: 64 }, (_, i) => `${FILES[i % 8]}${Math.floor(i / 8) + 1}`)

const fileOf = (sq: string) => FILES.indexOf(sq[0])
const rankOf = (sq: string) => Number(sq[1]) - 1
const at = (f: number, r: number) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? `${FILES[f]}${r + 1}` : null)
export const isSquare = (s: string) => /^[a-h][1-8]$/.test(s)

/** a1 es oscura. */
export const squareColor = (sq: string): 'light' | 'dark' => ((fileOf(sq) + rankOf(sq)) % 2 === 0 ? 'dark' : 'light')

const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
const ROOK = [[1, 0], [0, 1], [-1, 0], [0, -1]]
const BISHOP = [[1, 1], [-1, 1], [-1, -1], [1, -1]]

export const knightMoves = (sq: string) => KNIGHT.map(([df, dr]) => at(fileOf(sq) + df, rankOf(sq) + dr)).filter((s): s is string => !!s)

/** Saltos mínimos de caballo entre dos casillas (BFS). */
export function knightDistance(from: string, to: string): number {
  if (from === to) return 0
  const dist = new Map([[from, 0]])
  const queue = [from]
  while (queue.length) {
    const s = queue.shift()!
    for (const n of knightMoves(s)) {
      if (dist.has(n)) continue
      dist.set(n, dist.get(s)! + 1)
      if (n === to) return dist.get(n)!
      queue.push(n)
    }
  }
  return Infinity
}

export type AttackPiece = 'n' | 'b' | 'r' | 'q' | 'k'
export const ATTACK_PIECES: AttackPiece[] = ['n', 'b', 'r', 'q', 'k']

/** Casillas que ataca una pieza sola en el tablero vacío. */
export function attackedSquares(piece: AttackPiece, sq: string): string[] {
  const f = fileOf(sq)
  const r = rankOf(sq)
  if (piece === 'n') return knightMoves(sq)
  if (piece === 'k') return KING.map(([df, dr]) => at(f + df, r + dr)).filter((s): s is string => !!s)
  const dirs = piece === 'r' ? ROOK : piece === 'b' ? BISHOP : [...ROOK, ...BISHOP]
  const out: string[] = []
  for (const [df, dr] of dirs) for (let i = 1; at(f + df * i, r + dr * i); i++) out.push(at(f + df * i, r + dr * i)!)
  return out
}

export type Rand = () => number
const pick = <T>(list: T[], rand: Rand): T => list[Math.floor(rand() * list.length) % list.length]

/**
 * Casilla al azar; con `weights` (repaso) las casillas que más fallas salen más. Nunca repite `avoid`.
 */
export function randomSquare(rand: Rand, weights?: Map<string, number>, avoid?: string): string {
  const pool = (weights?.size ? [...weights.keys()] : SQUARES).filter((s) => s !== avoid)
  if (!weights?.size) return pick(pool, rand)
  const total = pool.reduce((a, s) => a + (weights.get(s) ?? 0), 0)
  let x = rand() * total
  for (const s of pool) {
    x -= weights.get(s) ?? 0
    if (x < 0) return s
  }
  return pool[pool.length - 1] ?? pick(SQUARES, rand)
}

/** Ruta del caballo: origen y destino a 2–4 saltos. */
export function knightTask(rand: Rand): { from: string; to: string; jumps: number } {
  for (;;) {
    const from = pick(SQUARES, rand)
    const to = pick(SQUARES, rand)
    const jumps = knightDistance(from, to)
    if (jumps >= 2 && jumps <= 4) return { from, to, jumps }
  }
}

/** ¿Qué ataca?: una pieza en una casilla (el rey y el caballo, más a menudo en niveles bajos da igual: al azar). */
export function attackTask(rand: Rand): { piece: AttackPiece; square: string; targets: string[] } {
  const piece = pick(ATTACK_PIECES, rand)
  const square = pick(SQUARES, rand)
  return { piece, square, targets: attackedSquares(piece, square) }
}

/** Puntos por partida para bronce, plata y oro. */
export const MEDAL_AT: Record<VisionGame, [number, number, number]> = {
  find: [12, 22, 32],
  color: [15, 25, 35],
  knight: [3, 6, 9],
  attacks: [20, 40, 60],
}

export type MedalTier = 0 | 1 | 2 | 3
/** 0 sin medalla, 1 bronce, 2 plata, 3 oro. */
export function medalFor(game: VisionGame, score: number): MedalTier {
  const [b, s, g] = MEDAL_AT[game]
  return score >= g ? 3 : score >= s ? 2 : score >= b ? 1 : 0
}

/** Siguiente medalla y cuánto falta (null si ya tienes oro). */
export function nextMedal(game: VisionGame, best: number): { tier: MedalTier; need: number } | null {
  const tier = medalFor(game, best)
  if (tier === 3) return null
  return { tier: (tier + 1) as MedalTier, need: MEDAL_AT[game][tier] - best }
}

/** Estadística de una casilla (encuentra la casilla y ¿de qué color?). */
export interface SquareStat {
  square: string
  hits: number
  misses: number
  /** Tiempo total de los aciertos (ms): la media dice si la tienes automatizada. */
  ms: number
  updatedAt: number
}

export function updateStat(s: SquareStat | undefined, square: string, ok: boolean, ms: number, now: number): SquareStat {
  const base = s ?? { square, hits: 0, misses: 0, ms: 0, updatedAt: now }
  return ok ? { ...base, hits: base.hits + 1, ms: base.ms + ms, updatedAt: now } : { ...base, misses: base.misses + 1, updatedAt: now }
}

/** Tasa de fallo suavizada (una casilla vista una vez no domina la lista). */
export const missRate = (s: SquareStat) => (s.misses + 0.5) / (s.hits + s.misses + 2)

/** Peso de repaso de una casilla: fallos y lentitud (más de 3 s de media también cuenta). */
export function reviewWeight(s: SquareStat): number {
  const avg = s.hits ? s.ms / s.hits : 0
  return missRate(s) + (avg > 3000 ? 0.15 : 0)
}

/** Las casillas que más fallas (con al menos un fallo), de peor a mejor. */
export function weakSquares(stats: SquareStat[], n = 12): SquareStat[] {
  return stats
    .filter((s) => s.misses > 0)
    .sort((a, b) => reviewWeight(b) - reviewWeight(a) || b.misses - a.misses)
    .slice(0, n)
}

/** Pesos para el repaso: solo las casillas débiles. */
export const reviewWeights = (stats: SquareStat[]) => new Map(weakSquares(stats).map((s) => [s.square, reviewWeight(s)]))

/** XP de una partida de visión: 1 por cada 2 puntos (mín. 1, para que cuente en el plan; máx. 15). */
export const visionXp = (score: number) => Math.max(1, Math.min(15, Math.floor(score / 2)))
