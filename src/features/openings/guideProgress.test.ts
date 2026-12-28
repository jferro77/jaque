import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { guidesInside } from '../../content/guideIndex'
import { REPERTOIRES } from '../../content/repertoireData'
import { getSetting, gradeCard, JaqueDB, setSetting } from '../../lib/db'
import { GUIDE_KEY, guideTurn, type Guide } from '../../lib/guide'
import { openingCardId } from '../../lib/openings'
import { SLOT_COLOR } from '../../lib/repertoire'
import { Rating } from '../../lib/srs'
import { claimDevice, memoryRemote, sync } from '../../lib/sync'
import { learnGuideLine, markGuidePart, repLine } from './guideStore'
import { startRep } from './repertoireStore'

vi.mock('./openingsData', async (load) => ({ ...(await load<object>()), loadOpenings: async () => [] }))

/**
 * Cuando un repertorio que ya se estaba aprendiendo gana una guía a fondo, nada de lo guardado se pierde ni cambia, y
 * llega igual a otro dispositivo. Vale para todas las guías nuevas: se buscan solas.
 */
const guides = Object.values(import.meta.glob<Guide>('../../content/guides/*.json', { eager: true, import: 'default' }))
const CASES = guides
  .map((g) => ({ id: g.id, g, reps: REPERTOIRES.filter((r) => guidesInside(SLOT_COLOR[r.slot], r.lines).some((x) => x.id === g.id)).map((r) => r.id) }))
  .filter((c) => c.reps.length)

const all = async (d: JaqueDB) => ({
  lines: await d.repertoire.orderBy('id').toArray(),
  cards: await d.cards.orderBy('id').toArray(),
  settings: await d.settings.orderBy('key').toArray(),
})

describe('el progreso de antes se conserva', () => {
  it('hay casos que comprobar', () => expect(CASES.map((c) => c.id)).toContain('alapin'))

  it.each(CASES)('$id', async ({ id, g, reps }) => {
    const remote = memoryRemote()
    const a = new JaqueDB(`keep-a-${id}`)
    const b = new JaqueDB(`keep-b-${id}`)
    const t0 = Date.now() - 30 * 86_400_000
    // Antes: los repertorios elegidos y sus líneas ya repasadas dos veces, con algún fallo.
    for (const r of reps) await startRep(r, a)
    await setSetting('repertoireChoice', { white: reps.at(-1) }, a, t0)
    const color = g.color
    for (const l of await a.repertoire.toArray())
      for (let i = 0; i < l.uci.length; i++)
        if (guideTurn(color, i)) for (const day of [0, 3]) await gradeCard('opening', openingCardId(l.id, i), l.id, (i + day) % 5 === 4 ? Rating.Again : Rating.Good, a, new Date(t0 + day * 86_400_000))
    expect(await claimDevice('u1', a)).toBe('ok')
    await sync(remote, a, t0 + 4 * 86_400_000)
    const before = await all(a)
    expect(before.cards.length).toBeGreaterThan(10) // el repertorio más corto (Giuoco Piano del nivel 1) tiene 18

    // Ahora: aprende la guía entera.
    for (const l of g.lines) {
      await learnGuideLine(g, l, new Set(), a)
      await markGuidePart(g.id, `l:${l.id}`, a)
    }
    const after = await all(a)
    const line = new Map(after.lines.map((l) => [l.id, l]))
    for (const l of before.lines) expect(line.get(l.id)).toEqual(l)
    const shared = new Set(g.lines.map((l) => repLine(g, l).id))
    const card = new Map(after.cards.map((c) => [c.id, c]))
    for (const c of before.cards) {
      const now = card.get(c.id)!
      // Una línea idéntica en los dos sitios es la misma: su repaso sigue donde iba, no empieza de cero.
      if (shared.has(c.ref)) expect(now.card.reps).toBeGreaterThanOrEqual(c.card.reps)
      else expect(now).toEqual(c)
    }
    expect(await getSetting('repertoireChoice', {}, a)).toEqual({ white: reps.at(-1) })

    // Otro dispositivo de la misma cuenta lo recibe todo, y el primero no pierde nada al volver a sincronizar.
    await sync(remote, a, Date.now() + 1000)
    expect(await claimDevice('u1', b)).toBe('ok')
    await sync(remote, b, Date.now() + 2000)
    expect(await all(b)).toEqual(await all(a))
    expect(Object.keys((await getSetting<{ done: object }>(GUIDE_KEY + g.id, { done: {} }, b)).done).length).toBe(g.lines.length)
    await sync(remote, a, Date.now() + 3000)
    expect(await all(a)).toEqual(await all(b))
  })
})
