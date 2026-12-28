import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../account/syncStore', () => ({ SYNCED_EVENT: 'jaque:synced' }))
vi.stubGlobal('window', new EventTarget())
const store = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
})
vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ openings: [] }), { headers: { 'content-type': 'application/json' } }))

const { db, gradeCard } = await import('../../lib/db')
const { packEvals } = await import('../../lib/gameEvals')
const { loadGameDigest } = await import('../../lib/gameDigest')
const { readGameStats } = await import('../../lib/gameStatsCache')
const { buildReview, REVIEW_VERSION } = await import('../../lib/review')
const { Rating } = await import('../../lib/srs')
const { announceAchievements, XP_EVENT } = await import('../gamification/store')
const { pendingGames, reclassifyOutdated, REVIEWS_EVENT, saveReview, storeReview } = await import('./analysisQueue')
type GameReview = import('../../lib/review').GameReview
type PositionEval = import('../../lib/review').PositionEval
type ImportedGame = import('../../lib/types').ImportedGame

/** Mate del pastor visto por las negras: 3…Cf6 es el error grave (la buena, 3…g6). */
const MOVES = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
const ev = (cp: number, pv: string[], mate?: number): PositionEval => ({ depth: 12, lines: [mate !== undefined ? { mate, pv } : { cp, pv }] })
const EVALS = [ev(30, ['e2e4']), ev(-30, ['e7e5']), ev(20, ['d1h5']), ev(-10, ['b8c6']), ev(20, ['f1c4']), ev(-20, ['g7g6', 'h5f3']), ev(0, ['h5f7'], 1), { lines: [], depth: 0 }]
const game = (id: string, playedAt = 1): ImportedGame => ({ id, source: 'lichess', playedAt, speed: 'blitz', white: 'a', black: 'b', userColor: 'black', result: '1-0', moves: MOVES })
const review = (gameId: string, at = 5): GameReview => buildReview({ gameId, moves: MOVES, evals: EVALS, bookPlies: 0, result: '1-0' }, 12, at)
/** El mismo análisis con las clases de otra versión: la jugada `bad` como error grave y el resto, buenas. */
const older = (gameId: string, bad: number, best: string): GameReview => {
  const r = review(gameId)
  return { ...r, version: REVIEW_VERSION - 1, moves: r.moves.map((m, i) => ({ ...m, cls: i === bad ? 'blunder' : 'good', ...(i === bad && { bestUci: best, bestPv: [best] }) })) }
}

beforeEach(async () => {
  store.clear()
  await Promise.all(db.tables.map((t) => t.clear()))
  await db.syncMeta.put({ id: 'xpBackfill', value: 'x' })
})

it('actualizar la app no repite lo analizado: un análisis de otra versión también vale', async () => {
  await db.games.bulkPut([game('vieja', 1), game('actual', 2), game('nueva', 3)])
  await db.reviews.bulkPut([{ gameId: 'vieja', version: REVIEW_VERSION - 1 } as GameReview, { gameId: 'actual', version: REVIEW_VERSION } as GameReview])
  expect((await pendingGames(20)).map((g) => g.id)).toEqual(['nueva'])
})

describe('ejercicios de tus errores', () => {
  it('salen del fallo, con la buena; repetir el análisis no los duplica ni toca su repaso', async () => {
    await db.games.put(game('g'))
    await saveReview('g', review('g'), EVALS)
    expect(await db.mistakes.toArray()).toMatchObject([{ id: 'g#5', played: 'g8f6', best: 'g7g6', cls: 'blunder', color: 'black' }])
    await gradeCard('mistake', 'mistake:g#5', 'g#5', Rating.Good)
    const [saved, card] = [await db.mistakes.toArray(), await db.cards.toArray()]
    await saveReview('g', review('g', 9), EVALS)
    expect(await db.mistakes.toArray()).toEqual(saved)
    expect(await db.cards.toArray()).toEqual(card)
  })

  it('al reclasificar: fuera los que ya no son fallo (con su tarjeta), dentro los nuevos, y no se tocan los de otras partidas', async () => {
    await db.games.bulkPut([game('g'), game('otra')])
    await storeReview(game('g'), older('g', 3, 'g8f6'))
    await storeReview(game('otra'), older('otra', 3, 'g8f6')) // sin evaluaciones guardadas
    await db.gameEvals.put(packEvals('g', EVALS))
    expect((await db.mistakes.toArray()).map((m) => m.id)).toEqual(['g#3', 'otra#3'])
    expect(await reclassifyOutdated()).toBe(1)
    expect((await db.mistakes.toArray()).map((m) => m.id)).toEqual(['g#5', 'otra#3'])
    expect((await db.cards.toArray()).map((c) => c.id)).toEqual(['mistake:g#5', 'mistake:otra#3'])
    // La antigua sin evaluaciones se queda como estaba: ni se rehace ni se pone en cola.
    expect((await db.reviews.get('otra'))?.version).toBe(REVIEW_VERSION - 1)
    expect(await pendingGames(20)).toEqual([])
  })

  it('el que sigue siendo fallo conserva su repaso y su fecha, y estrena solución', async () => {
    await db.games.put(game('g'))
    await storeReview(game('g'), older('g', 5, 'd8e7'), new Date(1000))
    await gradeCard('mistake', 'mistake:g#5', 'g#5', Rating.Good)
    const card = await db.cards.get('mistake:g#5')
    await db.gameEvals.put(packEvals('g', EVALS))
    await reclassifyOutdated()
    expect(await db.mistakes.get('g#5')).toMatchObject({ best: 'g7g6', bestPv: ['g7g6', 'h5f3'], createdAt: 1000 })
    expect(await db.cards.get('mistake:g#5')).toEqual(card)
  })

  it('si entretanto se ha repetido el análisis, el de antes no lo pisa', async () => {
    const old = older('g', 3, 'g8f6')
    await storeReview(game('g'), review('g', 99))
    expect(await storeReview(game('g'), review('g', 5), new Date(), old)).toBe(false)
    expect((await db.reviews.get('g'))?.analyzedAt).toBe(99)
  })
})

describe('ponerse al día al abrir la app', () => {
  it('una partida con evaluaciones estropeadas no frena a las demás', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await db.games.bulkPut([game('a'), game('b')])
    await db.reviews.bulkPut([older('a', 3, 'g8f6'), older('b', 3, 'g8f6')])
    await db.gameEvals.bulkPut([{ ...packEvals('a', EVALS), positions: Array(EVALS.length).fill(null) }, packEvals('b', EVALS)])
    expect(await reclassifyOutdated()).toBe(1)
    expect((await db.reviews.get('b'))?.version).toBe(REVIEW_VERSION)
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('puntos débiles y resumen para los logros usan las clases nuevas', async () => {
    await db.games.put(game('g'))
    await db.reviews.put({ ...older('g', 3, 'g8f6'), black: { ...review('g').black, counts: { ...review('g').black.counts, brilliant: 1 } } })
    await db.gameEvals.put(packEvals('g', EVALS))
    expect((await readGameStats()).brilliantsTotal).toBe(1)
    expect((await loadGameDigest()).report.themes.some((x) => x.theme === 'mate')).toBe(false)
    let told = 0
    const on = () => told++
    window.addEventListener(REVIEWS_EVENT, on)
    await reclassifyOutdated()
    expect((await loadGameDigest()).report.themes.find((x) => x.theme === 'mate')?.allowed).toBe(1)
    expect((await readGameStats()).brilliantsTotal).toBe(0)
    expect(await reclassifyOutdated()).toBe(0)
    window.removeEventListener(REVIEWS_EVENT, on)
    expect(told).toBe(1)
  })

  it('un logro ganado no se quita ni se vuelve a avisar, aunque el brillante deje de serlo', async () => {
    const shown: string[] = []
    const on = (e: Event) => shown.push(...(e as CustomEvent<{ achievements: { id: string }[] }>).detail.achievements.map((a) => a.id))
    window.addEventListener(XP_EVENT, on)
    await db.games.put(game('g'))
    const brilliant = { ...older('g', 3, 'g8f6'), black: { ...review('g').black, counts: { ...review('g').black.counts, brilliant: 1 } } }
    await db.reviews.put(brilliant)
    await db.gameEvals.put(packEvals('g', EVALS))
    await announceAchievements()
    expect(shown.sort()).toEqual(['brilliant-1', 'games-1'])
    const saved = await db.achievements.toArray()
    await reclassifyOutdated()
    await announceAchievements()
    // Y si con otras reglas vuelve a serlo, tampoco.
    await saveReview('g', { ...brilliant, version: REVIEW_VERSION }, EVALS)
    await announceAchievements()
    window.removeEventListener(XP_EVENT, on)
    expect(shown).toHaveLength(2)
    expect(await db.achievements.toArray()).toEqual(saved)
  })
})

it('rehacer un análisis no vuelve a castigar las desviaciones de tu repertorio', async () => {
  await db.games.put(game('g'))
  await db.repertoire.put({ id: 'l', name: 'x', eco: '', color: 'black', uci: ['e2e4', 'e7e5', 'd1h5', 'g8f6'], addedAt: 1 })
  await saveReview('g', review('g'), EVALS)
  const cards = await db.cards.where('kind').equals('opening').toArray()
  expect(cards).toHaveLength(1)
  await saveReview('g', review('g', 9), EVALS)
  expect(await db.cards.where('kind').equals('opening').toArray()).toEqual(cards)
})

it('jugar otra apertura no cuenta como olvidar la tuya; salirte dentro de ella, sí', async () => {
  // El danés es 1.e4 e5 2.d4 exd4 3.c3: 2.Dh5 es otra apertura; 4.Cf3, salirse.
  const uci = ['e2e4', 'e7e5', 'd2d4', 'e5d4', 'c2c3', 'd4c3', 'f1c4']
  await db.repertoire.put({ id: 'w:d', name: 'Danés', eco: '', color: 'white', uci, repId: 'g:danes', addedAt: 1 })
  await db.games.put({ ...game('otra'), userColor: 'white' })
  await saveReview('otra', review('otra'), EVALS)
  expect(await db.cards.where('kind').equals('opening').count()).toBe(0)
  await db.games.put({ ...game('dentro'), userColor: 'white', moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Nf3', 'd6'] })
  await saveReview('dentro', review('dentro'), EVALS)
  expect((await db.cards.where('kind').equals('opening').toArray()).map((c) => c.id)).toEqual(['opening:w:d#6'])
})
