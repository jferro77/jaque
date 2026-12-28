import { describe, expect, it } from 'vitest'
import { sanLineToUci } from '../lib/chess'
import { Chess } from '../lib/chessjs'
import { guidePositions } from '../lib/guideFactsBuild'
import type { Guide } from '../lib/guide'
import { lineId } from '../lib/openings'
import { SLOT_COLOR } from '../lib/repertoire'
import { repLineHash } from '../../scripts/lib/repLineHash'
import { GUIDES, guidesInside } from './guideIndex'
import { REPERTOIRES } from './repertoireData'
import KNOWN from './repertoireLines.json'

/**
 * El progreso de cada línea se guarda con sus jugadas: si una cambia, quien la estaba aprendiendo la pierde. Se pueden
 * añadir líneas (`node scripts/guides/repertoire-lines.ts`), pero no quitar ni cambiar una sin mover antes sus repasos.
 */
describe('las líneas publicadas de los repertorios no cambian', () => {
  it.each(Object.entries(KNOWN))('%s', (id, hashes) => {
    const rep = REPERTOIRES.find((r) => r.id === id)
    expect(rep).toBeDefined()
    const now = rep!.lines.map((l) => repLineHash(lineId(SLOT_COLOR[rep!.slot], sanLineToUci(new Chess().fen(), l.san.split(' ')))))
    expect(hashes.split(' ').filter((h) => !now.includes(h))).toEqual([])
    expect(now.length, 'hay líneas nuevas: node scripts/guides/repertoire-lines.ts').toBe(hashes.split(' ').length)
  })
  it('están todos', () => expect(Object.keys(KNOWN).sort()).toEqual(REPERTOIRES.map((r) => r.id).sort()))
})

describe('guías a fondo de una parte de un repertorio', () => {
  const guides = import.meta.glob<Guide>('./guides/*.json', { eager: true, import: 'default' })
  const pos = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

  it('la Alapin sale en los cinco repertorios que la juegan, y en ninguno más', () => {
    expect(REPERTOIRES.filter((r) => guidesInside(SLOT_COLOR[r.slot], r.lines).some((g) => g.id === 'alapin')).map((r) => r.id).sort()).toEqual(
      ['n1-w-escocesa', 'n1-w-italiana', 'n2-w-pianissimo', 'n3-w-pianissimo', 'n4-w-espanola'],
    )
  })

  it('la guía nunca manda jugar otra cosa que el repertorio', () => {
    for (const r of REPERTOIRES)
      for (const g of guidesInside(SLOT_COLOR[r.slot], r.lines)) {
        const taught = new Map(guidePositions(guides[`./guides/${g.id}.json`]).map((p) => [pos(p.fen), p.san]))
        for (const l of r.lines.filter((x) => x.san.startsWith(`${g.start} `))) {
          const c = new Chess()
          for (const san of l.san.split(' ')) {
            const mine = (c.turn() === 'w') === (g.color === 'white')
            const said = taught.get(pos(c.fen()))
            if (mine && said) expect(said, `${r.id} / ${g.id}: ${l.san}`).toBe(san)
            c.move(san)
          }
        }
      }
  })

  it('las defensas no se ofrecen: contestan a un gambito, no a tu repertorio', () => {
    for (const g of GUIDES.filter((x) => x.against)) expect(guidesInside(g.color, [{ san: `${g.start} Nf6` }]).some((x) => x.id === g.id)).toBe(false)
  })
})
