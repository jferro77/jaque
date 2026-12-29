import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { OPENINGS, startOfRep, startsOfRep } from '../content/openingIndex'
import { isOpeningChoice } from './deviations'
import type { ExplorerData } from './explorer'
import { Chess } from './chessjs'
import { fenAfterSans, guideTurn, sansOf, type Guide, type GuideStats } from './guide'
import { englishLineName, explorerReplies, followBook, groupSlips, guideReplies, lineMastery, nextLine, openingBook, pickSurprise, repAsGuide, reviewedPlies, surprises, type Book } from './openingBook'
import type { RepOption } from './repertoire'
import { newSrsCard, Rating, reviewCard, type Grade } from './srs'

const read = <T>(f: string) => JSON.parse(readFileSync(f, 'utf8')) as T
const DIR = 'src/content/repertoires'
const REPS = readdirSync(DIR).map((f) => read<RepOption>(`${DIR}/${f}`))
const rep = (id: string) => REPS.find((r) => r.id === id)!
const danes = read<Guide>('src/content/guides/danes.json')
const stats = read<GuideStats>('src/content/guide-stats/danes.json')
const bookOfRep = (id: string) => openingBook(repAsGuide(rep(id)), startsOfRep(id))
const game = (moves: string, userColor: 'white' | 'black' = 'white', id = 'g', playedAt = 1) => ({ id, moves: moves.split(' '), userColor, playedAt })

describe('el libro de una apertura', () => {
  it('un repertorio toma forma de guía: cada línea sabe qué respuesta del rival le da nombre', () => {
    const g = repAsGuide(rep('n1-w-italiana'))
    expect(g.lines.map((l) => l.from)).toEqual([0, 5, 3, 1, 1])
    for (const r of REPS) for (const l of repAsGuide(r).lines.slice(1)) expect(guideTurn(repAsGuide(r).color, l.from), `${r.id}/${l.name}`).toBe(false)
  })
  it('cada repertorio y cada guía tienen su principio, y sus líneas pasan por él', () => {
    for (const r of REPS) {
      const b = bookOfRep(r.id)
      expect(b.way.size, r.id).toBeGreaterThan(0)
      if (OPENINGS.some((o) => o.reps?.includes(r.id))) expect(startOfRep(r.id)).toBeTruthy()
    }
    expect(startOfRep('g:danes')).toBe(danes.start)
  })
})

describe('una apertura con varios órdenes de jugadas', () => {
  const londres = read<Guide>('src/content/guides/londres.json')
  const book = openingBook(londres)
  it('todos sus principios cuentan como la misma apertura', () => {
    expect(startsOfRep('g:londres')).toEqual([londres.start, ...londres.starts!])
    expect(book.roots.size).toBe(1 + londres.starts!.length)
    for (const s of [londres.start, ...londres.starts!]) expect(followBook(book, game(s)), s).toEqual({})
  })
  it('reconoce el Londres con 2.Af4 y con e3 antes del caballo', () => {
    for (const s of ['d4 d5 Bf4 Nf6 Nf3 e6', 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2', 'd4 Nf6 Bf4 g6 Nf3 Bg7 e3', 'd4 Nf6 Bf4 e6 e3 d5 Nf3 c5 c3']) expect(followBook(book, game(s)), s).toEqual({})
  })
  it('elegir otra apertura con 1.d4 no es salirse del guion', () => {
    for (const s of ['d4 d5 c4 e6 Nc3 Nf6', 'd4 Nf6 c4 g6 Nc3', 'd4 d5 Nf3 Nf6 c4 e6', 'd4 Nf6 Nf3 g6 g3 Bg7']) expect(followBook(book, game(s)), s).toBeNull()
  })
  it('el despiste se ve llegues por donde llegues', () => {
    expect(followBook(book, game('d4 d5 Bf4 Nf6 Nf3 e6 e3 Bd6 Bxd6 Qxd6'))?.slip).toMatchObject({ played: 'Bxd6', move: { san: 'Bg3' } })
  })
})

describe('lo que ya dominas', () => {
  const DAY = 86_400_000
  const card = (reviews: [day: number, grade: Grade][]) => reviews.reduce((c, [d, g]) => reviewCard(c, g, new Date(d * DAY)), newSrsCard('opening', 'x', 'l', new Date(0)))
  const at = (reviews: [number, Grade][], day: number) => lineMastery([card(reviews)], 1, day * DAY).state
  const { Good, Easy, Again } = Rating
  it('aprenderla hoy no es dominarla, ni repitiéndola el mismo día; recordarla otro día, sí', () => {
    expect(at([[0, Good]], 0.1)).toBe('weak')
    expect(at([[0, Good], [0.01, Easy]], 0.1)).toBe('weak')
    expect(at([[0, Good], [0.01, Easy], [0.02, Easy]], 0.1)).toBe('weak')
    expect(at([[0, Good], [1, Good]], 1.1)).toBe('solid')
    expect(at([[0, Good], [2, Good]], 2.1)).toBe('solid')
  })
  it('si se olvida o se deja pasar mucho tiempo, vuelve a estar floja', () => {
    expect(at([[0, Good], [2, Good], [15, Again]], 15.1)).toBe('weak')
    expect(at([[0, Good], [2, Good]], 200)).toBe('weak')
  })
  it('sin ver mientras falte alguna de sus jugadas', () => {
    expect(lineMastery([], 3).state).toBe('new')
    expect(lineMastery([card([[0, Good]])], 3, 0).state).toBe('new')
  })
  it('en una guía, la respuesta solo cuenta desde donde se separa; en un repertorio, entera', () => {
    const l = { san: 'e4 e5 Nf3 d6 d4', from: 3 }
    expect(reviewedPlies('white', l, false)).toEqual([4])
    expect(reviewedPlies('white', l, true)).toEqual([0, 2, 4])
  })
  it('toca antes lo más flojo que lo nuevo', () => {
    const l = (id: string, state: 'solid' | 'weak' | 'new', health: number) => ({ id, state, health })
    expect(nextLine([l('a', 'new', 0), l('b', 'weak', 0.9), l('c', 'weak', 0.2)])?.id).toBe('c')
    expect(nextLine([l('a', 'solid', 1), l('b', 'new', 0)])?.id).toBe('b')
    expect(nextLine([l('a', 'solid', 1)])).toBeUndefined()
  })
})

describe('el rival se sale del guion', () => {
  const book = openingBook(danes)
  const replies = guideReplies(stats)
  const list = surprises(book, replies, danes.lines)
  it('juega respuestas de la gente: unas contestadas en la guía y otras no', () => {
    expect(list.filter((s) => s.line).length).toBeGreaterThan(20)
    expect(list.filter((s) => !s.line).length).toBeGreaterThan(20)
    for (const s of list) {
      expect(guideTurn('white', sansOf(s.before).length)).toBe(false)
      if (s.line) expect(s.line.san.replace(/[+#]/g, '')).toContain(`${s.before} ${s.reply}`.replace(/[+#]/g, ''))
    }
  })
  it('solo en lo que ya conoces, y sin contar la primera jugada del rival', () => {
    const main = surprises(book, replies, [danes.lines[0]])
    expect(main.length).toBeGreaterThan(3)
    for (const s of main) {
      expect(danes.lines[0].san.startsWith(s.before)).toBe(true)
      expect(sansOf(s.before).length).toBeGreaterThanOrEqual(3)
    }
    expect(surprises(book, replies, [])).toEqual([])
  })
  it('todos los repertorios tienen sorpresas fuera de sus líneas', () => {
    const data = new Map<number, ExplorerData>()
    for (const r of REPS) {
      if (!data.has(r.level)) data.set(r.level, read(`public/data/explorer/n${r.level}.json`))
      const b = bookOfRep(r.id)
      const all = surprises(b, explorerReplies(b, data.get(r.level)!.pos), b.guide.lines)
      expect(all.filter((s) => !s.line).length, r.id).toBeGreaterThan(2)
    }
  })
  it('reparte: sale lo raro y lo común, no repite y prefiere lo que no ha salido', () => {
    let seed = 1
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const opts = { seen: () => false, state: () => 'solid' as const, rnd }
    const got = Array.from({ length: 400 }, () => pickSurprise(list, opts)!)
    expect(got.filter((s) => !s.line).length).toBeGreaterThan(200)
    expect(got.some((s) => s.pct <= 5)).toBe(true)
    expect(got.some((s) => s.pct >= 25)).toBe(true)
    expect(pickSurprise(list, { ...opts, avoid: new Set(list.slice(1).map((s) => s.key)) })).toBe(list[0])
    expect(pickSurprise(list, { ...opts, avoid: new Set(list.map((s) => s.key)) })).toBeUndefined()
    const two = [{ ...list[0], line: undefined }, { ...list[0], line: undefined, key: 's:nueva' }]
    const fresh = Array.from({ length: 200 }, () => pickSurprise(two, { ...opts, seen: (k) => k !== 's:nueva' })!)
    expect(fresh.filter((s) => s.key === 's:nueva').length).toBeGreaterThan(130)
  })
  it('una respuesta que ya añadió el usuario no es una sorpresa', () => {
    const s = list.find((x) => !x.line)!
    const c = new Chess(fenAfterSans(`${s.before} ${s.reply}`))
    const mine = openingBook(danes, [danes.start], [`${s.before} ${s.reply} ${c.moves()[0]}`])
    expect(surprises(mine, replies, danes.lines).some((x) => x.key === s.key)).toBe(false)
  })
})

describe('tus partidas', () => {
  const book: Book = openingBook(danes)
  const slip = (moves: string, color: 'white' | 'black' = 'white') => followBook(book, game(moves, color))
  it('dice dónde te saliste y qué se juega ahí', () => {
    const f = slip('e4 e5 d4 exd4 c3 dxc3 Nxc3 Nf6 Bc4')
    expect(f?.slip).toMatchObject({ ply: 6, played: 'Nxc3', move: { san: 'Bc4', ply: 6 } })
  })
  it('elegir otra apertura no es salirse; no llegar a ella no cuenta', () => {
    expect(slip('e4 e5 Nf3 Nc6 Bc4')).toBeNull()
    expect(slip('e4 e5 d4 exd4 Nf3 Nc6')).toBeNull()
    expect(slip('d4 d5 c4 e6')).toBeNull()
    expect(slip('e4 e5 d4 exd4 c3 dxc3 Nxc3', 'black')).toBeNull()
  })
  it('si es el rival quien se sale, no es cosa tuya', () => {
    expect(slip('e4 e5 d4 exd4 c3 a6 Nf3')).toEqual({})
  })
  it('vale otro orden de jugadas, y lo que la guía también acepta', () => {
    expect(slip('e4 e5 c3 exd4')).toBeNull() // jugada ilegal: no rompe nada
    expect(slip('d4 e5 e4 exd4 c3 dxc3 Nxc3')?.slip?.played).toBe('Nxc3')
    const [at, moves] = [...book.also][0]
    const san = [...moves][0]
    const line = danes.lines.find((l) => Object.keys(l.also ?? {}).length)!
    const before = Object.keys(line.also!)[0]
    expect(at).toBeTruthy()
    expect(followBook(book, game(`${before} ${san}`))).toEqual({})
  })
  it('lo que enseña otra de tus aperturas no es salirse, ni una partida desde otra posición', () => {
    expect(followBook(book, game('e4 e5 d4 exd4 c3 dxc3 Nxc3'), (_, san) => san === 'Nxc3')).toEqual({})
    expect(followBook(book, { ...game('e4 e5 d4 exd4 c3 dxc3 Nxc3'), startFen: 'x' })).toBeNull()
  })
  it('con negras y repertorio del curso', () => {
    const caro = bookOfRep('n3-e4-caro')
    const main = sansOf(caro.guide.lines[0].san)
    expect(followBook(caro, game('e4 e5 Nf3', 'black'))).toBeNull()
    expect(followBook(caro, game([...main.slice(0, 3), 'a6'].join(' '), 'black'))?.slip).toMatchObject({ ply: 3, played: 'a6', move: { san: main[3] } })
  })
  it('recordar posiciones de otras partidas no cambia el resultado', () => {
    const cache = new Map<string, string>()
    const all = ['e4 e5 d4 exd4 c3 dxc3 Bc4', 'e4 e5 d4 exd4 c3 dxc3 Nxc3', 'e4 e5 d4 exd4 c3 d5 e5', 'e4 e5 d4 exd4 c3 dxc3 Nxc3 Bb4', 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Nf3']
    for (const m of all) expect(followBook(book, game(m), undefined, cache)).toEqual(followBook(book, game(m)))
  })
  it('junta las repetidas, con la partida más reciente delante', () => {
    const s = (moves: string, id: string, at: number) => ({ game: { id, playedAt: at }, slip: followBook(book, game(moves))!.slip! })
    const g = groupSlips([s('e4 e5 d4 exd4 c3 d5 e5', 'uno', 9), s('e4 e5 d4 exd4 c3 dxc3 Nxc3', 'a', 1), s('e4 e5 d4 exd4 c3 dxc3 Nxc3', 'b', 5), s('e4 e5 d4 exd4 c3 dxc3 Nf3', 'c', 3)])
    expect(g.map((x) => x.games.length)).toEqual([3, 1])
    expect(g[0].games.map((x) => x.id)).toEqual(['b', 'c', 'a'])
    expect(g[0].played).toEqual([{ san: 'Nxc3', n: 2 }, { san: 'Nf3', n: 1 }])
  })
  it('englishLineName: las jugadas de un nombre en español', () => {
    expect(englishLineName('3…Cf6: Dos Caballos')).toBe('3…Nf6')
    expect(englishLineName('1…c5: Alapin 2…d5')).toBe('1…c5 2…d5')
    expect(englishLineName('Principal: 4.Ag5 (Ortodoxa)')).toBe('4.Bg5')
    expect(englishLineName('Principal')).toBeNull()
    expect(englishLineName('Cambio')).toBeNull()
  })
  it('isOpeningChoice: solo de camino a la apertura', () => {
    const line = 'e4 e5 Nf3 Nc6 d4 exd4'.split(' ')
    expect(isOpeningChoice(line, 4, 'e4 e5 Nf3 Nc6 Bc4')).toBe(false)
    expect(isOpeningChoice('e4 e5 Nf3 Nc6 Bc4 Nf6'.split(' '), 2, 'e4 e5 Nf3 Nc6 Bc4')).toBe(true)
    expect(isOpeningChoice('e4 c5 c3'.split(' '), 2, 'e4 e5 Nf3 Nc6 Bc4')).toBe(false)
  })
})
