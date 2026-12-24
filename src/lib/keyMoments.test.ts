import { describe, expect, it } from 'vitest'
import { keyMoments, rankMoments, type MomentMove } from './keyMoments'
import type { MoveClass } from './review'

/** Partida inventada: probabilidad de las blancas tras cada media jugada (empieza en 0,5). */
const game = (wp: number[], cls: Record<number, MoveClass> = {}, gap: Record<number, number> = {}): MomentMove[] =>
  wp.map((p, i) => ({ ply: i, cls: cls[i] ?? 'good', color: i % 2 ? 'b' : 'w', wpWhite: p, wpBefore: 0.5, gap: gap[i] }))
const flat = (p: number, n: number) => Array<number>(n).fill(p)

describe('momentos clave', () => {
  it('un fallo devuelto en el acto pesa menos que uno más pequeño que se queda', () => {
    const moves = game([...flat(0.5, 4), 0.1, 0.5, ...flat(0.5, 8), 0.25, ...flat(0.25, 8)])
    const ranked = rankMoments(moves)
    expect(ranked[0].ply).toBe(14)
    expect(ranked.find((x) => x.ply === 4)).toBeUndefined()
  })

  it('cambiar quién gana pesa más que agrandar una ventaja, aunque el salto sea menor', () => {
    const moves = game([...flat(0.5, 4), ...flat(0.72, 10), ...flat(0.98, 10)])
    expect(rankMoments(moves).map((x) => x.ply)).toEqual([4, 14])
  })

  it('nunca más de cinco, y en orden de partida', () => {
    const moves = game(Array.from({ length: 80 }, (_, i) => (Math.floor(i / 10) % 2 ? 0.8 : 0.2)))
    const k = keyMoments(moves)
    expect(k).toHaveLength(5)
    expect(k).toEqual([...k].sort((a, b) => a - b))
  })

  it('una partida tranquila completa tres con cambios pequeños; sin cambios no inventa ninguno', () => {
    const calm = game([...flat(0.5, 6), ...flat(0.56, 10), ...flat(0.62, 10), ...flat(0.69, 10), ...flat(0.75, 10)])
    expect(keyMoments(calm)).toHaveLength(3)
    expect(keyMoments(game(flat(0.5, 40)))).toEqual([])
    expect(keyMoments([])).toEqual([])
  })

  it('encontrar la única buena cuenta, salvo que sea el castigo del fallo anterior', () => {
    expect(keyMoments(game(flat(0.5, 20), { 8: 'great' }, { 8: 0.4 }))).toEqual([8])
    expect(keyMoments(game([...flat(0.5, 7), ...flat(0.9, 12)], { 8: 'great' }, { 8: 0.4 }))).toEqual([7])
  })

  it('no elige teoría ni jugadas forzadas', () => {
    expect(keyMoments(game([...flat(0.5, 4), ...flat(0.9, 10)], { 4: 'book' }))).toEqual([])
  })
})
