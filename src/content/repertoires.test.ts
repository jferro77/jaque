import { describe, expect, it } from 'vitest'
import { sanLineToUci } from '../lib/chess'
import { Chess } from '../lib/chessjs'
import { guidePositions } from '../lib/guideFactsBuild'
import type { Guide } from '../lib/guide'
import { lineId } from '../lib/openings'
import { SLOT_COLOR } from '../lib/repertoire'
import { repLineHash } from '../../scripts/lib/repLineHash'
import { GUIDES, guidesInside, guidesMet } from './guideIndex'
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

  it('lo que te puedes encontrar con 1…e5 sale en los repertorios que lo juegan, también en el nivel 1', () => {
    const of = REPERTOIRES.filter((r) => guidesMet(SLOT_COLOR[r.slot], r.lines).length)
    expect(of.length).toBeGreaterThan(0)
    for (const r of REPERTOIRES) {
      const e5 = SLOT_COLOR[r.slot] === 'black' && r.lines.some((l) => l.san.startsWith('e4 e5 '))
      expect(guidesMet(SLOT_COLOR[r.slot], r.lines).map((g) => g.id), r.id).toEqual(e5 ? ['contra-alfil', 'contra-vienesa'] : [])
    }
    expect(of.map((r) => r.id)).toContain('n1-e4-doscaballos')
  })

  it('contra 2.Ac4 y 2.Cc3 se enseña lo mismo por cualquier orden, y lo mismo que en las otras guías de negras', () => {
    const seen = new Map<string, string>()
    // La Petrov del Stafford y las defensas de otras aperturas también se miran: la misma posición, la misma jugada.
    const all = GUIDES.filter((g) => g.color === 'black').sort((a, b) => Number(!!b.met) - Number(!!a.met))
    for (const g of all)
      for (const p of guidePositions(guides[`./guides/${g.id}.json`])) {
        const was = seen.get(pos(p.fen))
        if (was && was.split(' ')[0] !== g.id) expect(p.san, `${g.id} / ${was}: ${p.fen}`).toBe(was.split(' ')[1])
        else if (g.met) seen.set(pos(p.fen), `${g.id} ${p.san}`)
      }
  })

  it('las defensas no se ofrecen: contestan a un gambito, no a tu repertorio', () => {
    for (const g of GUIDES.filter((x) => x.against)) expect(guidesInside(g.color, [{ san: `${g.start} Nf6` }]).some((x) => x.id === g.id)).toBe(false)
  })
})
