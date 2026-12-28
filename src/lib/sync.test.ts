import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { getProfile, gradeCard, JaqueDB, recordPuzzleAttempt, setSetting } from './db'
import { Rating } from './srs'
import { computeStreak } from './streak'
import { makeXpEvent, xpSummary } from './xp'
import { exportData, importData } from './backup'
import quotaSql from '../../supabase/migrations/0004_quota.sql?raw'
import { claimDevice, hashString, memoryRemote, remoteStamp, stableStringify, sync, SYNC_SPECS, syncErrorMessage } from './sync'
import { DEFAULT_GLICKO, replayRating, SEED_RD, updateGlicko } from './glicko'
import { mergeAchievement, mergeCard, mergeSetting } from './syncSpecs'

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

  it('importar una copia vacía no borra el progreso de la nube', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('imp-a')
    await a.lessons.put({ lessonId: 'N1-TAC-01', step: 2, updatedAt: t0.getTime() })
    await a.lessons.put({ lessonId: 'N1-TAC-02', step: 4, updatedAt: t0.getTime() })
    expect(await claimDevice('u1', a)).toBe('ok')
    await sync(remote, a, later(1).getTime())
    expect(remote.rows.size).toBe(2)

    await importData(await exportData(new JaqueDB('imp-empty')), a)
    await sync(remote, a, later(2).getTime())
    const live = [...remote.rows.values()].filter((r) => !r.deleted)
    expect(live).toHaveLength(2)
    expect(await a.lessons.count()).toBe(2)

    const b = new JaqueDB('imp-b')
    expect(await claimDevice('u1', b)).toBe('ok')
    await sync(remote, b, later(3).getTime())
    expect((await b.lessons.orderBy('lessonId').toArray()).map((l) => l.lessonId)).toEqual(['N1-TAC-01', 'N1-TAC-02'])
  })

  it('una lección completada en A no se pierde si B, desfasado, avanza un paso después (M-15)', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('les-a')
    const b = new JaqueDB('les-b')
    await a.lessons.put({ lessonId: 'L1', step: 1, updatedAt: t0.getTime() })
    expect(await claimDevice('u1', a)).toBe('ok')
    await sync(remote, a, later(1).getTime())
    expect(await claimDevice('u1', b)).toBe('ok')
    await sync(remote, b, later(2).getTime())

    // A completa la lección y sube; B, sin conexión, avanza un paso (registro más nuevo, sin completedAt).
    await a.lessons.put({ lessonId: 'L1', step: 5, completedAt: later(3).getTime(), updatedAt: later(3).getTime() })
    await sync(remote, a, later(4).getTime())
    await b.lessons.put({ lessonId: 'L1', step: 2, updatedAt: later(5).getTime() })
    await sync(remote, b, later(6).getTime())
    await sync(remote, a, later(7).getTime())

    for (const d of [a, b]) {
      const l = (await d.lessons.get('L1'))!
      expect(l.completedAt).toBe(later(3).getTime())
      expect(l.step).toBe(5)
    }
    expect((remote.rows.get('lessons|L1')!.data as { completedAt?: number }).completedAt).toBe(later(3).getTime())
  })

  /** Dos dispositivos con la misma cuenta, ya sincronizados una vez (base común). */
  async function pair(name: string) {
    const remote = memoryRemote()
    const a = new JaqueDB(`${name}-a`)
    const b = new JaqueDB(`${name}-b`)
    await claimDevice('u1', a)
    await claimDevice('u1', b)
    return { remote, a, b }
  }

  it('JQ-018: un fallo de repaso en A no lo borra un «bien» posterior de B hecho desde un estado desfasado', async () => {
    const { remote, a, b } = await pair('card')
    await gradeCard('opening', 'opening:x#1', 'x', Rating.Good, a, t0)
    await sync(remote, a, later(1).getTime())
    await sync(remote, b, later(2).getTime())

    // Días después, sin conexión: A falla la tarjeta; B, más tarde, la acierta desde el estado anterior.
    const day = 24 * 60
    const failed = await gradeCard('opening', 'opening:x#1', 'x', Rating.Again, a, later(3 * day))
    const good = await gradeCard('opening', 'opening:x#1', 'x', Rating.Good, b, later(3 * day + 60))
    expect(failed.due).toBeLessThan(good.due)
    await sync(remote, a, later(3 * day + 61).getTime())
    await sync(remote, b, later(3 * day + 62).getTime())
    await sync(remote, a, later(3 * day + 63).getTime())

    // Antes ganaba el repaso más reciente (el «bien» de B) y el fallo se perdía.
    for (const d of [a, b]) expect((await d.cards.get('opening:x#1'))!.due).toBe(failed.due)
  })

  it('JQ-018: un logro desbloqueado sin conexión en los dos dispositivos conserva la primera fecha', async () => {
    const { remote, a, b } = await pair('ach')
    await sync(remote, a, t0.getTime())
    await sync(remote, b, t0.getTime())
    await a.achievements.put({ id: 'first-puzzle', at: later(1).getTime() })
    await b.achievements.put({ id: 'first-puzzle', at: later(5).getTime() })
    await sync(remote, a, later(6).getTime())
    await sync(remote, b, later(7).getTime())
    await sync(remote, a, later(8).getTime())
    for (const d of [a, b]) expect((await d.achievements.get('first-puzzle'))!.at).toBe(later(1).getTime())
  })

  it('JQ-018: el plan de hoy que ya se está haciendo en A no lo sustituye el que B genera al abrirse', async () => {
    const { remote, a, b } = await pair('plan')
    const plan = (day: string, tag: string) => ({ day, level: 1, minutes: 15, plan: { tasks: [{ kind: 'lesson', id: tag }] } })
    await setSetting('dayPlan', plan('2026-01-01', 'ayer'), a, t0.getTime())
    await sync(remote, a, later(1).getTime())
    await sync(remote, b, later(2).getTime())

    // Día siguiente: A genera el plan por la mañana y sincroniza; B abre la app más tarde y genera el suyo antes de sincronizar.
    const day = 24 * 60
    await setSetting('dayPlan', plan('2026-01-02', 'de-A'), a, later(day).getTime())
    await sync(remote, a, later(day + 1).getTime())
    await setSetting('dayPlan', plan('2026-01-02', 'de-B'), b, later(day + 60).getTime())
    await sync(remote, b, later(day + 61).getTime())
    await sync(remote, a, later(day + 62).getTime())
    for (const d of [a, b]) {
      const v = (await d.settings.get('dayPlan'))!.value as ReturnType<typeof plan>
      expect(v.plan.tasks[0].id).toBe('de-A')
    }

    // Un cambio de ajustes (otros minutos) sí rehace el plan: gana el más reciente, como el resto de ajustes.
    await setSetting('dayPlan', { ...plan('2026-01-02', 'de-B-30'), minutes: 30 }, b, later(day + 90).getTime())
    await setSetting('dailyGoal', 50, a, later(day + 80).getTime())
    await setSetting('dailyGoal', 30, b, later(day + 85).getTime())
    await sync(remote, b, later(day + 91).getTime())
    await sync(remote, a, later(day + 92).getTime())
    expect(((await a.settings.get('dayPlan'))!.value as ReturnType<typeof plan>).plan.tasks[0].id).toBe('de-B-30')
    expect((await a.settings.get('dailyGoal'))!.value).toBe(30)
  })

  it('JQ-018: las fusiones son conmutativas', () => {
    const card = (due: number, reps: number) => ({ id: 'c', card: { reps }, due })
    expect(mergeCard(card(1, 1), card(2, 5))).toEqual(card(1, 1))
    expect(mergeCard(card(2, 5), card(1, 1))).toEqual(card(1, 1))
    expect(mergeCard(card(1, 1), card(1, 3))).toEqual(mergeCard(card(1, 3), card(1, 1)))
    const ach = (at: number) => ({ id: 'x', at })
    expect(mergeAchievement(ach(5), ach(3))).toEqual(mergeAchievement(ach(3), ach(5)))
    const dp = (day: string, updatedAt: number, tag = 't') => ({ key: 'dayPlan', updatedAt, value: { day, level: 1, minutes: 15, tag } })
    expect(mergeSetting(dp('2026-01-02', 1), dp('2026-01-03', 0))).toEqual(dp('2026-01-03', 0))
    expect(mergeSetting(dp('2026-01-03', 0), dp('2026-01-02', 1))).toEqual(dp('2026-01-03', 0))
    expect(mergeSetting(dp('2026-01-02', 7, 'a'), dp('2026-01-02', 7, 'b'))).toEqual(mergeSetting(dp('2026-01-02', 7, 'b'), dp('2026-01-02', 7, 'a')))
    // Guías de apertura: se suma lo aprendido en los dos dispositivos y queda el nivel más alto.
    const gu = (depth: number, done: Record<string, number>, updatedAt: number) => ({ key: 'guide:danes', value: { depth, done }, updatedAt })
    expect(mergeSetting(gu(1, { 'l:a': 5 }, 9), gu(2, { 'l:b': 7 }, 3))).toEqual(gu(2, { 'l:a': 5, 'l:b': 7 }, 9))
    expect(mergeSetting({ key: 'dailyGoal', value: 1, updatedAt: 1 }, { key: 'dailyGoal', value: 2, updatedAt: 2 })).toBeNull()
  })

  it('importar una copia con un registro más nuevo lo actualiza en la nube; uno más viejo no', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('imp-c')
    await a.lessons.put({ lessonId: 'N1-TAC-01', step: 2, updatedAt: later(5).getTime() })
    await a.lessons.put({ lessonId: 'N1-TAC-02', step: 4, updatedAt: later(5).getTime() })
    await recordPuzzleAttempt({ id: 'p1', rating: 1000 }, true, a, t0)
    expect(await claimDevice('u1', a)).toBe('ok')
    await sync(remote, a, later(6).getTime())

    const src = new JaqueDB('imp-src')
    await src.lessons.put({ lessonId: 'N1-TAC-01', step: 7, completedAt: later(9).getTime(), updatedAt: later(9).getTime() })
    await src.lessons.put({ lessonId: 'N1-TAC-02', step: 1, updatedAt: t0.getTime() })
    await recordPuzzleAttempt({ id: 'p1', rating: 1000 }, true, src, t0)
    await recordPuzzleAttempt({ id: 'p2', rating: 1000 }, true, src, later(1))
    await importData(await exportData(src), a)

    expect((await a.lessons.get('N1-TAC-01'))!.step).toBe(7)
    expect((await a.lessons.get('N1-TAC-02'))!.step).toBe(4)
    expect(await a.puzzleAttempts.count()).toBe(2)
    await sync(remote, a, later(10).getTime())
    expect((remote.rows.get('lessons|N1-TAC-01')!.data as { step: number }).step).toBe(7)
    expect((remote.rows.get('lessons|N1-TAC-02')!.data as { step: number }).step).toBe(4)
    expect([...remote.rows.keys()].filter((k) => k.startsWith('puzzleAttempts|'))).toHaveLength(2)
  })

  it('JQ-018: importar una copia antigua no deshace repasos de tarjetas ni retrasa logros', async () => {
    const old = new JaqueDB('imp-old')
    await gradeCard('opening', 'opening:y#1', 'y', Rating.Good, old, t0)
    await old.achievements.put({ id: 'first-puzzle', at: later(1).getTime() })
    const backup = await exportData(old)

    const a = new JaqueDB('imp-new')
    await gradeCard('opening', 'opening:y#1', 'y', Rating.Good, a, t0)
    const now = await gradeCard('opening', 'opening:y#1', 'y', Rating.Good, a, later(60))
    await a.achievements.put({ id: 'first-puzzle', at: later(30).getTime() })
    await importData(backup, a)
    expect((await a.cards.get('opening:y#1'))!.due).toBe(now.due)
    expect((await a.achievements.get('first-puzzle'))!.at).toBe(later(1).getTime())
  })

  it('la migración de cuota admite exactamente las tablas de SYNC_SPECS', () => {
    const list = /tbl in \(([^)]*)\)/.exec(quotaSql)![1]
    const names = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1])
    expect(names.sort()).toEqual(SYNC_SPECS.map((s) => s.name).sort())
  })

  it('el error de cuota del servidor se explica en español', () => {
    expect(syncErrorMessage('Cuota de sincronización superada: máximo 20 MB por cuenta')).toMatch(/20 MB.*siguen guardados/is)
    expect(syncErrorMessage('Cuota de sincronización superada: máximo 50 000 registros por cuenta')).toMatch(/50 000/)
    expect(syncErrorMessage('Failed to fetch')).toBe('Failed to fetch')
  })

  it('con 5 000 intentos ya sincronizados, un cambio nuevo sube 1 fila sin leer la tabla entera', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('perf-a')
    const rows = Array.from({ length: 5000 }, (_, i) => ({
      puzzleId: `p${i}`,
      puzzleRating: 1000,
      solved: i % 2 === 0,
      ratingAfter: 1000,
      at: t0.getTime() + i,
    }))
    await a.puzzleAttempts.bulkAdd(rows)
    expect(await claimDevice('u1', a)).toBe('ok')
    expect((await sync(remote, a, later(1).getTime())).pushed).toBe(5000)
    expect((await sync(remote, a, later(2).getTime())).pushed).toBe(0)

    await recordPuzzleAttempt({ id: 'nuevo', rating: 1200 }, true, a, later(3))
    const spies = SYNC_SPECS.map((s) => vi.spyOn(a.table(s.name), 'toArray'))
    const r = await sync(remote, a, later(4).getTime())
    // El intento y el perfil (el intento cambia el rating).
    expect(r.pushed).toBe(2)
    expect(remote.rows.has(`puzzleAttempts|${later(3).getTime()}:nuevo`)).toBe(true)
    for (const sp of spies) expect(sp).not.toHaveBeenCalled()
    // Las marcas de cambios se han consumido.
    expect(await a.syncMeta.where('id').startsWith('d|').count()).toBe(0)
  })

  it('los borrados, vaciados y modify también se suben', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('marks-a')
    await a.xp.bulkPut([makeXpEvent('puzzle', 5, 'x1', t0), makeXpEvent('puzzle', 5, 'x2', later(1))])
    await a.lessons.bulkPut([
      { lessonId: 'L1', step: 1, updatedAt: t0.getTime() },
      { lessonId: 'L2', step: 1, updatedAt: t0.getTime() },
    ])
    await claimDevice('u1', a)
    await sync(remote, a, later(2).getTime())
    await a.lessons.where('lessonId').equals('L1').modify({ step: 5, updatedAt: later(3).getTime() })
    await a.lessons.delete('L2')
    await a.xp.clear()
    const r = await sync(remote, a, later(4).getTime())
    expect(r.pushed).toBe(4)
    expect((remote.rows.get('lessons|L1')!.data as { step: number }).step).toBe(5)
    expect(remote.rows.get('lessons|L2')!.deleted).toBe(true)
    expect([...remote.rows.values()].filter((x) => x.tbl === 'xp' && !x.deleted)).toHaveLength(0)
  })

  it('un cambio hecho mientras se sube no se pierde', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('race-a')
    await claimDevice('u1', a)
    await sync(remote, a, later(1).getTime())
    await setSetting('x', 1, a, later(2).getTime())
    const push = remote.push.bind(remote)
    remote.push = async (batch) => {
      await setSetting('x', 2, a, later(3).getTime())
      return push(batch)
    }
    await sync(remote, a, later(4).getTime())
    remote.push = push
    await sync(remote, a, later(5).getTime())
    expect((remote.rows.get('settings|x')!.data as { value: number }).value).toBe(2)
  })

  it('un reloj muy adelantado en otro dispositivo no gana los conflictos', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('clock-a')
    const b = new JaqueDB('clock-b')
    await claimDevice('u1', a)
    await claimDevice('u1', b)
    await setSetting('dailyGoal', 10, a, t0.getTime())
    await sync(remote, a, later(1).getTime())
    await sync(remote, b, later(1).getTime())
    // A tiene el reloj 3 días adelantado; B cambia lo mismo después (en tiempo real).
    const skew = 3 * 24 * 3600_000
    await setSetting('dailyGoal', 30, a, later(2).getTime() + skew)
    await sync(remote, a, later(3).getTime() + skew)
    await setSetting('dailyGoal', 50, b, later(4).getTime())
    await sync(remote, b, later(5).getTime())
    await sync(remote, a, later(6).getTime() + skew)
    for (const d of [a, b]) expect((await d.settings.get('dailyGoal'))!.value).toBe(50)
    // Con relojes normales, el más reciente sigue ganando.
    expect(remoteStamp({ tbl: 's', key: 'k', data: null, deleted: false, client_ts: later(5).getTime() }, later(4).getTime())).toBe(later(5).getTime())
  })

  it('el rating de puzzles jugados sin conexión en dos dispositivos cuenta todos los intentos', async () => {
    const remote = memoryRemote()
    const a = new JaqueDB('glicko-a')
    const b = new JaqueDB('glicko-b')
    await claimDevice('u1', a)
    await claimDevice('u1', b)
    await sync(remote, a, t0.getTime())
    await sync(remote, b, t0.getTime())
    await recordPuzzleAttempt({ id: 'a1', rating: 1200 }, true, a, later(1))
    await recordPuzzleAttempt({ id: 'b1', rating: 1300 }, true, b, later(2))
    await recordPuzzleAttempt({ id: 'a2', rating: 1100 }, true, a, later(3))
    await recordPuzzleAttempt({ id: 'b2', rating: 900 }, false, b, later(4))
    await sync(remote, a, later(5).getTime())
    await sync(remote, b, later(6).getTime())
    await sync(remote, a, later(7).getTime())
    const all = await a.puzzleAttempts.toArray()
    expect(all).toHaveLength(4)
    const expected = replayRating(all)
    for (const d of [a, b]) expect((await getProfile(d)).puzzle).toEqual(expected)
    // Antes ganaba el perfil de B y los dos aciertos de A no contaban.
    expect(expected.rating).toBeGreaterThan(replayRating(all.filter((x) => x.puzzleId.startsWith('b'))).rating)
  })

  it('replayRating: rehace el rating en orden y deduce el inicial sembrado', () => {
    const seed = { rating: 1600, rd: SEED_RD, vol: 0.06 }
    const tries = [
      { puzzleRating: 1700, solved: true, at: 3 },
      { puzzleRating: 1500, solved: false, at: 1 },
      { puzzleRating: 1650, solved: true, at: 2 },
    ]
    let g = seed
    const withAfter = [...tries]
      .sort((x, y) => x.at - y.at)
      .map((t) => {
        g = updateGlicko(g, t.puzzleRating, t.solved ? 1 : 0)
        return { ...t, ratingAfter: g.rating }
      })
    expect(replayRating(tries, seed)).toEqual(g)
    // Sin semilla guardada, la deduce del primer intento.
    expect(replayRating(withAfter).rating).toBeCloseTo(g.rating, 0)
    expect(replayRating([])).toEqual(DEFAULT_GLICKO)
  })

  it('no mezcla datos de otra cuenta', async () => {
    const d = new JaqueDB('sync-c')
    expect(await claimDevice('u1', d)).toBe('ok')
    expect(await claimDevice('u2', d)).toBe('other')
  })
})
