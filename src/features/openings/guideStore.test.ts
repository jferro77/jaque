import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import danes from '../../content/guides/danes.json'
import { db, getSetting } from '../../lib/db'
import type { Guide } from '../../lib/guide'
import { gradablePlies, gradeRecall, learnGuideLine, markGuidePart, repLine, setGuideDepth } from './guideStore'

const guide = danes as unknown as Guide
const line = (id: string) => guide.lines.find((l) => l.id === id)!
const cards = async (ref: string) => (await db.cards.where('ref').equals(ref).primaryKeys()).map((k) => Number(String(k).split('#')[1])).sort((a, b) => a - b)

beforeEach(async () => {
  await Promise.all([db.repertoire.clear(), db.cards.clear(), db.settings.clear()])
})

describe('guía y repertorio', () => {
  it('la línea aprendida entra en el repertorio y solo se repasan sus jugadas propias', async () => {
    const l = line('d6-bg4')
    await learnGuideLine(guide, l, new Set())
    const rep = repLine(guide, l)
    expect(await db.repertoire.get(rep.id)).toMatchObject({ repId: 'g:danes', color: 'white' })
    const mine = await cards(rep.id)
    expect(mine[0]).toBeGreaterThan(l.from)
    expect(mine.every((i) => i % 2 === 0)).toBe(true)
    // El repaso no crea tarjetas de las jugadas comunes.
    expect(await gradablePlies(rep, [0, 2, 4, ...mine])).toEqual(mine)
  })
  it('la principal se repasa entera', async () => {
    await learnGuideLine(guide, line('principal'), new Set())
    expect((await cards(repLine(guide, line('principal')).id))[0]).toBe(0)
  })
  it('jugarla de memoria apunta solo las jugadas pasadas; una sin aprender no deja nada', async () => {
    const l = line('principal')
    const { id } = repLine(guide, l)
    await gradeRecall(id, new Set([0]))
    expect(await db.cards.count()).toBe(0)
    await learnGuideLine(guide, l, new Set())
    const reps = async () => new Map((await db.cards.toArray()).map((c) => [Number(c.id.split('#')[1]), c.card.reps]))
    await gradeRecall(id, new Set([4]), { from: 3, to: 7 })
    const a = await reps()
    expect([a.get(0), a.get(2), a.get(4), a.get(6), a.get(8)]).toEqual([1, 1, 2, 2, 1])
    // Por el mismo camino otra vez: lo acertado que aún no tocaba no cuenta; lo fallado, sí.
    await gradeRecall(id, new Set([2]), { dueOnly: true })
    const b = await reps()
    expect([b.get(0), b.get(2), b.get(8)]).toEqual([1, 2, 1])
  })
  it('una línea que ya tenías se queda como estaba', async () => {
    const rep = { ...repLine(guide, line('no-nc6')), name: 'La mía', repId: undefined, addedAt: 1 }
    await db.repertoire.put(rep)
    await learnGuideLine(guide, line('no-nc6'), new Set())
    expect(await db.repertoire.get(rep.id)).toMatchObject({ name: 'La mía', addedAt: 1 })
    expect(await gradablePlies(rep, [0, 2])).toEqual([0, 2])
  })
  it('cambiar de nivel no borra lo hecho', async () => {
    await setGuideDepth('danes', 1)
    await markGuidePart('danes', 'l:principal')
    await setGuideDepth('danes', 3)
    expect(await getSetting('guide:danes', null)).toMatchObject({ depth: 3, done: { 'l:principal': expect.any(Number) } })
  })
})
