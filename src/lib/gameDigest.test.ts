import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { JaqueDB, type ImportedGame } from './db'
import { loadGameDigest } from './gameDigest'
import type { GameReview } from './review'

let n = 0
const dbs: JaqueDB[] = []
const open = () => {
  const d = new JaqueDB(`digest-${n++}`)
  dbs.push(d)
  return d
}
const game = (id: string) => ({ id, source: 'lichess', playedAt: 1, userColor: 'white', result: '1-0', moves: [], white: 'a', black: 'b' }) as unknown as ImportedGame
const side = { accuracy: 80, performance: 1500, counts: {} }
const review = (gameId: string) => ({ gameId, moves: [], white: side, black: side }) as unknown as GameReview

describe('resumen de partidas en memoria', () => {
  afterEach(() => Promise.all(dbs.splice(0).map((d) => d.delete())))

  it('no vuelve a leer si no ha cambiado nada, y sí tras cada cambio', async () => {
    const d = open()
    await d.games.bulkPut([game('1'), game('2')])
    await d.reviews.put(review('1'))
    const spy = vi.spyOn(d.reviews, 'toArray')
    const [a, b] = await Promise.all([loadGameDigest(d), loadGameDigest(d)])
    expect(a).toBe(b)
    expect(a).toMatchObject({ imported: 2, reviewed: 1, performances: [{ performance: 1500, playedAt: 1 }] })
    await d.settings.put({ key: 'x', value: 1, updatedAt: 0 }) // otras tablas no cuentan
    expect(await loadGameDigest(d)).toBe(a)
    expect(spy).toHaveBeenCalledTimes(1)

    await d.reviews.put(review('2'))
    expect((await loadGameDigest(d)).reviewed).toBe(2)
    await d.games.where('source').equals('lichess').delete()
    expect(await loadGameDigest(d)).toMatchObject({ imported: 0, reviewed: 0 })
  })

  it('ve lo escrito dentro de una transacción', async () => {
    const d = open()
    await d.games.put(game('1'))
    await loadGameDigest(d)
    await d.transaction('rw', d.games, d.reviews, async () => {
      await d.games.put(game('2'))
      await d.reviews.put(review('2'))
    })
    expect(await loadGameDigest(d)).toMatchObject({ imported: 2, reviewed: 1 })
  })
})
