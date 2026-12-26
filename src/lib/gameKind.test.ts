import { describe, expect, it } from 'vitest'
import { analyzeGame } from './analyzeGame'
import GAMES from './chess960.fixture.json'
import { findConversions } from './convert'
import { parseChesscomGame, parseLichessGame } from './external'
import { isRegular, kindsOf, readVariant, STANDARD, startOf } from './gameKind'
import { gameStats, periodSummary } from './highlights'
import { buildReport } from './insights'
import { guessColor, parsePgn, sameGame } from './pgnImport'
import { bookPositions } from './review'
import { fakeGames } from './testHistory'
import { buildTree } from './tree'
import type { ImportedGame } from './types'

const chesscom = (g: (typeof GAMES)[number], rules = g.rules) => ({
  url: 'https://www.chess.com/game/live/1', uuid: 'u1', rules, time_class: 'blitz', end_time: 1_790_000_000,
  eco: 'https://www.chess.com/openings/Kings-Pawn-Opening',
  pgn: `[Event "Live Chess"]\n[Variant "${rules === 'chess960' ? 'Chess960' : ''}"]\n[SetUp "1"]\n[FEN "${g.fen}"]\n[Result "*"]\n\n${g.moves} *`,
  white: { username: 'Yo', rating: 1500, result: 'win' }, black: { username: 'Rival', rating: 1900, result: 'resigned' },
})
const G960 = GAMES[0]
const ODDS = GAMES.find((g) => g.rules === 'oddschess')!

describe('Variantes que se importan', () => {
  it('Chess.com: 960 y con ventaja, con su posición inicial y sin apertura', () => {
    const a = parseChesscomGame(chesscom(G960), 'yo')!
    expect(a).toMatchObject({ variant: 'chess960', startFen: G960.fen, userColor: 'white' })
    expect(a.moves).toEqual(G960.moves.split(' '))
    expect(a.opening ?? a.eco).toBeUndefined()
    expect(parseChesscomGame(chesscom(ODDS), 'yo')).toMatchObject({ variant: 'odds' })
  })
  it('Chess.com: las de otras reglas no', () => {
    for (const r of ['bughouse', 'crazyhouse', 'threecheck', 'kingofthehill']) expect(parseChesscomGame(chesscom(G960, r), 'yo')).toBeNull()
  })
  it('Lichess: 960, desde una posición (también si empiezan negras) y contra la máquina', () => {
    const base = { id: 'x', createdAt: 1, speed: 'rapid', status: 'resign', winner: 'white' as const, players: { white: { user: { name: 'Yo' } }, black: { aiLevel: 3 } } }
    const g = parseLichessGame({ ...base, variant: 'chess960', initialFen: G960.fen.replace('HAha', 'KQkq'), moves: G960.moves }, 'yo')!
    expect(g).toMatchObject({ variant: 'chess960', startFen: G960.fen, bot: true, black: 'Stockfish 3' })
    const p = parseLichessGame({ ...base, variant: 'fromPosition', initialFen: '4k3/8/8/8/8/8/4P3/4K3 b - - 0 1', moves: 'Ke7 Kd2' }, 'yo')!
    expect(p).toMatchObject({ variant: 'position', startFen: '4k3/8/8/8/8/8/4P3/4K3 b - - 0 1' })
    for (const v of ['atomic', 'antichess', 'horde', 'racingKings', 'crazyhouse', 'threeCheck', 'kingOfTheHill']) expect(parseLichessGame({ ...base, variant: v, moves: 'e4 e5' }, 'yo')).toBeNull()
    expect(parseLichessGame({ ...base, players: { ...base.players, black: { user: { name: 'Rival' } } }, variant: 'standard', moves: 'e4 e5' }, 'yo')!.bot).toBeUndefined()
  })
  it('la 960 que coincide con la posición de siempre sigue siendo 960, sin posición propia', () => {
    expect(startOf(STANDARD, true)).toEqual({ variant: 'chess960' })
    expect(startOf(STANDARD, false)).toEqual({})
    expect(startOf('8/8/8/8/8/8/8/8 w - - 0 1', false)).toBeNull()
    expect(readVariant('Three-check')).toBeNull()
    expect(readVariant('Chess960')).toEqual({ is960: true })
  })
})

const BOT = `[Event "Vs. Computer"]
[Site "Chess.com"]
[Date "2026.12.20"]
[White "MiUsuario"]
[Black "Prueba-BOT"]
[Result "1-0"]
[WhiteElo "1200"]
[BlackElo "1100"]
[TimeControl "-"]
[Termination "MiUsuario won by checkmate"]

1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`

describe('Pegar un PGN', () => {
  it('reconoce el bot, el color, la fecha y el final', () => {
    const r = parsePgn(BOT, Date.parse('2026-12-26'))
    if (!('game' in r)) throw new Error('no se leyó')
    expect(r.game).toMatchObject({ source: 'pgn', bot: true, site: 'chesscom', result: '1-0', termination: 'mate', botColor: 'black', speed: '' })
    expect(guessColor(r.game, [])).toBe('white')
    expect(new Date(r.game.playedAt).getDate()).toBe(20)
    // La misma partida, la misma huella.
    expect(parsePgn(BOT.replace(/\n/g, '\r\n'))).toMatchObject({ game: { id: r.game.id } })
    expect(sameGame(r.game, { ...r.game, white: 'miusuario' })).toBe(true)
  })
  it('vale con las jugadas solas o con texto delante; entonces no se sabe el color', () => {
    const r = parsePgn('1. e4 e5 2. Nf3 Nc6')
    if (!('game' in r)) throw new Error('no se leyó')
    expect(guessColor(r.game, ['yo'])).toBeNull()
    expect(r.game.bot).toBeUndefined()
    expect(parsePgn(`Mira mi partida:\n${BOT}`)).toHaveProperty('game')
  })
  it('una 960 pegada queda igual que la importada', () => {
    const js = chesscom(G960)
    expect(parsePgn(js.pgn)).toMatchObject({ game: { variant: 'chess960', startFen: G960.fen, moves: parseChesscomGame(js, 'yo')!.moves } })
  })
  it('dice por qué no vale', () => {
    const why = (s: string) => (parsePgn(s) as { problem?: string }).problem
    expect(why('  ')).toBe('empty')
    expect(why('Mira esta partida https://www.chess.com/game/computer/123')).toBe('link')
    expect(why(`${BOT}\n\n${BOT}`)).toBe('many')
    expect(why('[Variant "Crazyhouse"]\n\n1. e4 e5')).toBe('variant')
    expect(why('1. e4 d5 2. exd5 Qxd5 3. P@e4 *')).toBe('variant')
    expect(why('[StartFen4 "R-0,0,0,0"]\n\n1. h2-h3 .. b7-c7')).toBe('variant')
    expect(why('[Variant "Chess960"]\n\n1. e4 e5')).toBe('position')
    expect(why('hola')).toBe('invalid')
    expect(why('1. e4 e5 2. Ke5')).toBe('invalid')
  })
})

describe('Qué cuenta en cada sitio', () => {
  const normal = fakeGames(30)
  const as = (extra: Partial<ImportedGame>) => normal.map(({ game, review }) => ({ game: { ...game, ...extra, id: `${game.id}-x` }, review: { ...review, gameId: `${game.id}-x` } }))
  const others = [...as({ variant: 'chess960', startFen: G960.fen }), ...as({ variant: 'odds', startFen: ODDS.fen }), ...as({ bot: true }), ...as({ source: 'pgn' })]

  it('logros y destacadas: igual con y sin las otras partidas', () => {
    expect(gameStats([...normal, ...others])).toEqual(gameStats(normal))
    const now = Math.max(...normal.map((x) => x.game.playedAt))
    expect(periodSummary([...normal, ...others], 'all', now)).toEqual(periodSummary(normal, 'all', now))
  })
  it('puntos débiles: los bots suman, 960 y ventaja no; los récords, solo con las normales', () => {
    const only = buildReport(normal)
    expect(buildReport([...normal, ...as({ variant: 'chess960', startFen: G960.fen })])).toEqual(only)
    const withBots = buildReport([...normal, ...as({ bot: true })])
    expect(withBots.games).toBe(60)
    expect(withBots.records).toEqual(only.records)
    expect(withBots.brilliants).toEqual(only.brilliants)
  })
  it('árbol de aperturas y «Remata tu ventaja»', () => {
    const games = normal.map((x) => x.game)
    expect(buildTree([...games, ...as({ startFen: G960.fen }).map((x) => x.game)], 'white')).toEqual(buildTree(games, 'white'))
    expect(findConversions(as({ variant: 'odds' }))).toEqual([])
  })
  it('tipos', () => {
    expect(isRegular({ source: 'chesscom' })).toBe(true)
    expect(isRegular({ source: 'jaque' })).toBe(true)
    expect(kindsOf({ source: 'pgn', variant: 'chess960', bot: true })).toEqual(['chess960', 'bot'])
  })
  it('la revisión empieza en la posición de la partida y no tiene teoría', async () => {
    const g = parseChesscomGame(chesscom(G960), 'yo')!
    const book = bookPositions([['g1f3', 'c7c5', 'c2c4']])
    const seen: string[] = []
    const r = await analyzeGame(g, async (fen, depth) => (seen.push(fen), { depth, lines: [{ cp: 10, pv: [] }] }), { bookEpds: book, depth: 1 })
    expect(seen).toContain(G960.fen)
    expect(r.moves).toHaveLength(g.moves.length)
    expect(r.moves.some((m) => m.cls === 'book')).toBe(false)
  })
})
