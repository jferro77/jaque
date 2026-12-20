import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { dueCards, getProfile, gradeCard, JaqueDB, recordPuzzleAttempt, seenPuzzleIds, setSetting } from './db'
import { Rating } from './srs'

const t0 = new Date('2026-01-01T10:00:00Z')

describe('db', () => {
  it('perfil por defecto y actualización de rating', async () => {
    const d = new JaqueDB('t1')
    expect((await getProfile(d)).puzzle.rating).toBe(1000)
    const p = await recordPuzzleAttempt({ id: 'a', rating: 1000 }, true, d, t0)
    expect(p.puzzle.rating).toBeGreaterThan(1000)
    expect((await getProfile(d)).puzzle.rating).toBe(p.puzzle.rating)
    expect(await seenPuzzleIds(d)).toEqual(new Set(['a']))
  })

  it('un puzzle fallado entra en repaso', async () => {
    const d = new JaqueDB('t2')
    await recordPuzzleAttempt({ id: 'b', rating: 900 }, false, d, t0)
    const later = new Date(t0.getTime() + 24 * 3600_000)
    expect((await dueCards('puzzle', later, d)).map((c) => c.ref)).toEqual(['b'])
    expect(await dueCards('opening', later, d)).toEqual([])
  })

  it('gradeCard crea y aplaza la tarjeta', async () => {
    const d = new JaqueDB('t3')
    const c = await gradeCard('opening', 'opening:x#0', 'x', Rating.Good, d, t0)
    expect(c.due).toBeGreaterThan(t0.getTime())
    expect(await dueCards('opening', t0, d)).toEqual([])
  })

  it('MEJ-006: el tope de repasos reparte el atasco entre días', async () => {
    const d = new JaqueDB('t4')
    await setSetting('reviewCap', 2, d)
    for (const id of ['a', 'b', 'c']) await recordPuzzleAttempt({ id, rating: 900 }, false, d, t0)
    const later = new Date(t0.getTime() + 2 * 24 * 3600_000)
    const first = await dueCards('puzzle', later, d)
    expect(first).toHaveLength(2)
    await gradeCard('puzzle', first[0].id, first[0].ref, Rating.Good, d, later)
    // Hecho uno de dos: queda uno hoy, y el tercero espera a mañana.
    expect(await dueCards('puzzle', later, d)).toHaveLength(1)
    const tomorrow = new Date(later.getTime() + 24 * 3600_000)
    expect((await dueCards('puzzle', tomorrow, d)).length).toBeGreaterThanOrEqual(2)
  })
})
