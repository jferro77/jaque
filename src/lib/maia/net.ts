import { Chess } from '../chessjs.ts'
import type { Conv, MaiaWeights } from './weights.ts'
import { CONV_POLICY_MAP, policyIndex } from './policy.ts'

/**
 * Inferencia de Maia-1 en TypeScript puro (sin WASM ni WebGPU: vale con la CSP de Jaque y en cualquier
 * WebView). Réplica del backend BLAS de lc0 para redes SE con política convolucional.
 */

const SQ = 64
const PIECES = 'pnbrqk'
const START_BOARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'

/** Clave de repetición de una posición (piezas, turno, enroques y al paso). */
const repKey = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

/**
 * Los 112 planos de entrada de lc0 (formato clásico) para la última posición de `fens` (partida desde la
 * primera). Todo desde el bando que mueve: con negras el tablero se voltea.
 */
export function encodePlanes(fens: readonly string[]): Float32Array {
  const planes = new Float32Array(112 * SQ)
  if (!fens.length) throw new Error('maia: sin posiciones')
  const cur = fens[fens.length - 1].split(' ')
  const black = cur[1] === 'b'
  const us = black ? 'b' : 'w'
  const flip = (sq: number) => (black ? sq ^ 56 : sq)
  const fill = (p: number, v = 1) => planes.fill(v, p * SQ, (p + 1) * SQ)

  const keys = fens.map(repKey)
  const encodeAt = (h: number, base: number) => {
    const board = fens[h].split(' ')[0]
    let rank = 7
    let file = 0
    for (const ch of board) {
      if (ch === '/') {
        rank--
        file = 0
      } else if (ch >= '1' && ch <= '8') file += Number(ch)
      else {
        const lower = ch.toLowerCase()
        const mine = (ch === lower ? 'b' : 'w') === us
        const p = PIECES.indexOf(lower) + (mine ? 0 : 6)
        planes[(base + p) * SQ + flip(rank * 8 + file)] = 1
        file++
      }
    }
    if (h > 0 && keys.lastIndexOf(keys[h], h - 1) >= 0) fill(base + 12)
  }

  const last = fens.length - 1
  const fromStart = fens[0].split(' ')[0] === START_BOARD
  for (let i = 0; i < 8; i++) {
    const h = last - i
    if (h >= 0) encodeAt(h, i * 13)
    else if (fromStart) break
    // Partida desde otra posición: lc0 repite la primera para rellenar la historia.
    else planes.copyWithin(i * 13 * SQ, (last * 13) * SQ, (last * 13 + 13) * SQ)
  }

  const castling = cur[2]
  const [ourK, ourQ, theirK, theirQ] = black ? ['k', 'q', 'K', 'Q'] : ['K', 'Q', 'k', 'q']
  if (castling.includes(ourQ)) fill(104)
  if (castling.includes(ourK)) fill(105)
  if (castling.includes(theirQ)) fill(106)
  if (castling.includes(theirK)) fill(107)
  if (black) fill(108)
  fill(109, Number(cur[4]) || 0)
  fill(111)
  return planes
}

/** Convolución k×k con relleno (k = 1 o 3) sobre el tablero 8×8: [canal][casilla]. */
function convolve(c: Conv, input: Float32Array, relu: boolean): Float32Array {
  const out = new Float32Array(c.out * SQ)
  const { w, b, k } = c
  const pad = (k - 1) >> 1
  const kk = k * k
  for (let o = 0; o < c.out; o++) {
    const acc = out.subarray(o * SQ, (o + 1) * SQ)
    acc.fill(b[o])
    for (let i = 0; i < c.in; i++) {
      const src = i * SQ
      const wBase = (o * c.in + i) * kk
      for (let ky = 0; ky < k; ky++) {
        const dy = ky - pad
        for (let kx = 0; kx < k; kx++) {
          const wt = w[wBase + ky * k + kx]
          if (wt === 0) continue
          const dx = kx - pad
          const y0 = Math.max(0, -dy)
          const y1 = Math.min(8, 8 - dy)
          const x0 = Math.max(0, -dx)
          const x1 = Math.min(8, 8 - dx)
          for (let y = y0; y < y1; y++) {
            const row = y * 8
            const srow = src + (y + dy) * 8 + dx
            for (let x = x0; x < x1; x++) acc[row + x] += wt * input[srow + x]
          }
        }
      }
    }
    if (relu) for (let s = 0; s < SQ; s++) if (acc[s] < 0) acc[s] = 0
  }
  return out
}

function dense(w: Float32Array, b: Float32Array, x: Float32Array, relu: boolean): Float32Array {
  const n = b.length
  const m = x.length
  const out = new Float32Array(n)
  for (let o = 0; o < n; o++) {
    let s = b[o]
    const base = o * m
    for (let i = 0; i < m; i++) s += w[base + i] * x[i]
    out[o] = relu && s < 0 ? 0 : s
  }
  return out
}

export interface MaiaOutput {
  /** Logits de las 1858 jugadas (desde el bando que mueve). */
  policy: Float32Array
  /** Gana / tablas / pierde para el bando que mueve. */
  wdl: [number, number, number]
}

/** Una pasada de la red. */
export function evaluate(net: MaiaWeights, planes: Float32Array): MaiaOutput {
  const C = net.channels
  let x = convolve(net.input, planes, true)
  for (const r of net.residual) {
    const h = convolve(r.conv1, x, true)
    const y = convolve(r.conv2, h, false)
    if (r.se) {
      const pool = new Float32Array(C)
      for (let c = 0; c < C; c++) {
        let s = 0
        for (let q = 0; q < SQ; q++) s += y[c * SQ + q]
        pool[c] = s / SQ
      }
      const z = dense(r.se.w2, r.se.b2, dense(r.se.w1, r.se.b1, pool, true), false)
      for (let c = 0; c < C; c++) {
        const gamma = 1 / (1 + Math.exp(-z[c]))
        const beta = z[C + c]
        for (let q = 0; q < SQ; q++) {
          const v = gamma * y[c * SQ + q] + beta + x[c * SQ + q]
          y[c * SQ + q] = v > 0 ? v : 0
        }
      }
    } else {
      for (let q = 0; q < y.length; q++) {
        const v = y[q] + x[q]
        y[q] = v > 0 ? v : 0
      }
    }
    x = y
  }
  const p = convolve(net.policy, convolve(net.policy1, x, true), false)
  const policy = new Float32Array(1858)
  for (let i = 0; i < CONV_POLICY_MAP.length; i++) {
    const j = CONV_POLICY_MAP[i]
    if (j >= 0) policy[j] = p[i]
  }
  const v = convolve(net.value, x, true)
  const logits = dense(net.ip2ValW, net.ip2ValB, dense(net.ip1ValW, net.ip1ValB, v, true), false)
  const mx = Math.max(...logits)
  const e = [...logits].map((l) => Math.exp(l - mx))
  const sum = e[0] + e[1] + e[2]
  return { policy, wdl: [e[0] / sum, e[1] / sum, e[2] / sum] }
}

export interface MoveProb {
  uci: string
  p: number
}

/**
 * Probabilidad de cada jugada legal de la última posición según Maia (de mayor a menor). `fens`: la partida
 * hasta aquí (la red mira las 8 últimas posiciones).
 */
export function moveProbs(net: MaiaWeights, fens: readonly string[]): MoveProb[] {
  const fen = fens[fens.length - 1]
  const black = fen.split(' ')[1] === 'b'
  const legal = new Chess(fen).moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? ''))
  if (!legal.length) return []
  const { policy } = evaluate(net, encodePlanes(fens))
  const logits = legal.map((u) => {
    const i = policyIndex(u, black)
    return i >= 0 ? policy[i] : -Infinity
  })
  const mx = Math.max(...logits)
  const e = logits.map((l) => Math.exp(l - mx))
  const sum = e.reduce((a, b) => a + b, 0)
  return legal.map((uci, i) => ({ uci, p: e[i] / sum })).sort((a, b) => b.p - a.p)
}

/**
 * Jugada «humana»: casi siempre la más probable para ese nivel (como juegan los bots de Maia), pero a veces
 * otra de las que un jugador de ese nivel jugaría a menudo (≥ 40 % de la favorita), para variar las partidas.
 */
export function pickMaiaMove(probs: readonly MoveProb[], rnd: () => number = Math.random): string | null {
  if (!probs.length) return null
  const top = probs[0].p
  const pool = probs.filter((m) => m.p >= top * 0.4)
  const total = pool.reduce((a, m) => a + m.p * m.p, 0)
  let r = rnd() * total
  for (const m of pool) {
    r -= m.p * m.p
    if (r < 0) return m.uci
  }
  return pool[0].uci
}
