import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import danes from '../../content/guides/danes.json'
import { db, getSetting } from '../../lib/db'
import type { Guide } from '../../lib/guide'
import { gradablePlies, learnGuideLine, markGuidePart, repLine, setGuideDepth } from './guideStore'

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
