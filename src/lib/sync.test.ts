import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { getProfile, gradeCard, JaqueDB, recordPuzzleAttempt, setSetting } from './db'
import { Rating } from './srs'
import { computeStreak } from './streak'
import { makeXpEvent, xpSummary } from './xp'
import { claimDevice, hashString, memoryRemote, stableStringify, sync } from './sync'

const t0 = new Date('2026-01-01T10:00:00Z')
const later = (min: number) => new Date(t0.getTime() + min * 60_000)

async function snapshot(d: JaqueDB) {
  const attempts = (await d.puzzleAttempts.toArray()).map(({ id: _id, ...a }) => a).sort((a, b) => a.at - b.at)
  return {
    profile: await getProfile(d),
    cards: await d.cards.orderBy('id').toArray(),
    repertoire: await d.repertoire.orderBy('id').toArray(),
    lessons: await d.lessons.orderBy('lessonId').toArray(),
    settings: await d.settings.orderBy('key').toArray(),
    attempts,
  }
}

describe('sync', () => {
  it('stableStringify ignora el orden de claves', () => {
    expect(stableStringify({ b: 1, a: [1, { d: 2, c: new Date(0) }] })).toBe(
      stableStringify({ a: [1, { c: '1970-01-01T00:00:00.000Z', d: 2 }], b: 1 }),
    )
    expect(hashString('a')).not.toBe(hashString('b'))
  })

  it('dos dispositivos con la misma cuenta acaban con el mismo progreso', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('sync-a')
    const b = new JaqueDB('sync-b')

    // A juega offline: puzzles, una lección y una línea de repertorio.
    await recordPuzzleAttempt({ id: 'p1', rating: 1000 }, false, a, t0)
    await recordPuzzleAttempt({ id: 'p2', rating: 1100 }, true, a, later(1))
    await a.lessons.put({ lessonId: 'N1-TAC-02', step: 3, completedAt: later(2).getTime(), updatedAt: later(2).getTime() })
    await a.repertoire.put({ id: 'w:e2e4', name: 'Italiana', eco: 'C50', color: 'white', uci: ['e2e4'], addedAt: t0.getTime() })
    await setSetting('dailyGoal', 20, a, t0.getTime())
    expect(await claimDevice('u1', a)).toBe('ok')
    await sync(remote, a, later(3).getTime())

    // B entra con la misma cuenta y descarga todo.
    expect(await claimDevice('u1', b)).toBe('ok')
    const r = await sync(remote, b, later(4).getTime())
    expect(r.applied).toBeGreaterThan(0)
    expect(r.pushed).toBe(0)
    expect(await snapshot(b)).toEqual(await snapshot(a))
    expect((await b.cards.get('puzzle:p1'))!.card.due).toBeInstanceOf(Date)

    // B sigue: repasa la tarjeta y borra la línea. A también juega otro puzzle.
    await gradeCard('puzzle', 'puzzle:p1', 'p1', Rating.Good, b, later(10))
    await b.repertoire.delete('w:e2e4')
    await recordPuzzleAttempt({ id: 'p3', rating: 900 }, true, a, later(11))
    await sync(remote, b, later(12).getTime())
    await sync(remote, a, later(13).getTime())
    await sync(remote, b, later(14).getTime())

    const sa = await snapshot(a)
    expect(await snapshot(b)).toEqual(sa)
    expect(sa.repertoire).toEqual([])
    expect(sa.attempts.map((x) => x.puzzleId)).toEqual(['p1', 'p2', 'p3'])
    expect(sa.cards[0].card.reps).toBe(2)
    // A tenía el perfil más reciente (puzzle p3) y gana el conflicto.
    expect(sa.profile.updatedAt).toBe(later(11).getTime())

    // Una sincronización sin cambios no sube nada.
    expect((await sync(remote, a, later(20).getTime())).pushed).toBe(0)
  })

  it('XP, racha y récords ganados offline en dos dispositivos se suman', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('sync-xa')
    const b = new JaqueDB('sync-xb')
    await claimDevice('u1', a)
    await claimDevice('u1', b)
    const day = (d: number) => new Date(2026, 0, d, 12)
    // Días alternos en cada dispositivo, sin sincronizar entre medias.
    for (const d of [1, 3, 5]) await a.xp.put(makeXpEvent('puzzle', 10, `a${d}`, day(d)))
    for (const d of [2, 4, 6]) await b.xp.put(makeXpEvent('lesson', 20, `b${d}`, day(d)))
    await a.runs.put({ id: 'r1', mode: 'rush3', score: 14, mistakes: 3, at: day(5).getTime(), durationMs: 180_000 })
    await b.achievements.put({ id: 'streak-1', at: day(3).getTime() })
    for (const [d, n] of [[a, 1], [b, 2], [a, 3]] as const) await sync(remote, d, day(7).getTime() + n)

    for (const d of [a, b]) {
      const ev = await d.xp.toArray()
      expect(xpSummary(ev, 50, '2026-01-06').total).toBe(90)
      expect(computeStreak(ev.map((e) => e.day), '2026-01-06').current).toBe(6)
      expect(await d.runs.count()).toBe(1)
      expect(await d.achievements.count()).toBe(1)
    }
  })

  it('no mezcla datos de otra cuenta', async () => {
    const d = new JaqueDB('sync-c')
    expect(await claimDevice('u1', d)).toBe('ok')
    expect(await claimDevice('u2', d)).toBe('other')
  })
})
