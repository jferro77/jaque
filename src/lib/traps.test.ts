import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import list from '../content/trapIndex.json'
import { findBait } from '../content/baits'
import { assessTrap, baitOf, checkGuide, fenAfterSans, sansOf, trapBite, trapLines, trapSan, trapShare, type Guide, type GuideStats, type GuideTrap, type TrapCheck } from './guide'
import { followBook, openingBook } from './openingBook'
import { firstTraps, trapIndex } from './trapIndex'

const read = (f: string) => JSON.parse(readFileSync(`src/content/${f}.json`, 'utf8'))
const IDS = readdirSync('src/content/guides').map((f) => f.replace('.json', '')).sort()
const load = (id: string) => ({ guide: read(`guides/${id}`) as Guide, en: read(`guides-en/${id}`) as Record<string, string>, stats: read(`guide-stats/${id}`) as GuideStats })
const alien = load('alien').guide
const queen = alien.traps!.find((t) => t.id === 'dama-d4')!
const elephant = load('qgd').guide.traps!.find((t) => t.miss)!
/** Errores de la guía del Alien si su primera trampa cambia. */
const errors = (change: Partial<GuideTrap>) => checkGuide({ ...alien, traps: [{ ...queen, ...change }] }).errors.join('\n')

describe('trampas de las guías', () => {
  it('las del Alien están bien escritas', () => expect(errors({})).toBe(''))
  it('un cebo no puede ser la jugada que enseña la guía, ni empezar igual si pica y si no', () => {
    expect(errors({ bait: queen.best! })).toContain('no es un cebo')
    expect(errors({ dodge: queen.fall })).toContain('empiezan igual')
  })
  it('las tuyas dicen siempre lo que cuestan y la jugada buena', () => {
    expect(errors({ cost: undefined })).toContain('cost y best')
    expect(errors({ best: undefined })).toContain('cost y best')
    expect(errors({ best: 'a3' })).toContain('best tiene que ser')
  })
  it('acaban en jugada de quien puso el cebo, y miss es una jugada de quien pica', () => {
    expect(errors({ fall: sansOf(queen.fall).slice(0, -1).join(' ') })).toContain('acaba en jugada de quien puso el cebo')
    expect(errors({ miss: 1 })).toContain('miss es el error')
  })
  it('el error puede llegar una jugada más tarde', () => {
    const b = trapBite(elephant)
    expect(b.move).toBe(sansOf(elephant.fall)[elephant.miss!])
    expect(b.ply).toBe(sansOf(trapSan(elephant)).length + elephant.miss!)
    expect(trapLines(load('qgd').guide, elephant).fall.mistake).toBe(b.ply)
  })
})

describe('lo que mira el motor en una trampa', () => {
  const m = (san: string) => ({ fen: san, san })
  const t: TrapCheck = { where: 'x', theirs: false, cost: 50, best: m('best'), bait: m('bait'), fall: m('fall'), punish: m('punish'), last: m('last'), dodge: m('dodge'), rest: [] }
  /** [lo mejor que hay, lo que vale la jugada], para quien mueve. */
  const run = (change: Record<string, [number, number]> = {}, trap = t) => {
    const v: Record<string, [number, number]> = { best: [0, 0], bait: [0, -50], fall: [50, -400], punish: [400, 400], last: [400, 400], dodge: [50, 50], ...change }
    return assessTrap(trap, (f) => v[f][0], (_, s) => v[s][1]).join('\n')
  }
  it('vale si cuesta lo que dice y castiga de verdad', () => expect(run()).toBe(''))
  it('no vale si cuesta otra cosa o demasiado', () => {
    expect(run({ bait: [0, -140] })).toContain('cuesta 140, no 50')
    expect(run({ bait: [0, -200] })).toContain('demasiado')
  })
  it('no vale si quien pica no pierde nada, si el castigo no gana o si la salida es mala', () => {
    expect(run({ fall: [50, 0] })).toContain('no es picar')
    expect(run({ punish: [80, 80] })).toContain('no castiga')
    expect(run({ dodge: [50, -100] })).toContain('no es la buena')
  })
  it('en las del rival cuenta cómo acaba', () => {
    const theirs = { ...t, theirs: true, cost: undefined, best: undefined }
    expect(run({ punish: [80, 80] }, theirs)).toBe('')
    expect(run({ last: [80, 80] }, theirs)).toContain('no castiga')
  })
})

describe('el cebo en tus partidas', () => {
  const game = (san: string) => ({ id: 'g', moves: san.split(' '), userColor: alien.color, playedAt: 1 })
  it('se reconoce y no cuenta como salirse de la apertura; se sabe si picó', () => {
    const book = openingBook(alien)
    const fell = followBook(book, game(`${trapSan(queen)} ${queen.fall}`))
    expect(fell?.slip).toBeUndefined()
    expect(fell?.trap).toMatchObject({ trap: { id: queen.id }, ply: sansOf(queen.after).length, fell: true })
    expect(followBook(book, game(`${trapSan(queen)} ${queen.dodge}`))?.trap?.fell).toBe(false)
  })
  it('con el error más tarde, solo pica quien llega a él', () => {
    const g = load('qgd').guide
    const at = (san: string) => followBook(openingBook(g), { ...game(san), userColor: g.color })?.trap?.fell
    expect(at(`${trapSan(elephant)} ${elephant.fall}`)).toBe(true)
    expect(at(`${trapSan(elephant)} ${elephant.dodge}`)).toBe(false)
  })
  it('se encuentra en la guía de su apertura, solo con tu color', async () => {
    const before = sansOf(queen.after)
    expect((await findBait('white', before, queen.bait))?.trap.id).toBe(queen.id)
    expect(await findBait('black', before, queen.bait)).toBeNull()
    expect(await findBait('white', before, queen.best!)).toBeNull()
    expect(baitOf(alien, fenAfterSans(queen.after), queen.bait)?.id).toBe(queen.id)
  })
})

describe('la lista de «Poner trampas»', () => {
  it('está al día (node scripts/guides/trap-index.ts)', () => expect(list).toEqual(JSON.parse(JSON.stringify(trapIndex(IDS.map(load))))))
  it('todas tienen sus frecuencias contadas o se sabe que no se han visto', () => {
    for (const { guide, stats } of IDS.map(load)) for (const t of guide.traps ?? []) expect(stats.pos[trapBite(t).san], `${guide.id}/${t.id}`).toBeDefined()
  })
  it('las primeras son de aperturas distintas', () => {
    const first = firstTraps(trapIndex(IDS.map(load)).filter((t) => t.color === 'white'), 3)
    expect(new Set(first.map((t) => t.guide)).size).toBe(3)
  })
  it('sin partidas no hay cifra', () => expect(trapShare({ pos: {} } as unknown as GuideStats, queen)).toBeNull())
})
