import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Sin interfaz ni Supabase: solo la lógica de premios.
vi.mock('../account/syncStore', () => ({ SYNCED_EVENT: 'jaque:synced' }))
vi.stubGlobal('window', new EventTarget())

const { db, setSetting } = await import('../../lib/db')
const { award, loadGami, XP_EVENT } = await import('./store')
const { makeXpEvent } = await import('../../lib/xp')

describe('award', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((t) => t.clear()))
    await db.syncMeta.put({ id: 'xpBackfill', value: 'x' })
  })

  it('dos premios a la vez: un solo objetivo cumplido y un solo aumento de racha', async () => {
    await setSetting('dailyGoal', 20)
    // Ayer hubo actividad: la racha es 1 y hoy aún no cuenta.
    const yesterday = new Date(Date.now() - 86_400_000)
    await db.xp.put(makeXpEvent('puzzle', 10, undefined, yesterday))
    const seen: number[] = []
    const on = (e: Event) => seen.push((e as CustomEvent).detail.amount)
    window.addEventListener(XP_EVENT, on)
    const [a, b] = await Promise.all([award('rush', 15), award('rush', 15)])
    window.removeEventListener(XP_EVENT, on)
    expect([a.goalReached, b.goalReached].filter(Boolean)).toHaveLength(1)
    expect([a.streak, b.streak].filter((s) => s !== undefined)).toEqual([2])
    expect(seen).toEqual([15, 15])
    expect(b.data?.xp.today).toBe(30)
  })

  it('loadGami no lee las partidas ni sus análisis (usa el resumen guardado)', async () => {
    await loadGami() // la primera vez calcula y guarda el resumen
    const reviews = vi.spyOn(db.reviews, 'toArray')
    const games = vi.spyOn(db.games, 'toArray')
    await loadGami()
    await award('puzzle', 5)
    expect(reviews).not.toHaveBeenCalled()
    expect(games).not.toHaveBeenCalled()
    reviews.mockRestore()
    games.mockRestore()
  })

  it('un award lee el estado una sola vez', async () => {
    const xp = vi.spyOn(db.xp, 'toArray')
    await award('puzzle', 5)
    expect(xp).toHaveBeenCalledTimes(1)
    xp.mockRestore()
  })
})
