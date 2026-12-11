/**
 * Glicko-2 (Glickman, 2012) para un único resultado: usuario contra un puzzle.
 * El puzzle se trata como un rival de rating conocido con RD fijo.
 */
export interface Glicko {
  rating: number
  rd: number
  vol: number
}

const SCALE = 173.7178
const TAU = 0.5
const EPS = 1e-6

export const DEFAULT_GLICKO: Glicko = { rating: 1000, rd: 350, vol: 0.06 }
/** RD con el que se trata a un puzzle (sus ratings del dataset son fiables: RD ≤ 90). */
export const PUZZLE_RD = 80
export const MIN_RD = 45
export const MAX_RD = 350
/** Por encima de este RD el rating aún es provisional (se muestra con «?»). */
export const PROVISIONAL_RD = 110

export const isProvisional = (g: Pick<Glicko, 'rd'>) => g.rd > PROVISIONAL_RD

const g = (phi: number) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI))

/** Probabilidad esperada de resolver un puzzle de `opponent` con el rating actual. */
export function expectedScore(player: Glicko, opponent: number, opponentRd = PUZZLE_RD): number {
  const mu = (player.rating - 1500) / SCALE
  const muJ = (opponent - 1500) / SCALE
  return 1 / (1 + Math.exp(-g(opponentRd / SCALE) * (mu - muJ)))
}

/** Nuevo rating tras un resultado (score: 1 resuelto, 0 fallado). */
export function updateGlicko(
  player: Glicko,
  opponent: number,
  score: 0 | 1,
  opponentRd = PUZZLE_RD,
): Glicko {
  const mu = (player.rating - 1500) / SCALE
  const phi = player.rd / SCALE
  const muJ = (opponent - 1500) / SCALE
  const gJ = g(opponentRd / SCALE)
  const E = 1 / (1 + Math.exp(-gJ * (mu - muJ)))
  const v = 1 / (gJ * gJ * E * (1 - E))
  const delta = v * gJ * (score - E)

  // Volatilidad (algoritmo de Illinois)
  const a = Math.log(player.vol * player.vol)
  const f = (x: number) => {
    const ex = Math.exp(x)
    return (
      (ex * (delta * delta - phi * phi - v - ex)) / (2 * (phi * phi + v + ex) ** 2) -
      (x - a) / (TAU * TAU)
    )
  }
  let A = a
  let B: number
  if (delta * delta > phi * phi + v) {
    B = Math.log(delta * delta - phi * phi - v)
  } else {
    let k = 1
    while (f(a - k * TAU) < 0) k++
    B = a - k * TAU
  }
  let fA = f(A)
  let fB = f(B)
  for (let i = 0; i < 100 && Math.abs(B - A) > EPS; i++) {
    const C = A + ((A - B) * fA) / (fB - fA)
    const fC = f(C)
    if (fC * fB <= 0) {
      A = B
      fA = fB
    } else {
      fA /= 2
    }
    B = C
    fB = fC
  }
  const vol = Math.exp(A / 2)

  const phiStar = Math.sqrt(phi * phi + vol * vol)
  const phiNew = 1 / Math.sqrt(1 / (phiStar * phiStar) + 1 / v)
  const muNew = mu + phiNew * phiNew * gJ * (score - E)

  return {
    rating: Math.round((muNew * SCALE + 1500) * 10) / 10,
    rd: Math.min(MAX_RD, Math.max(MIN_RD, phiNew * SCALE)),
    vol,
  }
}
