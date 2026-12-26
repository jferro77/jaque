import { beforeAll, describe, expect, it } from 'vitest'
import { Chess } from '../chessjs.ts'
import { gunzipIfNeeded, parseWeights, type MaiaWeights } from './weights'
import { encodePlanes, evaluate, moveProbs, pickMaiaMove } from './net'
import { POLICY_INDEX, CONV_POLICY_MAP, policyIndex } from './policy'

// Sin tipos de Node en el proyecto de la app: el módulo se importa por nombre dinámico.
const FS = 'node:fs'
async function load(r: number): Promise<MaiaWeights> {
  const { readFileSync } = (await import(/* @vite-ignore */ FS)) as { readFileSync: (p: string) => Uint8Array }
  return parseWeights(await gunzipIfNeeded(new Uint8Array(readFileSync(`public/maia/maia-${r}.bin`))))
}
let net1100: MaiaWeights
let net1900: MaiaWeights
beforeAll(async () => {
  net1100 = await load(1100)
  net1900 = await load(1900)
})

const START = new Chess().fen()
const line = (...sans: string[]) => {
  const c = new Chess()
  return [c.fen(), ...sans.map((s) => (c.move(s), c.fen()))]
}

describe('política de lc0', () => {
  it('1858 jugadas y un mapa convolucional biyectivo', () => {
    expect(POLICY_INDEX.length).toBe(1858)
    expect(POLICY_INDEX.slice(0, 3)).toEqual(['a1b1', 'a1c1', 'a1d1'])
    expect(POLICY_INDEX.at(-1)).toBe('h7h8b')
    const used = [...CONV_POLICY_MAP].filter((x) => x >= 0)
    expect(used.length).toBe(1858)
    expect(new Set(used).size).toBe(1858)
  })
  it('voltea las jugadas de negras y la promoción a caballo no lleva sufijo', () => {
    expect(policyIndex('e7e5', true)).toBe(POLICY_INDEX.indexOf('e2e4'))
    expect(policyIndex('a7a8n', false)).toBe(POLICY_INDEX.indexOf('a7a8'))
    expect(policyIndex('a7a8q', false)).toBe(POLICY_INDEX.indexOf('a7a8q'))
  })
})

describe('planos de entrada', () => {
  it('desde el inicio: posición actual, sin historia, enroques y plano de unos', () => {
    const p = encodePlanes([START])
    const plane = (i: number) => p.subarray(i * 64, i * 64 + 64)
    expect(plane(0).reduce((a, b) => a + b)).toBe(8) // nuestros peones
    expect(plane(0)[8]).toBe(1) // a2
    expect(plane(13).reduce((a, b) => a + b)).toBe(0) // sin historia
    for (const i of [104, 105, 106, 107, 111]) expect(plane(i)[0]).toBe(1)
    expect(plane(108)[0]).toBe(0)
  })
  it('con negras el tablero se voltea y la historia se ve desde su lado', () => {
    const p = encodePlanes(line('e4'))
    expect(p[108 * 64]).toBe(1)
    // Nuestro peón e7 está en «e2» desde el lado de negras.
    expect(p[12]).toBe(1)
    // Peón rival en e4 → «e5» volteado (casilla 36).
    expect(p[6 * 64 + 36]).toBe(1)
    // Historia: antes de e4, el peón rival estaba en e2 → «e7» (casilla 52).
    expect(p[(13 + 6) * 64 + 52]).toBe(1)
  })
})

describe('Maia-1 (red real)', () => {
  it('lee la red: 64 canales y 6 bloques con SE', () => {
    expect(net1100.channels).toBe(64)
    expect(net1100.residual.length).toBe(6)
    expect(net1100.residual[0].se).not.toBeNull()
  })
  it('abre con e4 o d4 y ve la partida igualada', () => {
    const probs = moveProbs(net1900, [START])
    expect(['e2e4', 'd2d4']).toContain(probs[0].uci)
    expect(probs[0].p).toBeGreaterThan(0.3)
    const { wdl } = evaluate(net1900, encodePlanes([START]))
    expect(Math.abs(wdl[0] - wdl[2])).toBeLessThan(0.3)
  })
  it('responde a 1.e4 con una defensa normal', () => {
    const probs = moveProbs(net1100, line('e4'))
    expect(['e7e5', 'c7c5', 'e7e6', 'd7d5', 'c7c6']).toContain(probs[0].uci)
  })
  it('recaptura la dama', () => {
    // 1.e4 e5 2.Qh5 Nc6 3.Qxe5+?? Nxe5
    const probs = moveProbs(net1100, line('e4', 'e5', 'Qh5', 'Nc6', 'Qxe5+'))
    expect(probs[0].uci).toBe('c6e5')
  })
  it('da el mate del pastor', () => {
    const probs = moveProbs(net1900, line('e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6'))
    expect(probs[0].uci).toBe('h5f7')
  })
  it('sin jugadas legales no elige nada', () => {
    const mate = line('f3', 'e5', 'g4', 'Qh4#')
    expect(moveProbs(net1100, mate)).toEqual([])
    expect(pickMaiaMove([])).toBeNull()
  })
})

describe('pickMaiaMove', () => {
  const probs = [
    { uci: 'e2e4', p: 0.5 },
    { uci: 'd2d4', p: 0.3 },
    { uci: 'g1f3', p: 0.1 },
  ]
  it('elige solo entre las jugadas cercanas a la favorita', () => {
    const seen = new Set(Array.from({ length: 50 }, (_, i) => pickMaiaMove(probs, () => i / 50)))
    expect(seen).toEqual(new Set(['e2e4', 'd2d4']))
  })
  it('la favorita sale más a menudo', () => {
    expect(pickMaiaMove(probs, () => 0)).toBe('e2e4')
    expect(pickMaiaMove(probs, () => 0.99)).toBe('d2d4')
  })
})
