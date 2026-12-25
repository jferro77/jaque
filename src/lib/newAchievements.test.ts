import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import masters from '../content/masters.json'
import { ACHIEVEMENTS, newlyUnlocked, type GamiStats } from './achievements'
import type { PuzzleAttempt } from './db'
import { gameFeats, isSmothered, matePiece } from './gameFeats'
import { gameStats } from './highlights'
import { buildUnits, type PathLesson } from './lessonPath'
import { guessIndices, masterPlies, POINTS_MAX, type MasterGame } from './masters'
import { openingCardId } from './openings'
import { THEME_NAMES } from './puzzles'
import type { GameReview, MoveClass, MoveReview } from './review'
import type { SrsCard } from './srs'
import { NO_STUDY, studyFeats, TOOLS, type StudyInput } from './studyFeats'
import type { ImportedGame } from './types'
import { addDays, type XpEvent } from './xp'
import { fakeAttempts, fakeGames } from './testHistory'

type Item = { game: ImportedGame; review?: GameReview }
const list = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))

let at = 0
const game = (o: Partial<ImportedGame> = {}): ImportedGame => ({
  id: `g${++at}`, source: 'lichess', playedAt: at, speed: 'blitz', white: 'a', black: 'b', whiteRating: 1500, blackRating: 1500,
  userColor: 'white', result: '1-0', moves: ['e4', 'e5'], termination: 'resign', ...o,
})
interface Shape {
  n?: number
  cls?: MoveClass[]
  /** Probabilidad de ganar de las blancas tras cada media jugada. */
  wp?: (ply: number) => number
  endgameFrom?: number
  noSacrifice?: boolean
}
/** Partida con blancas de `n` jugadas tuyas; `cls` son las clases de las primeras. */
const played = ({ n = 30, cls = [], wp = () => 0.6, endgameFrom = Infinity, noSacrifice }: Shape = {}, g: Partial<ImportedGame> = {}): Item => {
  const moves = list(2 * n, (ply) => ({
    ply, color: ply % 2 ? 'b' : 'w', cls: ply % 2 ? 'good' : (cls[ply / 2] ?? 'best'), wpWhite: wp(ply), phase: ply >= endgameFrom ? 'endgame' : 'middlegame',
    ...(cls[ply / 2] === 'brilliant' && !noSacrifice ? { sacrifice: { square: 'h7', piece: 'b', gain: 3 } } : {}),
  })) as unknown as MoveReview[]
  return { game: game(g), review: { moves, white: { accuracy: 80, counts: {} }, black: { accuracy: 70, counts: {} } } as unknown as GameReview }
}

const statsOf = (items: Item[], study: Partial<StudyInput> = {}): GamiStats => ({
  totalXp: 0, longestStreak: 0, puzzlesSolved: 0, lessonsCompleted: 0, dailyPuzzles: 0, goalDays: 0, openingLines: 0, mistakesFixed: 0, bestRush: 0,
  bestSurvival: 0, bestStreakRun: 0, puzzleRating: 0, freezesUsed: 0, ...gameStats(items), ...studyFeats({ ...NO_STUDY, ...study }),
})
const goalOf = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)!.goal
const has = (id: string, s: GamiStats) => newlyUnlocked(s, []).some((a) => a.id === id)

/** Partidas que cumplen (`ok`) y las que se quedan a las puertas (`no`) de cada hazaña. */
const LOW = (ply: number) => (ply === 21 ? 0.08 : 0.6)
const KINDS = ['d5#', 'Nf7#', 'Bb5#', 'Rd8#', 'Qh7#']
const GAMES: Record<string, { ok: (i: number) => Item; no: (() => Item)[] }> = {
  sac: {
    ok: () => played({ cls: ['brilliant'] }),
    no: [() => played({ cls: ['brilliant'], noSacrifice: true }), () => played({ cls: ['brilliant'] }, { result: '0-1' }), () => played({ cls: ['brilliant'] }, { practice: true })],
  },
  clean: {
    ok: () => played({ n: 20, cls: ['inaccuracy'] }),
    no: [() => played({ n: 19 }), () => played({ cls: ['mistake'] }), () => played({ cls: ['miss'] }), () => played({ n: 25, cls: list(6, () => 'book') })],
  },
  perfect: { ok: () => played({ n: 30 }), no: [() => played({ n: 29 }), () => played({ n: 40, cls: ['inaccuracy'] }), () => played({ n: 30, cls: ['book'] })] },
  comeback: {
    ok: () => played({ wp: LOW }),
    no: [
      () => played({ wp: LOW }, { termination: 'timeout' }),
      // El rival acababa de fallar cuando te tocó: nunca tuviste que jugar la posición perdida.
      () => played({ wp: (p) => (p === 20 ? 0.05 : 0.6) }),
      () => played({ wp: (p) => (p === 21 ? 0.12 : 0.6) }),
      // Abandonó el rival con la partida perdida para ti.
      () => played({ wp: (p) => (p > 20 ? 0.05 : 0.6) }),
    ],
  },
  endwin: {
    ok: () => played({ endgameFrom: 40, wp: () => 0.5, cls: list(25, () => 'mistake') }),
    no: [
      () => played({ endgameFrom: 40, wp: (p) => (p < 40 ? 0.8 : 0.9) }),
      () => played({ endgameFrom: 42, wp: () => 0.5 }),
      () => played({ endgameFrom: 40, wp: () => 0.5 }, { termination: 'timeout' }),
    ],
  },
  endclean: { ok: () => played({ endgameFrom: 40, wp: () => 0.5, cls: ['blunder'] }), no: [() => played({ endgameFrom: 40, wp: () => 0.5, cls: list(25, (i) => (i > 21 ? 'mistake' : 'best')) })] },
  giants: { ok: () => ({ game: game({ blackRating: 1600 }) }), no: [() => ({ game: game({ blackRating: 1599 }) }), () => ({ game: game({ blackRating: 1700, result: '1/2-1/2' }) })] },
  mates: { ok: (i) => ({ game: game({ moves: [KINDS[i]] }) }), no: [() => ({ game: game({ moves: ['e8=R#'] }) }), () => ({ game: game({ moves: ['Kd2#'] }) }), () => ({ game: game({ moves: ['Qh5+'] }) })] },
  theory: { ok: () => played({ cls: list(6, () => 'book') }), no: [() => played({ cls: list(5, () => 'book') })] },
}

const event = (o: Partial<XpEvent>): XpEvent => ({ id: `${++at}`, at, day: '2026-01-01', source: 'puzzle', amount: 10, ...o })
const attempt = (o: Partial<PuzzleAttempt> = {}): PuzzleAttempt => ({ puzzleId: `p${++at}`, puzzleRating: 1500, solved: true, ratingAfter: 1500, at, ...o })
const card = (id: string, stability: number, kind: SrsCard['kind'] = 'puzzle') => ({ id, kind, card: { stability } as SrsCard['card'] })
const line = (i: number, stability: number) => {
  const id = `l${i}`
  // Con blancas: tus jugadas son la 0 y la 2; la 2 es la que marca.
  return { rep: { id, color: 'white' as const, uci: ['e2e4', 'e7e5', 'g1f3', 'b8c6'] }, cards: [card(openingCardId(id, 0), 90, 'opening'), card(openingCardId(id, 2), stability, 'opening')] }
}
const lines = (n: number, stability = 30): Partial<StudyInput> => {
  const all = list(n, (i) => line(i, stability))
  return { repertoire: all.map((l) => l.rep), cards: all.flatMap((l) => l.cards) }
}
const cup = (done: number, days = 10, date = '2026-01-01') => ({ id: `${++at}`, name: 'x', date, created: addDays(date, 1 - days), done: list(done, (i) => addDays(date, -i)) })
const AREAS5 = ['puzzle', 'lesson', 'opening', 'review', 'masters'] as const

/** Lo que cumple `n` veces cada logro de estudio y casos que no deben contar. */
const STUDY: Record<string, { ok: (n: number) => Partial<StudyInput>; no?: Partial<StudyInput>[] }> = {
  lines: { ok: lines, no: [lines(60, 29)] },
  finals: {
    ok: (n) => ({ events: list(n, (i) => event({ source: 'practice', ref: `lesson:N1-FIN-01#${i}` })) }),
    no: [
      { events: list(40, () => event({ source: 'practice', ref: 'lesson:N1-FIN-01#2' })) },
      { events: list(40, (i) => event({ source: 'practice', amount: 5, ref: `lesson:N1-FIN-01#${i}` })) },
    ],
  },
  hardfinals: { ok: (n) => ({ events: list(n, (i) => event({ source: 'practice', ref: `lesson:N3-FIN-01#${i}` })) }), no: [{ events: list(9, (i) => event({ source: 'practice', ref: `lesson:N2-FIN-01#${i}` })) }] },
  hard: {
    ok: (n) => ({ attempts: list(n, () => attempt({ puzzleRating: 1800 })) }),
    no: [{ attempts: list(200, () => attempt({ puzzleRating: 1799 })) }, { attempts: list(200, () => attempt({ puzzleRating: 1900, puzzleId: 'x' })) }, { attempts: list(200, () => attempt({ puzzleRating: 1900, solved: false })) }],
  },
  run: {
    ok: (n) => ({ attempts: list(n, () => attempt({ puzzleRating: 1300 })) }),
    no: [{ attempts: list(40, () => attempt({ puzzleRating: 1299 })) }, { attempts: list(29, (i) => attempt({ solved: i !== 14 })) }],
  },
  tools: {
    ok: (n) => ({ attempts: TOOLS.slice(0, n).flatMap((th) => list(5, () => attempt({ themes: [th] }))) }),
    no: [{ attempts: TOOLS.flatMap((th) => list(4, () => attempt({ themes: [th] }))) }, { attempts: list(200, () => attempt({ themes: ['mateIn2', 'short'] })) }],
  },
  blind: { ok: (n) => ({ events: list(n, () => event({ source: 'blind', ref: 'far:3' })) }), no: [{ events: list(90, () => event({ source: 'blind', ref: 'far:2' })) }] },
  stars: {
    ok: (n) => ({ lessons: list(n, (i) => ({ lessonId: `${i}`, completedAt: 1, stars: 3, step: 0, updatedAt: 1 })) }),
    no: [{ lessons: list(200, (i) => ({ lessonId: `${i}`, completedAt: 1, stars: 2, step: 0, updatedAt: 1 })) }],
  },
  boss: { ok: (n) => ({ path: { chests: [], bosses: Object.fromEntries(list(n, (i) => [`u${i}`, 3])) } }), no: [{ path: { chests: [], bosses: Object.fromEntries(list(50, (i) => [`u${i}`, 2])) } }] },
  masters: { ok: (n) => ({ masters: { a: 100, b: n - 100 } }) },
  memory: { ok: (n) => ({ cards: list(n, (i) => card(`${i}`, 60)) }), no: [{ cards: list(2000, (i) => card(`${i}`, 59)) }] },
  fixed: { ok: (n) => ({ cards: list(n, (i) => card(`${i}`, 30, 'mistake')) }), no: [{ cards: list(90, (i) => card(`${i}`, 29, 'mistake')) }, { cards: list(49, (i) => card(`${i}`, 90)) }] },
  prep: { ok: (n) => ({ cups: [cup(n, 20), cup(n, 20)] }) },
  cup: { ok: (n) => ({ cups: list(n, () => cup(7)) }), no: [{ cups: list(9, () => cup(6, 6)) }, { cups: list(9, () => cup(7, 11)) }, { cups: list(9, () => cup(10, 10, '2026-01-02')) }] },
  weekly: { ok: (n) => ({ achievements: list(n, (i) => ({ id: `season:${i}:fork` })) }), no: [{ achievements: list(99, (i) => ({ id: `xp-${i}` })) }] },
  days: {
    ok: (n) => ({ events: list(n, (i) => event({ day: addDays('2026-01-01', -2 * i) })) }),
    no: [{ events: list(900, () => event({})) }, { events: list(400, (i) => event({ day: addDays('2026-01-01', -i), source: 'repair' })) }],
  },
  mix: {
    ok: (n) => ({ events: list(n, (i) => AREAS5.map((source) => event({ source, day: addDays('2026-01-01', -i) }))).flat() }),
    no: [{ events: list(30, (i) => [...AREAS5.slice(0, 4), 'daily' as const, 'mission' as const].map((source) => event({ source, day: addDays('2026-01-01', -i) }))).flat() }],
  },
}

const family = (id: string) => id.replace(/-\d+$/, '')
const covered = new Set<string>()
const cover = (id: string) => (covered.add(id), id)
const OLD = 48

describe('logros nuevos: saltan cuando deben y no antes', () => {
  for (const a of ACHIEVEMENTS.filter((x) => family(x.id) in GAMES))
    it(cover(a.id), () => {
      const { ok, no } = GAMES[family(a.id)]
      expect(has(a.id, statsOf(list(a.goal, ok)))).toBe(true)
      for (const miss of no) expect(has(a.id, statsOf([...list(a.goal - 1, ok), miss()]))).toBe(false)
    })

  for (const a of ACHIEVEMENTS.filter((x) => family(x.id) in STUDY))
    it(cover(a.id), () => {
      const { ok, no = [] } = STUDY[family(a.id)]
      expect(has(a.id, statsOf([], ok(a.goal)))).toBe(true)
      expect(has(a.id, statsOf([], ok(a.goal - 1)))).toBe(false)
      for (const miss of no) expect(has(a.id, statsOf([], miss))).toBe(false)
    })

  for (const id of ['wins-1', 'wins-2'])
    it(cover(id), () => {
      const win = () => ({ game: game() })
      const n = goalOf(id)
      expect(has(id, statsOf(list(n, win)))).toBe(true)
      // El entrenador ni suma ni corta la racha; unas tablas sí la cortan.
      expect(has(id, statsOf([...list(n - 1, win), { game: game({ source: 'jaque', blackRating: 2200 }) }]))).toBe(false)
      expect(has(id, statsOf([...list(n - 1, win), { game: game({ source: 'jaque', result: '0-1' }) }, win()]))).toBe(true)
      expect(has(id, statsOf([...list(n - 1, win), { game: game({ result: '1/2-1/2' }) }, win()]))).toBe(false)
    })

  it(cover('duo-1'), () => {
    expect(has('duo-1', statsOf([played({ cls: ['brilliant', 'brilliant'] })]))).toBe(true)
    expect(has('duo-1', statsOf([played({ cls: ['brilliant'] }), played({ cls: ['brilliant'] })]))).toBe(false)
    expect(has('duo-1', statsOf([played({ cls: ['brilliant', 'brilliant'] }, { result: '1/2-1/2' })]))).toBe(false)
  })

  it(cover('long-1'), () => {
    const moves = (n: number) => list(n, () => 'x')
    expect(has('long-1', statsOf([{ game: game({ moves: moves(139) }) }]))).toBe(true)
    expect(has('long-1', statsOf([{ game: game({ moves: moves(138) }) }]))).toBe(false)
    expect(has('long-1', statsOf([{ game: game({ moves: moves(160), termination: 'timeout' }) }]))).toBe(false)
  })

  it(cover('smother-1'), () => {
    const coz = 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#'.split(' ')
    expect(isSmothered(coz)).toBe(true)
    expect(has('smother-1', statsOf([{ game: game({ moves: coz }) }]))).toBe(true)
    expect(has('smother-1', statsOf([{ game: game({ moves: coz, userColor: 'black' }) }]))).toBe(false)
    // Mates que no lo son: de dama, y de caballo con casillas libres tapadas por otras piezas.
    expect(isSmothered('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' '))).toBe(false)
    expect(isSmothered('e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'.split(' '))).toBe(false)
  })

  const coach = (rating: number, o: Partial<ImportedGame> = {}) => ({ game: game({ source: 'jaque', whiteRating: undefined, blackRating: rating, termination: 'mate', ...o }) })
  for (const [id, ratings, below] of [['coach-1', [1400, 1500], [1000, 1300]], ['coach-2', [1800, 1700], [1400, 1500]], ['coach-3', [2200, 1900], [1800, 1700]]] as const)
    it(cover(id), () => {
      for (const r of ratings) {
        expect(has(id, statsOf([coach(r)]))).toBe(true)
        expect(has(id, statsOf([coach(r, { practice: true })]))).toBe(false)
        expect(has(id, statsOf([coach(r, { result: '1/2-1/2' })]))).toBe(false)
      }
      expect(has(id, statsOf(below.map((r) => coach(r))))).toBe(false)
      expect(has(id, statsOf([{ game: game({ blackRating: 2200, termination: 'mate' }) }]))).toBe(false)
    })

  for (const [id, stat] of [['daily-4', 'dailyPuzzles'], ['rating-4', 'puzzleRating']] as const)
    it(cover(id), () => {
      expect(has(id, { ...statsOf([]), [stat]: goalOf(id) })).toBe(true)
      expect(has(id, { ...statsOf([]), [stat]: goalOf(id) - 1 })).toBe(false)
    })

  it('hay una prueba para cada logro nuevo', () => {
    expect(ACHIEVEMENTS.filter((a) => a.difficulty === 'easy' && covered.has(a.id))).toEqual([])
    expect(ACHIEVEMENTS.length - covered.size).toBe(OLD)
  })

  it('contra el entrenador flojo no hay hazañas', () => {
    const f = gameFeats([played({ cls: ['brilliant', 'brilliant'], wp: LOW }, { source: 'jaque', whiteRating: undefined, blackRating: 1000, moves: ['Qh7#'], termination: 'mate' })])
    expect(Object.values(f).every((v) => v === 0)).toBe(true)
  })

  it('la pieza del mate', () => {
    expect(['Qh7#', 'exd8=N#', 'O-O-O#', 'Kd2#', 'e4#', 'e4'].map(matePiece)).toEqual(['Q', 'N', 'R', null, 'P', null])
  })
})

describe('las metas se pueden alcanzar con el contenido que hay', () => {
  const lessons = readdirSync('src/content/lessons').map((f) => JSON.parse(readFileSync(`src/content/lessons/${f}`, 'utf8')) as PathLesson & { steps: { type: string }[] })
  const finals = lessons.filter((l) => l.id.includes('-FIN-')).flatMap((l) => l.steps.filter((s) => s.type === 'play').map(() => l.id))
  it('lecciones, jefes, finales, maestros y temas', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(goalOf('stars-2'))
    expect([1, 2, 3, 4, 5].flatMap((n) => buildUnits(lessons, n)).length).toBeGreaterThanOrEqual(goalOf('boss-2'))
    expect(finals.length).toBeGreaterThanOrEqual(goalOf('finals-2'))
    expect(finals.filter((id) => id.startsWith('N3')).length).toBeGreaterThanOrEqual(goalOf('hardfinals-1'))
    const max = (masters.games as MasterGame[]).reduce((n, g) => n + guessIndices(g, masterPlies(g)).length * POINTS_MAX, 0)
    expect(goalOf('masters-1') / max).toBeLessThan(0.8)
    expect(TOOLS.length).toBe(goalOf('tools-2'))
    for (const th of TOOLS) expect(THEME_NAMES[th]).toBeTruthy()
  })
})

describe('calibración', () => {
  it('con unas 150 partidas y 160 puzzles se consiguen unos pocos, no casi todos', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const attempts = fakeAttempts(160, seed)
      const got = newlyUnlocked(statsOf(fakeGames(150, seed), { attempts }), []).filter((a) => covered.has(a.id))
      expect(got.length).toBeGreaterThan(0)
      expect(got.length).toBeLessThan(covered.size / 4)
      expect(got.filter((a) => a.difficulty === 'epic').length).toBeLessThanOrEqual(1)
    }
  })
})
