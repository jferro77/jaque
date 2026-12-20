/**
 * Índices de la política de lc0 (1858 jugadas, desde el bando que mueve) y el mapa de la política
 * convolucional (80 planos × 64 casillas → índice). Generados igual que `policy_index.py` y
 * `lc0_az_policy_map.py` de lczero-training: la promoción a caballo es la jugada sin sufijo.
 */

const sqName = (sq: number) => 'abcdefgh'[sq & 7] + String((sq >> 3) + 1)

function isQueenOrKnight(from: number, to: number): boolean {
  const df = (to & 7) - (from & 7)
  const dr = (to >> 3) - (from >> 3)
  if (!df && !dr) return false
  if (!df || !dr || Math.abs(df) === Math.abs(dr)) return true
  return (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1)
}

function buildIndex(): string[] {
  const out: string[] = []
  for (let from = 0; from < 64; from++) {
    for (let to = 0; to < 64; to++) if (isQueenOrKnight(from, to)) out.push(sqName(from) + sqName(to))
  }
  for (let f = 0; f < 8; f++) {
    for (const df of [-1, 0, 1]) {
      if (f + df < 0 || f + df > 7) continue
      for (const p of 'qrb') out.push(sqName(48 + f) + sqName(56 + f + df) + p)
    }
  }
  return out
}

export const POLICY_INDEX: readonly string[] = buildIndex()
const indexOf = new Map(POLICY_INDEX.map((m, i) => [m, i]))

const DIRS: [number, number][] = [
  [0, 1],
  [1, 1],
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, -1],
  [-1, 0],
  [-1, 1],
]
const KNIGHT: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

function buildConvMap(): Int16Array {
  const map = new Int16Array(80 * 64).fill(-1)
  const at = (f: number, r: number) => (f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f)
  let plane = 0
  const put = (sq: number, uci: string | null) => {
    if (uci) map[plane * 64 + sq] = indexOf.get(uci) ?? -1
  }
  for (const [dx, dy] of DIRS) {
    for (let steps = 1; steps <= 7; steps++, plane++) {
      for (let sq = 0; sq < 64; sq++) {
        const to = at((sq & 7) + dx * steps, (sq >> 3) + dy * steps)
        put(sq, to < 0 ? null : sqName(sq) + sqName(to))
      }
    }
  }
  for (const [dx, dy] of KNIGHT) {
    for (let sq = 0; sq < 64; sq++) {
      const to = at((sq & 7) + dx, (sq >> 3) + dy)
      put(sq, to < 0 ? null : sqName(sq) + sqName(to))
    }
    plane++
  }
  for (const dx of [-1, 0, 1]) {
    for (const p of 'rbq') {
      for (let sq = 48; sq < 56; sq++) {
        const to = at((sq & 7) + dx, 7)
        put(sq, to < 0 ? null : sqName(sq) + sqName(to) + p)
      }
      plane++
    }
  }
  return map
}

export const CONV_POLICY_MAP: Int16Array = buildConvMap()

/** Índice de la política para una jugada UCI vista desde el bando que mueve (negras: tablero volteado). */
export function policyIndex(uci: string, blackToMove: boolean): number {
  const flip = (s: string) => (blackToMove ? s[0] + String(9 - Number(s[1])) : s)
  let m = flip(uci.slice(0, 2)) + flip(uci.slice(2, 4))
  const promo = uci[4]
  if (promo && promo !== 'n') m += promo
  return indexOf.get(m) ?? -1
}
