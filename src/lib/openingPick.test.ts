import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GUIDES } from '../content/guideIndex'
import { NOT_CHOSEN, OPENINGS } from '../content/openingIndex'
import { Chess } from './chessjs'
import type { Guide } from './guide'
import type { GuideFacts } from './guideFacts'
import { kingsApart, movesToLearn, type OpeningFacts } from './openingFacts'
import { findGoals, GOALS, rankByGoal, recommend, repIndex, reviveTaste, SLOTS, type Candidate, type Taste } from './openingPick'
import { SLOT_COLOR, type RepOption } from './repertoire'

const read = <T,>(f: string) => JSON.parse(readFileSync(`src/content/${f}`, 'utf8')) as T
const FACTS = read<Record<string, OpeningFacts>>('openingFacts.json')
const GUIDE = read<Record<string, GuideFacts>>('guideFacts.json')
const ALL: Candidate[] = OPENINGS.map((entry) => ({ entry, facts: FACTS[entry.id], gives: entry.guide ? GUIDE[entry.guide].gives : '' }))
const ids = (list: Candidate[]) => list.map((c) => c.entry.id)
const tastes: Taste[] = (['trampas', 'ataque', 'tranquilo'] as const).flatMap((style) =>
  [true, false].flatMap((give) => (['abierto', 'cerrado'] as const).flatMap((board) => (['poco', 'normal', 'mucho'] as const).map((study) => ({ style, give, board, study })))),
)

describe('el índice de aperturas y sus cifras', () => {
  it('están todos los gambitos y todos los repertorios, una vez cada uno', () => {
    expect(OPENINGS.flatMap((o) => o.guide ?? []).sort()).toEqual(GUIDES.filter((g) => !g.against && !g.met).map((g) => g.id).sort())
    const reps = readdirSync('src/content/repertoires').map((f) => f.replace('.json', ''))
    expect([...OPENINGS.flatMap((o) => o.reps ?? []), ...NOT_CHOSEN].sort()).toEqual(reps.sort())
    expect(Object.keys(FACTS)).toEqual(OPENINGS.map((o) => o.id))
  })

  it.each(OPENINGS)('$id: jugadas legales, su color, y cifras al día (si falla: node scripts/opening-facts.ts)', (o) => {
    const c = new Chess()
    for (const s of o.start.split(' ')) expect(c.move(s).san).toBe(s)
    const color = SLOT_COLOR[o.slot]
    const f = FACTS[o.id]
    const taught = o.reps
      ? o.reps.map((r) => {
          const rep = read<RepOption>(`repertoires/${r}.json`)
          expect(rep.slot).toBe(o.slot)
          return rep.lines
        })
      : [read<Guide>(`guides/${o.guide}.json`).lines.filter((l) => l.depth <= 2)]
    // Lo que se enseña pasa por la posición que se ha medido.
    for (const lines of taught) expect(lines.some((l) => l.san.startsWith(o.start))).toBe(true)
    expect(f.study).toEqual(taught.map((lines) => movesToLearn(lines, color)))
    expect(f.first.reduce((a, b) => a + b)).toBe(100)
    expect(!!f.race).toBe(kingsApart(taught[0][0].san))
    if (o.guide) expect(f.worst).toBe(GUIDE[o.guide].worst)
  })
})

describe('recomendar', () => {
  it('con cualquier respuesta y nivel hay para blancas, contra 1.e4 y contra 1.d4', () => {
    for (const taste of tastes) for (let level = 1; level <= 5; level++) for (const slot of SLOTS) {
      const picks = recommend(taste, level, slot, ALL)
      expect(picks.length).toBeGreaterThanOrEqual(5)
      expect(picks.every((p) => p.entry.slot === slot)).toBe(true)
      const first = picks[0]
      // Ni gambitos a quien no quiere dar nada, ni algo muy por encima de su nivel.
      if (!taste.give || taste.style === 'tranquilo') expect(first.gives).toBe('')
      if (first.entry.reps) expect(Number(first.entry.reps[0][1]) - level).toBeLessThanOrEqual(3)
    }
  })

  it('quien quiere trampas y arriesga, a un gambito; quien quiere calma, no', () => {
    const base = { board: 'abierto', study: 'normal' } as const
    expect(recommend({ ...base, style: 'trampas', give: true }, 2, 'white', ALL)[0]).toMatchObject({ entry: { id: 'viena' }, reason: 'trampas' })
    expect(recommend({ style: 'tranquilo', give: false, board: 'cerrado', study: 'normal' }, 2, 'white', ALL)[0]).toMatchObject({ entry: { id: 'londres' }, reason: 'tranquilo' })
  })

  it('la Alapin sale al preguntar y al buscar por lo que quieres', () => {
    const white = ALL.filter((c) => c.entry.slot === 'white')
    expect(tastes.filter((taste) => recommend(taste, 2, 'white', ALL).slice(0, 3).some((p) => p.entry.id === 'alapin')).length).toBeGreaterThan(0)
    expect(GOALS.filter((goal) => ids(rankByGoal(goal, white)).includes('alapin'))).toContain('tranquilo')
  })

  it('no dice que una apertura es de trampas si no destaca en eso', () => {
    const [first] = recommend({ style: 'trampas', give: false, board: 'cerrado', study: 'mucho' }, 1, 'vsD4', ALL)
    expect(first.reason).toBe('cerca')
  })

  it('elige el repertorio de tu nivel, y el primero para estudiar poco', () => {
    const italian = OPENINGS.find((o) => o.id === 'italiana')!
    expect([1, 2, 3, 5].map((l) => repIndex(italian, l))).toEqual([0, 1, 2, 2])
    expect(repIndex(italian, 5, true)).toBe(0)
    expect(repIndex(OPENINGS.find((o) => o.id === 'catalana')!, 1)).toBe(0)
  })

  it('lo guardado que no se entiende se vuelve a preguntar', () => {
    expect(reviveTaste(tastes[0])).toEqual(tastes[0])
    for (const bad of [null, undefined, 3, {}, { ...tastes[0], style: 'otro' }, { ...tastes[0], give: 'sí' }]) expect(reviveTaste(bad)).toBeNull()
  })
})

describe('por lo que quieres hacer', () => {
  it('ordena por la cifra, y para jugar tranquilo quita las arriesgadas y las que entregan algo', () => {
    expect(ids(rankByGoal('trampas', ALL)).slice(0, 2).sort()).toEqual(['stafford', 'viena'])
    expect(ids(rankByGoal('trampas', ALL.filter((c) => c.entry.slot === 'white'))).slice(0, 2)).toEqual(['viena', 'danes'])
    const study = rankByGoal('poco', ALL).map((c) => c.facts.study[0])
    expect(study).toEqual([...study].sort((a, b) => a - b))
    const calm = ids(rankByGoal('tranquilo', ALL))
    for (const id of ['danes', 'alien', 'morra', 'stafford', 'evans', 'escoces', 'rey', 'viena', 'kan', 'najdorf', 'dragon', 'abierta']) expect(calm).not.toContain(id)
    for (const goal of GOALS) for (const slot of SLOTS) expect(rankByGoal(goal, ALL.filter((c) => c.entry.slot === slot)).length).toBeGreaterThanOrEqual(3)
  })

  it('el buscador entiende lo que quieres, en los dos idiomas, y no se mete con los nombres', () => {
    expect(findGoals('trampas')).toEqual(['trampas'])
    expect(findGoals('Tramp')).toEqual(['trampas'])
    expect(findGoals('atacar al rey')).toEqual(['ataque'])
    expect(findGoals('sólida')).toEqual(['tranquilo'])
    expect(findGoals('easy')).toEqual(['poco'])
    for (const q of ['', 'tra', 'siciliana', 'danés', 'caro-kann', 'italiana', 'B12', 'india de rey']) expect(findGoals(q)).toEqual([])
  })
})
