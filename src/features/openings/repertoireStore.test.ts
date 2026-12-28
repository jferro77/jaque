import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { REPERTOIRES } from '../../content/repertoireData'
import { getSetting, JaqueDB, setSetting } from '../../lib/db'
import { startRep } from './repertoireStore'

vi.mock('./openingsData', async (load) => ({ ...(await load<object>()), loadOpenings: async () => [] }))

let d: JaqueDB
let n = 0
beforeEach(() => {
  d = new JaqueDB(`rep-${n++}`)
})
const linesOf = (id: string) => REPERTOIRES.find((r) => r.id === id)!.lines.length

describe('empezar una apertura recomendada', () => {
  it('mete sus líneas, devuelve la principal y queda elegida si no había otra', async () => {
    const main = await startRep('n2-w-londres', d)
    expect(await d.repertoire.count()).toBe(linesOf('n2-w-londres'))
    expect((await d.repertoire.get(main))?.name).toContain('Londres')
    expect(await getSetting('repertoireChoice', {}, d)).toEqual({ white: 'n2-w-londres' })
  })

  it('no quita ni cambia nada de lo que ya se tenía, y repetir no duplica', async () => {
    await setSetting('repertoireChoice', { white: 'n1-w-italiana' }, d)
    const main = await startRep('n1-w-italiana', d)
    await d.repertoire.update(main, { addedAt: 7 })
    await startRep('n2-w-londres', d)
    await startRep('n1-w-italiana', d)
    expect(await d.repertoire.count()).toBe(linesOf('n1-w-italiana') + linesOf('n2-w-londres'))
    expect((await d.repertoire.get(main))?.addedAt).toBe(7)
    expect(await getSetting('repertoireChoice', {}, d)).toEqual({ white: 'n1-w-italiana' })
  })
})
