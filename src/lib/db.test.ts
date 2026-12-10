import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { dueCards, getProfile, gradeCard, JaqueDB, recordPuzzleAttempt, seenPuzzleIds } from './db'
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
})
