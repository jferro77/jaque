import { OPENINGS } from './openingIndex.ts'
import { describe, expect, it } from 'vitest'
import { sanLineToUci } from '../lib/chess'
import { Chess } from '../lib/chessjs'
import { guidePositions } from '../lib/guideFactsBuild'
import { fenAfterSans, type Guide } from '../lib/guide'
import { lineId } from '../lib/openings'
import { SLOT_COLOR } from '../lib/repertoire'
import { repLineHash } from '../../scripts/lib/repLineHash'
import { GUIDES, guidesInside, guidesMet } from './guideIndex'
import { REPERTOIRES } from './repertoireData'
import KNOWN from './repertoireLines.json'

/**
 * El progreso de cada línea se guarda con sus jugadas: si una cambia, quien la estaba aprendiendo la pierde. Se pueden
 * añadir líneas (`node scripts/guides/repertoire-lines.ts`), pero no quitar ninguna; si una cambia, las jugadas de antes van en
 * su `was` y quien las tenía las conserva.
 */
describe('las líneas publicadas de los repertorios no cambian', () => {
  it.each(Object.entries(KNOWN))('%s', (id, hashes) => {
    const rep = REPERTOIRES.find((r) => r.id === id)
    expect(rep).toBeDefined()
    const now = rep!.lines
      .flatMap((l) => [l.san, ...(l.was ?? [])])
      .map((san) => repLineHash(lineId(SLOT_COLOR[rep!.slot], sanLineToUci(new Chess().fen(), san.split(' ')))))
    expect(hashes.split(' ').filter((h) => !now.includes(h))).toEqual([])
    expect(now.length, 'hay líneas nuevas: node scripts/guides/repertoire-lines.ts').toBe(hashes.split(' ').length)
  })
  it('están todos', () => expect(Object.keys(KNOWN).sort()).toEqual(REPERTOIRES.map((r) => r.id).sort()))
})

describe('guías a fondo de una parte de un repertorio', () => {
  const guides = import.meta.glob<Guide>('./guides/*.json', { eager: true, import: 'default' })
  const pos = (fen: string) => fen.split(' ').slice(0, 4).join(' ')
  const ITALIAN = pos(fenAfterSans('e4 e5 Nf3 Nc6 Bc4'))
  const SPANISH = pos(fenAfterSans('e4 e5 Nf3 Nc6 Bb5'))
  /** Donde se separan las cuatro Sicilianas: …e6 (Kan …a6, Taimanov …Cc6) y …d6 (Dragón …g6, Najdorf …a6). */
  const SICILIANS = ['e4 c5 Nf3', 'e4 c5 Nc3', 'e4 c5 Nf3 e6 d4 cxd4 Nxd4', 'e4 c5 Nf3 e6 Nc3', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3'].map((l) => pos(fenAfterSans(l)))
  const seenIn = new Map<string, ReturnType<typeof guidePositions>>()
  const positions = (id: string) => {
    if (!seenIn.has(id)) seenIn.set(id, guidePositions(guides[`./guides/${id}.json`]))
    return seenIn.get(id)!
  }
  /** Con 1.d4 Cf6 y …e6: …Ab4+ (Nimzoindia) o …b6 (India de Dama) tras 3.Cf3, y …d5 o …b6 tras 2.Cf3 y 3.g3. */
  const INDIANS = ['d4 Nf6 c4 e6 Nf3', 'd4 Nf6 Nf3 e6 g3'].map((l) => pos(fenAfterSans(l)))
  /** Lo que enseña cada guía en cada posición; se recorre una sola vez, que son miles de jugadas. */
  const memo = new Map<string, Map<string, string[]>>()
  const taughtBy = (id: string) => {
    let taught = memo.get(id)
    if (!taught) {
      const guide = guides[`./guides/${id}.json`]
      memo.set(id, (taught = new Map(positions(id).map((p) => [pos(p.fen), [p.san]]))))
      for (const l of guide.lines) for (const [at, sans] of Object.entries(l.also ?? {})) taught.get(pos(fenAfterSans(at)))?.push(...sans)
    }
    return taught
  }

  it('la Alapin sale en los cinco repertorios que la juegan, y en ninguno más', () => {
    expect(REPERTOIRES.filter((r) => guidesInside(SLOT_COLOR[r.slot], r.lines).some((g) => g.id === 'alapin')).map((r) => r.id).sort()).toEqual(
      ['n1-w-escocesa', 'n1-w-italiana', 'n2-w-pianissimo', 'n3-w-pianissimo', 'n4-w-espanola'],
    )
  })

  it('la guía nunca manda jugar otra cosa que el repertorio', () => {
    for (const r of REPERTOIRES)
      for (const g of guidesInside(SLOT_COLOR[r.slot], r.lines)) {
        const taught = taughtBy(g.id)
        for (const l of r.lines.filter((x) => x.san.startsWith(`${g.start} `))) {
          const c = new Chess()
          for (const san of l.san.split(' ')) {
            const mine = (c.turn() === 'w') === (g.color === 'white')
            const said = taught.get(pos(c.fen()))
            if (mine && said) expect(said, `${r.id} / ${g.id}: ${l.san}`).toContain(san)
            c.move(san)
          }
        }
      }
  }, 20_000)

  it('el repertorio corto de una apertura juega lo mismo que su guía, por cualquier orden de jugadas', () => {
    for (const o of OPENINGS.filter((x) => x.guide && x.reps?.length)) {
      const guide = guides[`./guides/${o.guide}.json`]
      const taught = taughtBy(guide.id)
      let met = 0
      for (const r of REPERTOIRES.filter((x) => o.reps!.includes(x.id)))
        for (const l of r.lines) {
          const c = new Chess()
          for (const san of l.san.split(' ')) {
            const said = (c.turn() === 'w') === (guide.color === 'white') && taught.get(pos(c.fen()))
            if (said) {
              met++
              expect(said, `${r.id} / ${guide.id}: ${l.san}`).toContain(san)
            }
            c.move(san)
          }
        }
      expect(met, guide.id).toBeGreaterThan(0)
    }
  })

  it('lo que te puedes encontrar con 1…e5 y con la Siciliana sale en los repertorios que lo juegan, también en el nivel 1', () => {
    const of = REPERTOIRES.filter((r) => guidesMet(SLOT_COLOR[r.slot], r.lines).length)
    expect(of.length).toBeGreaterThan(0)
    for (const r of REPERTOIRES) {
      const plays = (start: string) => SLOT_COLOR[r.slot] === 'black' && r.lines.some((l) => l.san.startsWith(`${start} `))
      const nimzo = r.slot === 'white' && r.lines.some((l) => l.san.startsWith('d4 Nf6 c4 e6 Nc3 '))
      const met = [...(plays('e4 e5') ? ['contra-alfil', 'contra-vienesa'] : []), ...(plays('e4 c5') ? ['antisiciliana'] : []), ...(nimzo ? ['contra-nimzo'] : [])]
      expect(guidesMet(SLOT_COLOR[r.slot], r.lines).map((g) => g.id), r.id).toEqual(met)
    }
    expect(of.map((r) => r.id)).toEqual(expect.arrayContaining(['n1-e4-doscaballos', 'n4-e4-kan', 'n4-e4-taimanov', 'n5-e4-dragon', 'n5-e4-najdorf']))
  })

  it('contra 2.Ac4, 2.Cc3, la Italiana, la Española y la Siciliana se enseña lo mismo por cualquier orden, y lo mismo que en las otras guías de negras', () => {
    const seen = new Map<string, string>()
    // La Petrov del Stafford y las defensas de otras aperturas también se miran: la misma posición, la misma jugada.
    const own = ['doscaballos', 'piano', 'berlinesa', 'kan', 'taimanov', 'dragon', 'najdorf', 'nimzo', 'indiadama']
    const main = (g: (typeof GUIDES)[number]) => Number(!!g.met) * 2 + Number(own.includes(g.id))
    const all = GUIDES.filter((g) => g.color === 'black').sort((a, b) => main(b) - main(a))
    for (const g of all)
      for (const p of positions(g.id)) {
        const was = seen.get(pos(p.fen))
        // Tras 3.Ac4 se puede elegir: …Cf6 (Dos Caballos) o …Ac5 (Giuoco Piano, y el Evans que sale de ahí).
        // Tras 3.Ab5, también: …Cf6 (Berlinesa) o …a6 (lo corto que enseñan las otras dos).
        if (pos(p.fen) === ITALIAN || pos(p.fen) === SPANISH || SICILIANS.includes(pos(p.fen)) || INDIANS.includes(pos(p.fen))) continue
        if (was && was.split(' ')[0] !== g.id) expect(p.san, `${g.id} / ${was}: ${p.fen}`).toBe(was.split(' ')[1])
        else if (g.met || own.includes(g.id)) seen.set(pos(p.fen), `${g.id} ${p.san}`)
      }
  })

  it.each([
    ['la Siciliana', 'abierta', ['kan', 'taimanov', 'dragon', 'najdorf']],
    ['la Nimzoindia', 'contra-nimzo', ['nimzo', 'indiadama']],
  ])('%s, vista desde los dos lados: %s contesta lo que enseñan las de negras, y ninguna juega lo que otra da por error', (_, own, others) => {
    /** Lo que se juega en cada posición, y lo que se marca como error. */
    const walk = (g: Guide) => {
      const played = new Map<string, Set<string>>()
      const wrong = new Map<string, string>()
      for (const l of g.lines) {
        const c = new Chess()
        l.san.split(' ').forEach((san, i) => {
          const p = pos(c.fen())
          if (l.mistake === i) wrong.set(`${p} ${san}`, `${g.id}/${l.id}`)
          played.set(p, (played.get(p) ?? new Set()).add(san))
          c.move(san)
        })
      }
      return { played, wrong }
    }
    const white = walk(guides[`./guides/${own}.json`])
    for (const id of others) {
      const black = walk(guides[`./guides/${id}.json`])
      let shared = 0
      for (const [p, replies] of white.played) {
        if (p.split(' ')[1] !== 'b') continue
        for (const san of black.played.get(p) ?? []) {
          shared++
          expect([...replies], `${id} enseña ${san} y ${own} no lo contesta: ${p}`).toContain(san)
          expect(white.wrong.get(`${p} ${san}`), `${id} enseña un error: ${san}`).toBeUndefined()
        }
      }
      expect(shared, id).toBeGreaterThan(3)
      for (const [key, line] of black.wrong) {
        const cut = key.lastIndexOf(' ')
        if (key.split(' ')[1] === 'w') expect(white.played.get(key.slice(0, cut))?.has(key.slice(cut + 1)) ?? false, `${own} enseña ${line}`).toBe(false)
      }
    }
  })

  it('contra la Nimzoindia, la guía de blancas juega lo mismo que los repertorios que se la encuentran', () => {
    const taught = taughtBy('contra-nimzo')
    for (const r of REPERTOIRES.filter((x) => guidesMet(SLOT_COLOR[x.slot], x.lines).some((g) => g.id === 'contra-nimzo')))
      for (const l of r.lines) {
        const c = new Chess()
        for (const san of l.san.split(' ')) {
          const said = c.turn() === 'w' && l.san.startsWith('d4 Nf6 c4 e6 Nc3') ? taught.get(pos(c.fen())) : undefined
          if (said) expect(said, `${r.id}: ${l.san}`).toContain(san)
          c.move(san)
        }
      }
  })

  /** Lo que enseña una guía o un repertorio en todas sus líneas, también cuando el rival no llega a la apertura (`guidePositions` empieza en ella). */
  const whole = (color: string, lines: { san: string; also?: Record<string, string[]> }[]) => {
    const m = new Map<string, string[]>()
    for (const l of lines) {
      const c = new Chess()
      for (const san of l.san.split(' ')) {
        if ((c.turn() === 'w') === (color === 'white')) m.set(pos(c.fen()), [...(m.get(pos(c.fen())) ?? []), san])
        c.move(san)
      }
    }
    for (const l of lines) for (const [at, sans] of Object.entries(l.also ?? {})) m.get(pos(fenAfterSans(at)))?.push(...sans)
    return m
  }
  const differ = (ids: string[], chosen: string[]) => {
    const free = new Set(chosen.map((l) => pos(fenAfterSans(l))))
    const all = ids.map((id) => ({ id, taught: whole(guides[`./guides/${id}.json`].color, guides[`./guides/${id}.json`].lines) }))
    return all.flatMap((a, i) =>
      all.slice(i + 1).flatMap((b) =>
        [...a.taught].flatMap(([p, sans]) => {
          const other = b.taught.get(p)
          return !other || free.has(p) || other.some((x) => sans.includes(x)) ? [] : [`${a.id} ${sans[0]} / ${b.id} ${other[0]}: ${p}`]
        }),
      ),
    )
  }

  it('contra 1.d4, las guías de negras juegan lo mismo en la misma posición, salvo donde se elige defensa', () => {
    // …e6 y …b6 o …Ab4: Nimzoindia e India de Dama.
    expect(differ(['nimzo', 'indiadama'], ['d4 Nf6 c4 e6 Nf3', 'd4 Nf6 Nf3 e6 g3'])).toEqual([])
    // La Grünfeld es golpear con …d5 (o saltar a e4 contra Ag5) donde la India de Rey espera.
    expect(differ(['indiarey', 'grunfeld'], ['Nc3', 'Nc3 Bg7 Nf3', 'Nc3 Bg7 Nf3 O-O Bf4', 'Nc3 Bg7 Nf3 O-O e3', 'Nc3 Bg7 Bg5', 'Nc3 Bg7 Bf4', 'Nc3 Bg7 e3', 'Nf3 Bg7 g3', 'Nf3 Bg7 Bg5', 'g3 Bg7 Bg2', 'f3'].map((l) => `d4 Nf6 c4 g6 ${l}`).concat('d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O'))).toEqual([])
    // …d5, …Cf6 con …e6 o …Cf6 con …g6; y la Eslava juega …c6 y saca el alfil a f5 donde las demás ponen …e6.
    const chosen = ['', ' Nf6 c4', ' Nf6 Nf3', ' Nf6 Bf4', ' Nf6 e3', ' Nf6 c4 e6 Bg5', ' d5 c4', ' d5 Bf4 Nf6 c4', ' d5 e3 Nf6 c4', ' d5 e3 Nf6 Bd3', ' d5 e3 Nf6 Nc3', ' d5 e3 Nf6 c3', ...['c4', 'e3', 'Nc3', 'Bg5', 'g3', 'c3', 'h3', 'Nbd2'].map((m) => ` d5 Nf3 Nf6 ${m}`)]
    for (const a of ['qgd', 'eslava']) for (const b of ['eslava', 'nimzo', 'indiadama', 'indiarey', 'grunfeld']) if (a !== b) expect(differ([a, b], chosen.map((l) => `d4${l}`))).toEqual([])
    for (const a of ['nimzo', 'indiadama']) for (const b of ['indiarey', 'grunfeld']) expect(differ([a, b], chosen.map((l) => `d4${l}`))).toEqual([])
  }, 20_000)

  it('con blancas y 1.d4 2.c4, el Cambio, la Catalana y contra la Nimzoindia solo se separan donde se elige', () => {
    // La que defiende de la Nimzoindia acompaña al Cambio: ahí no se elige nada.
    expect(differ(['cambio', 'contra-nimzo'], [])).toEqual([])
    expect(differ(['catalana', 'contra-nimzo'], ['d4 Nf6 c4 e6'])).toEqual([])
    // La Catalana saca antes el caballo de rey y pone el alfil en g2.
    const chosen = ['d5 c4 e6', 'd5 c4 c6', 'f5', 'g6 c4 Bg7 Nc3 d6', ...['g6', 'g6 Nc3 d6', 'e6', 'c5 d5 e6 Nc3 exd5 cxd5 d6', 'c5 d5 e6 Nc3 exd5 cxd5 Bd6', 'c5 d5 e6 Nc3 d6', 'c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6'].map((l) => `Nf6 c4 ${l}`)]
    expect(differ(['cambio', 'catalana'], chosen.map((l) => `d4 ${l}`))).toEqual([])
  }, 20_000)

  it('un repertorio corto juega lo mismo que su guía también antes de llegar a la apertura', () => {
    const seen: string[] = []
    for (const o of OPENINGS.filter((x) => x.guide && x.reps?.length)) {
      const g = guides[`./guides/${o.guide}.json`]
      const taught = whole(g.color, g.lines)
      for (const r of REPERTOIRES.filter((x) => o.reps!.includes(x.id)))
        for (const [p, sans] of whole(g.color, r.lines)) {
          const said = taught.get(p)
          if (said && !sans.every((san) => said.includes(san))) seen.push(`${r.id} ${sans} / ${g.id} ${said}: ${p}`)
        }
    }
    expect(seen).toEqual([])
  }, 20_000)

  it('las defensas no se ofrecen: contestan a un gambito, no a tu repertorio', () => {
    for (const g of GUIDES.filter((x) => x.against)) expect(guidesInside(g.color, [{ san: `${g.start} Nf6` }]).some((x) => x.id === g.id)).toBe(false)
  })
})
