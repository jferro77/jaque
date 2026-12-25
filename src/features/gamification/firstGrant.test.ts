import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../account/syncStore', () => ({ SYNCED_EVENT: 'jaque:synced' }))
vi.stubGlobal('window', new EventTarget())

const { db } = await import('../../lib/db')
const { ACHIEVEMENT_SET, announceAchievements, award, initCollection, loadGami, XP_EVENT } = await import('./store')
const { newlyUnlocked } = await import('../../lib/achievements')
const { fakeAttempts, fakeGames } = await import('../../lib/testHistory')
const { refreshGameStats } = await import('../../lib/gameStatsCache')
type XpAward = import('./store').XpAward

const seen: XpAward[] = []
window.addEventListener(XP_EVENT, (e) => seen.push((e as CustomEvent<XpAward>).detail))

/** Un dispositivo que ya usaba la app: historial, vitrina creada y los logros de antes ganados. */
async function oldDevice() {
  const items = fakeGames(150, 2)
  await db.games.bulkPut(items.map((i) => i.game))
  await db.reviews.bulkPut(items.map((i) => i.review))
  await db.puzzleAttempts.bulkPut(fakeAttempts(160, 2))
  // Resumen de partidas de la versión anterior: sin los datos nuevos.
  await db.syncMeta.put({ id: 'gameStatsCache', value: JSON.stringify({ gamesAnalyzed: 150, bestGameAccuracy: 90, brilliantsTotal: 20, bestUpset: 119 }) })
  await db.settings.put({ key: 'collection', value: { unlocked: {}, equipped: {}, equippedAt: 0 }, updatedAt: 1 })
  const isNew = /^(sac|duo|clean|perfect|comeback|giants|wins|mates|smother|long|coach|theory|endwin|endclean|hard|run|tools|days)-/
  const old = newlyUnlocked((await loadGami()).stats, []).filter((a) => !isNew.test(a.id))
  await db.achievements.bulkPut(old.map((a) => ({ id: a.id, at: 5 })))
  return old.map((a) => a.id)
}

describe('logros nuevos al actualizar', () => {
  beforeEach(async () => {
    await Promise.all(db.tables.map((t) => t.clear()))
    await db.syncMeta.put({ id: 'xpBackfill', value: 'x' })
    seen.length = 0
  })

  it('los ya cumplidos se conceden con un solo aviso, sin XP y sin tocar los ganados', async () => {
    const old = await oldDevice()
    const xp = (await loadGami()).xp.total
    await initCollection()
    expect(seen).toHaveLength(1)
    expect(seen[0]).toMatchObject({ amount: 0, bulk: true })
    const fresh = seen[0].achievements.map((a) => a.id)
    expect(fresh.length).toBeGreaterThan(1)
    expect(fresh.length).toBeLessThan(14)
    expect(seen[0].items).toEqual([])
    const after = await loadGami()
    expect(after.xp.total).toBe(xp)
    for (const id of old) expect(after.unlocked.get(id)).toBe(5)
    // Marcados: no se anuncian uno a uno a los amigos.
    const rows = await db.achievements.toArray()
    expect(rows.filter((r) => r.bulk).map((r) => r.id).sort()).toEqual([...fresh].sort())

    // Ni al volver a abrir ni al seguir jugando.
    await initCollection()
    await announceAchievements()
    expect(seen).toHaveLength(1)
    const a = await award('puzzle', 8)
    expect(a.bulk).toBe(false)
  })

  it('el que se gana jugando después lleva su aviso de siempre', async () => {
    await initCollection()
    expect(seen).toHaveLength(0)
    expect((await db.syncMeta.get('achievementSet'))?.value).toBe(ACHIEVEMENT_SET)
    const [g] = fakeGames(1)
    await db.games.put({ ...g.game, result: '1-0', moves: Array(140).fill('x'), termination: 'resign', blackRating: 1500 })
    await refreshGameStats()
    await announceAchievements()
    expect(seen.map((s) => [s.bulk, s.achievements.map((a) => a.id)])).toEqual([[false, ['long-1']]])
    expect((await db.achievements.get('long-1'))?.bulk).toBeUndefined()
  })

  it('un historial que llega de golpe (importar partidas, otro dispositivo) también va en un aviso', async () => {
    await initCollection()
    const items = fakeGames(150, 3)
    await db.games.bulkPut(items.map((i) => i.game))
    await db.reviews.bulkPut(items.map((i) => i.review))
    await refreshGameStats()
    await announceAchievements()
    expect(seen).toHaveLength(1)
    expect(seen[0].bulk).toBe(true)
  })
})
