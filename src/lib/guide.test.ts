import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GUIDE_FACTS } from '../content/guideFacts'
import { defenceOf, findGuides, guideOfRep, GUIDES } from '../content/guideIndex'
import {
  arrowOk,
  assessGuideMove,
  checkGuide,
  fenAfterSans,
  gameKey,
  gameTitle,
  guideParts,
  guideTexts,
  localizeGuide,
  mergeGuideProgress,
  nextPart,
  replyShare,
  reviveGuideProgress,
  uncovered,
  type Guide,
  type GuideStats,
} from './guide'
import { resultShares, riskOf } from './guideFacts'
import { givenUp, guideFacts, trapOdds } from './guideFactsBuild'

/** Guía mínima con negras: el formato no puede depender de que el alumno lleve blancas. */
const black = (): Guide => ({
  id: 'prueba',
  name: 'Prueba',
  eco: 'B00',
  color: 'black',
  start: 'e4 d5',
  lead: 'Lead',
  honest: 'Honesto',
  groups: [{ id: 'a', name: 'Grupo' }],
  lines: [
    { id: 'principal', depth: 1, group: 'a', name: 'Principal', san: 'e4 d5 exd5 Qxd5', from: 0 },
    { id: 'avance', depth: 2, group: 'a', name: 'Avance', san: 'e4 d5 e5 c5', from: 2 },
    { id: 'colgada', depth: 3, group: 'a', name: 'Colgada', san: 'e4 d5 Nc3 dxe4', from: 2, mistake: 2 },
  ],
  notes: {
    e4: { text: 'Ocupa el centro.' },
    'e4 d5': { text: 'Ataca {e4}.', arrow: 'd5e4' },
    'e4 d5 exd5 Qxd5': { text: 'Recuperas.' },
    'e4 d5 e5': { text: 'Avanza.' },
    'e4 d5 e5 c5': { text: 'Atacas el centro.', cost: 10 },
    'e4 d5 Nc3': { text: 'Deja {e4}.' },
    'e4 d5 Nc3 dxe4': { text: 'Lo tomas.' },
  },
  plans: [{ id: 'plan', depth: 1, title: 'Plan', after: 'e4 d5 exd5 Qxd5', steps: [{ move: 'Nf6', text: 'Sale.' }, { move: 'Bf5', text: 'También.' }], end: 'Fin.' }],
  avoid: [{ id: 'no', depth: 1, title: 'No', after: 'e4 d5 exd5', bad: 'f6', reply: 'Qh5+', text: 'Mal.', good: 'Qxd5', why: 'Bien.' }],
})

describe('checkGuide', () => {
  it('una guía con negras bien hecha no tiene errores', () => {
    const r = checkGuide(black())
    expect(r.errors).toEqual([])
    expect(r.moves.map((m) => m.san)).toEqual(['d5', 'Qxd5', 'c5', 'dxe4'])
    expect(r.moves.find((m) => m.san === 'dxe4')?.punish).toBe(true)
    expect(r.faults.map((f) => f.san)).toEqual(['Nc3', 'f6'])
  })

  const broken: [string, (g: Guide) => void, RegExp][] = [
    ['falta el porqué', (g) => delete g.notes['e4 d5'], /falta el porqué de d5/],
    ['nota de más', (g) => (g.notes['e4 c5'] = { text: 'x' }), /sin usar/],
    ['jugada ilegal', (g) => (g.lines[1].san = 'e4 d5 e5 Kd4'), /ilegal/],
    ['acaba en jugada del rival', (g) => (g.lines[0].san = 'e4 d5 exd5'), /acabar en jugada del alumno/],
    ['dos respuestas en la misma posición', (g) => (g.lines[1].san = 'e4 e5 Nf3 Nc6'), /pero prueba\/principal juega/],
    ['flecha que no apunta', (g) => (g.notes['e4 d5'].arrow = 'd5h1'), /flecha/],
    ['plan imposible', (g) => (g.plans[0].steps[0].move = 'Ra3'), /no se puede jugar/],
    ['aviso que contradice la guía', (g) => (g.avoid[0].good = 'c6'), /la buena es c6/],
    ['texto larguísimo', (g) => (g.lead = 'a'.repeat(200)), /200 caracteres/],
    ['coste en jugada del rival', (g) => (g.notes['e4 d5 e5'].cost = 5), /cost en una jugada del rival/],
    ['error que no es del rival', (g) => (g.lines[2].mistake = 3), /mistake/],
  ]
  it.each(broken)('avisa: %s', (_, spoil, msg) => {
    const g = black()
    spoil(g)
    expect(checkGuide(g).errors.join('\n')).toMatch(msg)
  })
})

describe('assessGuideMove', () => {
  const m = { san: 'c3', uci: 'c2c3' }
  const top = [{ uci: 'd1d4', score: 50 }]
  it('una jugada floja tiene que decir lo que cuesta', () => {
    expect(assessGuideMove(m, top, 0).errors).toEqual([])
    expect(assessGuideMove(m, top, -40).errors[0]).toMatch(/pierde 90/)
    expect(assessGuideMove({ ...m, cost: 90 }, top, -40).errors).toEqual([])
    expect(assessGuideMove({ ...m, cost: 20 }, top, -40).errors[0]).toMatch(/cuesta 90/)
  })
  it('un castigo tiene que ganar algo', () => {
    expect(assessGuideMove({ ...m, punish: true }, top, 40).errors[0]).toMatch(/no castiga/)
    expect(assessGuideMove({ ...m, punish: true }, [{ uci: 'c2c3', score: 200 }], 200).errors).toEqual([])
  })
})

describe('partes y progreso', () => {
  const g = black()
  it('subir de nivel añade partes sin cambiar las de antes', () => {
    const one = guideParts(g, 1).map((p) => p.key)
    expect(one).toEqual(['l:principal', 'p:plan', 'a:no'])
    expect(guideParts(g, 3).map((p) => p.key).slice(0, 3)).toEqual(one)
    expect(nextPart(guideParts(g, 2), { 'l:principal': 1, 'p:plan': 1, 'a:no': 1 })?.key).toBe('l:avance')
  })
  it('dos dispositivos suman lo hecho', () => {
    expect(mergeGuideProgress({ depth: 1, done: { a: 5, b: 9 } }, { depth: 3, done: { b: 2, c: 7 } })).toEqual({ depth: 3, done: { a: 5, b: 2, c: 7 } })
    expect(reviveGuideProgress({ depth: 9, done: { a: 'x', b: 1 } })).toEqual({ depth: 0, done: { b: 1 } })
    expect(reviveGuideProgress(null)).toEqual({ depth: 0, done: {} })
  })
})

it('arrowOk: la pieza ataca la casilla o puede ir', () => {
  const fen = fenAfterSans('e4 e5 Bc4')
  expect(arrowOk(fen, 'c4f7')).toBe(true)
  expect(arrowOk(fen, 'c4c5')).toBe(false)
  expect(arrowOk(fen, 'e4e5')).toBe(false)
  expect(arrowOk(fen, 'd4d5')).toBe(false)
})

const json = (path: string) => JSON.parse(readFileSync(`src/content/${path}.json`, 'utf8'))
const ALL = GUIDES.map(({ id }) => ({
  id,
  g: json(`guides/${id}`) as Guide,
  en: json(`guides-en/${id}`) as Record<string, string>,
  stats: json(`guide-stats/${id}`) as GuideStats,
}))
const danes = ALL[0]

describe('las guías publicadas', () => {
  it.each(ALL)('$id: bien formada, traducida y con las respuestas frecuentes contestadas', ({ g, en, stats }) => {
    expect(checkGuide(g).errors).toEqual([])
    expect(guideTexts(g).filter((s) => !en[s])).toEqual([])
    expect(uncovered(g, stats)).toEqual([])
  })
  it.each(ALL)('$id: la ficha sincera sale de la guía y de sus partidas de ahora', ({ id, g, stats }) => {
    expect(guideFacts(g, stats, GUIDE_FACTS[id].worst)).toEqual(GUIDE_FACTS[id])
  })
  it('el índice dice lo mismo que cada guía, y todas tienen ficha', () => {
    for (const [i, { g, en }] of ALL.entries()) {
      const { name, nameEn, eco, color, start, starts, against, met } = GUIDES[i]
      expect({ name, nameEn, eco, color, start, starts, against, met }).toEqual({ name: g.name, nameEn: en[g.name], eco: g.eco, color: g.color, start: g.start, starts: g.starts, against: g.against, met: g.met })
    }
    expect(Object.keys(GUIDE_FACTS).sort()).toEqual(GUIDES.map((x) => x.id).sort())
  })
  it('cada gambito tiene su defensa, desde el otro lado y con partidas comentadas', () => {
    for (const g of GUIDES.filter((x) => x.gambit)) expect(defenceOf(g.id)?.color).toBe(g.color === 'white' ? 'black' : 'white')
    for (const { g } of ALL) expect(g.games?.length).toBeGreaterThan(0)
    const ids = ALL.flatMap(({ g }) => g.games!.map(gameKey))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('partidas comentadas', () => {
  const game = () => ({ id: 'x', white: 'A', black: 'B', place: 'Lugar', year: 2000, result: '0-1' as const, lead: 'Lead', san: 'e4 d5 exd5 Qxd5', source: 'https://ejemplo.org', stops: [{ at: 1, text: '¿Qué juegas?', ask: true as const }, { at: 2, text: 'Al centro.' }, { at: 4, text: 'Fin.' }] })
  const check = (spoil: (g: ReturnType<typeof game>) => void) => {
    const m = game()
    spoil(m)
    return checkGuide({ ...black(), games: [m] })
  }
  it('bien hecha no tiene errores, no cuenta como parte y su pregunta va al motor', () => {
    const r = check(() => {})
    expect(r.errors).toEqual([])
    expect(r.moves.filter((m) => m.ask).map((m) => m.san)).toEqual(['d5'])
    const g = { ...black(), games: [game()] }
    expect(guideParts(g, 3)).toEqual(guideParts(black(), 3))
    expect(gameTitle(g.games[0])).toBe('A – B')
  })
  it.each([
    ['gana el otro bando', (m: ReturnType<typeof game>) => ((m as { result: string }).result = '1-0')],
    ['jugada ilegal', (m: ReturnType<typeof game>) => (m.san = 'e4 d5 Kd4')],
    ['no se comenta el final', (m: ReturnType<typeof game>) => m.stops.pop()],
    ['pregunta sin explicación después', (m: ReturnType<typeof game>) => m.stops.splice(1, 1)],
    ['fuente sin https', (m: ReturnType<typeof game>) => (m.source = 'libro')],
  ])('avisa: %s', (_, spoil) => expect(check(spoil).errors).not.toEqual([]))
  it('no se pregunta si hay dos jugadas igual de buenas', () => {
    const m = { san: 'd5', uci: 'd7d5', ask: true as const }
    expect(assessGuideMove(m, [{ uci: 'd7d5', score: 100 }, { uci: 'c7c5', score: 90 }], 100).errors).not.toEqual([])
    expect(assessGuideMove(m, [{ uci: 'd7d5', score: 100 }, { uci: 'c7c5', score: 20 }], 100).errors).toEqual([])
  })
})

describe('ficha sincera', () => {
  it('el riesgo sale de lo que dice el motor', () => {
    expect([-268, -73, -52, 10].map((worst) => riskOf({ worst }))).toEqual([3, 2, 1, 1])
  })
  it('los porcentajes suman 100', () => {
    expect(resultShares({ results: [1, 1, 1] })).toEqual([33, 34, 33])
    expect(resultShares({ results: [0, 0, 0] }).reduce((a, b) => a + b)).toBe(100)
  })
  it('cuenta los rivales que caen, sin contar dos veces la misma partida', () => {
    const g = black()
    // Tras 1.e4 d5, 5 de cada 20 rivales juegan el error 2.Cc3; otra línea con el mismo error no suma.
    g.lines.push({ ...g.lines[2], id: 'colgada-2', san: 'e4 d5 Nc3 dxe4 Nxe4 Qd5', mistake: 4 })
    const stats = { band: [1000, 1900], results: [50, 10, 40], pos: { 'e4 d5': { n: 20, moves: [['exd5', 15], ['Nc3', 5]] }, 'e4 d5 Nc3 dxe4': { n: 4, moves: [['Nxe4', 4]] } } } as unknown as GuideStats
    expect(trapOdds(g, stats)).toBe(25)
  })
  it('lo que das: una pieza en el Alien, dos peones en el danés', () => {
    expect(givenUp(ALL.find((x) => x.id === 'contra-danes')!.g)).toBe('') // alfil por caballo
    expect(ALL.slice(0, 4).map((x) => givenUp(x.g))).toEqual(['pp', 'n', 'p', 'p'])
    // Un gambito cuenta aunque recupere el peón, y un cambio a medias no suma; en las defensas no se da nada.
    for (const id of ['evans', 'escoces', 'rey', 'viena']) expect(givenUp(ALL.find((x) => x.id === id)!.g), id).toBe('p')
    for (const x of ALL) if (GUIDES.find((y) => y.id === x.id)!.against) expect(givenUp(x.g), x.id).toBe('')
  })
})

describe('el danés', () => {
  const g = danes.g
  const stats = danes.stats
  it('las frecuencias salen de la muestra', () => {
    const l = g.lines.find((x) => x.id === 'no-nc6')!
    expect(replyShare(stats, l)).toMatchObject({ pct: 11 })
    expect(replyShare(stats, g.lines[0])).toBeNull()
  })
  it('en inglés cambia el texto, no las jugadas', () => {
    const en = localizeGuide(g, danes.en, 'en')
    expect(en.name).toBe('Danish Gambit')
    expect(en.lines.map((l) => l.san)).toEqual(g.lines.map((l) => l.san))
    expect(guideTexts(en).some((s) => s.includes('{'))).toBe(false)
  })
})

describe('buscador de guías', () => {
  it('encuentra cada guía por nombre, inglés, apertura o código', () => {
    for (const q of ['danés', 'danes', 'Gambito dan', 'danish', 'c21']) expect(findGuides(q).map((g) => g.id)).toEqual(['danes', 'contra-danes'])
    for (const q of ['alien', 'Gambito Alien', 'b15']) expect(findGuides(q).map((g) => g.id)).toEqual(['alien', 'contra-alien'])
    for (const q of ['morra', 'smith-morra', 'smith morra']) expect(findGuides(q).map((g) => g.id)).toEqual(['morra', 'contra-morra'])
    // Primero las que se llaman «Siciliana…».
    for (const q of ['siciliana', 'sicilian']) expect(findGuides(q).map((g) => g.id)).toEqual(['alapin', 'abierta', 'kan', 'taimanov', 'dragon', 'najdorf', 'morra', 'antisiciliana', 'contra-morra'])
    expect(findGuides('kan')[0].id).toBe('kan')
    expect(findGuides('siciliana kan').map((g) => g.id)).toEqual(['kan'])
    for (const q of ['taimanov', 'b46']) expect(findGuides(q).map((g) => g.id)).toEqual(['taimanov'])
    for (const q of ['siciliana abierta', 'open sicilian']) expect(findGuides(q).map((g) => g.id)).toEqual(['abierta', 'kan', 'taimanov', 'dragon', 'najdorf'])
    expect(findGuides('siciliana cerrada').map((g) => g.id)).toEqual(['kan', 'taimanov', 'dragon', 'najdorf'])
    for (const q of ['najdorf', 'b90']) expect(findGuides(q).map((g) => g.id)).toEqual(['najdorf'])
    for (const q of ['dragón', 'yugoslavo', 'dragon']) expect(findGuides(q).map((g) => g.id).sort()).toEqual(['abierta', 'dragon'])
    expect(findGuides('dragón')[0].id).toBe('dragon')
    for (const q of ['sveshnikov', 'scheveningen']) expect(findGuides(q).map((g) => g.id)).toEqual(['abierta'])
    expect(findGuides('contra la siciliana')[0].id).toBe('abierta')
    for (const q of ['antisicilianas', 'grand prix', 'anti-sicilian']) expect(findGuides(q).map((g) => g.id)).toContain('antisiciliana')
    for (const q of ['stafford', 'petrov', 'rusa', 'c42']) expect(findGuides(q).map((g) => g.id)).toEqual(['stafford', 'contra-stafford'])
    for (const q of ['alfil', 'apertura del alfil', 'bishop', 'ac4', 'c24']) expect(findGuides(q).map((g) => g.id)).toEqual(['contra-alfil'])
    for (const q of ['vienesa', 'vienna']) expect(findGuides(q).map((g) => g.id)).toEqual(['viena', 'contra-vienesa', 'contra-viena'])
    for (const q of ['cuatro caballos', 'four knights']) expect(findGuides(q).map((g) => g.id)).toContain('contra-vienesa')
    expect(findGuides('cc3').map((g) => g.id)).toEqual(['contra-vienesa'])
    expect(findGuides('defensa').map((g) => g.id)).toEqual(GUIDES.filter((g) => g.against).map((g) => g.id))
    // La que se llama justo así va primero, aunque otras también salgan.
    for (const q of ['caro-kann', 'Caro Kann']) expect(findGuides(q).map((g) => g.id)).toEqual(['caro', 'alien', 'contra-alien'])
    for (const q of ['escandinava', 'scandinavian', 'b01']) expect(findGuides(q).map((g) => g.id)).toEqual(['escandinava'])
    expect(findGuides('escocesa').map((g) => g.id)).toEqual(['escocesa', 'escoces', 'contra-escoces'])
    expect(findGuides('scotch game').map((g) => g.id)).toEqual(['escocesa'])
    expect(findGuides('italiana').map((g) => g.id)).toEqual(['italiana', 'evans', 'doscaballos', 'piano', 'contra-evans'])
    expect(findGuides('italian').map((g) => g.id)).toEqual(['italiana', 'evans', 'doscaballos', 'piano', 'contra-evans'])
    for (const q of ['fried liver', 'hígado frito', 'c57']) expect(findGuides(q).map((g) => g.id)).toEqual(['doscaballos'])
    expect(findGuides('giuoco piano').map((g) => g.id)).toEqual(['piano', 'evans', 'italiana', 'contra-evans'])
    for (const q of ['pianissimo', 'c54']) expect(findGuides(q).map((g) => g.id)).toEqual(['italiana', 'piano'])
    expect(findGuides('dos caballos').map((g) => g.id)).toEqual(['doscaballos', 'italiana', 'contra-escoces'])
    expect(findGuides('two knights').map((g) => g.id)).toEqual(['doscaballos', 'italiana', 'contra-escoces'])
    for (const q of ['española', 'espanola', 'ruy lopez', 'spanish', 'berlin']) expect(findGuides(q).map((g) => g.id).sort()).toEqual(['berlinesa', 'espanola'])
    expect(findGuides('española')[0].id).toBe('espanola')
    expect(findGuides('berlinesa')[0].id).toBe('berlinesa')
    for (const q of ['marshall', 'breyer', 'c84']) expect(findGuides(q).map((g) => g.id)).toEqual(['espanola'])
    for (const q of ['muro de berlín', 'berlin wall', 'c67']) expect(findGuides(q).map((g) => g.id)).toEqual(['berlinesa'])
    // Con blancas y con negras.
    for (const q of ['alapin', 'anti-siciliana', 'b22']) expect(findGuides(q).map((g) => g.id)).toEqual(['alapin', 'antisiciliana'])
    // El Rehusado y el Cambio no son gambitos, pero se llaman así.
    expect(findGuides('gambito').map((g) => g.id).sort()).toEqual(GUIDES.filter((g) => g.gambit || g.against || ['qgd', 'cambio'].includes(g.id)).map((g) => g.id).sort())
    for (const q of ['sistema londres', 'london system', 'd02']) expect(findGuides(q).map((g) => g.id)).toEqual(['londres'])
    for (const q of ['londres', 'london']) expect(findGuides(q).map((g) => g.id)).toEqual(['londres', 'qgd', 'eslava', 'indiarey', 'grunfeld'])
    for (const q of ['india de rey', 'kings indian', 'mar del plata', 'averbakh', 'e97']) expect(findGuides(q).map((g) => g.id)).toEqual(['indiarey'])
    for (const q of ['grünfeld', 'grunfeld', 'gruenfeld', 'd85']) expect(findGuides(q).map((g) => g.id)).toEqual(['grunfeld'])
    const ids = (q: string) => findGuides(q).map((g) => g.id)
    for (const q of ['rehusado', 'qgd', 'd37']) expect(ids(q)).toEqual(['qgd'])
    for (const q of ['gambito de dama', 'queens gambit']) expect(ids(q)).toEqual(['qgd', 'cambio'])
    for (const q of ['catalana', 'catalan']) expect(ids(q)).toEqual(['catalana', 'qgd'])
    for (const q of ['cambio', 'carlsbad']) expect(ids(q)[0]).toBe('cambio')
    expect(ids('eslava')).toEqual(['eslava'])
    for (const q of ['nimzoindia', 'contra la nimzo']) expect(ids(q).sort()).toContain('contra-nimzo')
    expect(ids('nimzoindia')[0]).toBe('nimzo')
    for (const q of ['india de dama', 'e12']) expect(ids(q)).toEqual(['indiadama'])
    for (const q of ['bogoindia', 'e20']) expect(ids(q)).toEqual(['nimzo'])
    expect(ids('rubinstein')).toEqual(['contra-nimzo'])
    expect(ids('contra d4').sort()).toEqual(['eslava', 'grunfeld', 'indiadama', 'indiarey', 'nimzo', 'qgd'])
    expect(findGuides('francesa')).toEqual([])
    expect(findGuides(' ')).toEqual([])
  })
  it('reconoce las líneas que vienen de una guía', () => {
    expect(guideOfRep('g:danes')).toBe(GUIDES[0])
    expect(guideOfRep('n1-italiana')).toBeUndefined()
    expect(guideOfRep(undefined)).toBeUndefined()
  })
})
