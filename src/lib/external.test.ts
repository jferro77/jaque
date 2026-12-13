import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { exportData, importData, clearLocalData } from './backup'
import { gradeCard, JaqueDB, recordPuzzleAttempt } from './db'
import {
  chesscomAccount,
  chesscomOpeningName,
  lichessPublicAccount,
  usernameProblem,
  chesscomRatings,
  estimateRating,
  lichessAuthUrl,
  lichessRatings,
  parseChesscomGame,
  parseLichessGame,
  pkceChallenge,
  suggestedLevel,
} from './external'
import { Rating } from './srs'

describe('integraciones', () => {
  it('PKCE S256 (vector del RFC 7636)', async () => {
    expect(await pkceChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).toBe(
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    )
    const u = new URL(lichessAuthUrl({ redirectUri: 'http://localhost:5173/?lichess=callback', challenge: 'c', state: 's' }))
    expect(u.searchParams.get('code_challenge_method')).toBe('S256')
    expect(u.searchParams.get('redirect_uri')).toContain('lichess=callback')
  })

  it('partida de Lichess', () => {
    const g = parseLichessGame(
      {
        id: 'abc',
        variant: 'standard',
        speed: 'blitz',
        createdAt: 1,
        status: 'mate',
        winner: 'black',
        moves: 'f3 e5 g4 Qh4#',
        opening: { eco: 'A00', name: "Barnes Opening: Fool's Mate" },
        players: { white: { user: { name: 'Pepe' }, rating: 1200 }, black: { user: { name: 'Yo' }, rating: 1300 } },
      },
      'yo',
    )!
    expect(g).toMatchObject({ id: 'lichess:abc', userColor: 'black', result: '0-1', eco: 'A00' })
    expect(g.moves).toHaveLength(4)
  })

  it('partida de Chess.com', () => {
    const pgn = '[Event "Live"]\n[ECO "C20"]\n\n1. e4 {[%clk 0:05:00]} e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0'
    const g = parseChesscomGame(
      {
        uuid: 'u1',
        url: 'https://www.chess.com/game/live/1',
        pgn,
        rules: 'chess',
        time_class: 'rapid',
        end_time: 100,
        eco: 'https://www.chess.com/openings/Kings-Pawn-Opening',
        white: { username: 'Yo', rating: 900, result: 'win' },
        black: { username: 'Rival', rating: 950, result: 'checkmated' },
      },
      'yo',
    )!
    expect(g).toMatchObject({ id: 'chesscom:u1', userColor: 'white', result: '1-0', eco: 'C20', opening: 'Kings Pawn Opening' })
    expect(g.moves.at(-1)).toBe('Qxf7#')
  })

  it('nombre de apertura de Chess.com sin la cola de jugadas', () => {
    expect(chesscomOpeningName('Pirc-Defense-Main-Line...5.g3-O-O-6.Bg2-c6-7.O-O')).toBe('Pirc Defense Main Line')
    expect(chesscomOpeningName('Indian-Game-East-Indian-Colle-System-4...O-O-5.O-O-d6')).toBe('Indian Game East Indian Colle System')
    expect(chesscomOpeningName('Kings-Indian-Defense-Samisch-Normal-Defense-6.Be3-a6')).toBe('Kings Indian Defense Samisch Normal Defense')
    expect(chesscomOpeningName('Four-Knights-Game-Glek-Variation')).toBe('Four Knights Game Glek Variation')
  })

  it('ratings y nivel sugerido', () => {
    const li = { id: 'lichess' as const, username: 'a', updatedAt: 0, ratings: lichessRatings({ blitz: { rating: 1800, games: 50 }, rapid: { rating: 1700, games: 3 } }) }
    expect(estimateRating([li])).toBe(1500) // blitz (rapid tiene pocas partidas) − 300
    const cc = { id: 'chesscom' as const, username: 'b', updatedAt: 0, ratings: chesscomRatings({ chess_rapid: { last: { rating: 1100 }, record: { win: 20, loss: 10, draw: 0 } } }) }
    expect(suggestedLevel([cc])!.level.name).toBe('Club bajo')
    expect(estimateRating([li, cc])).toBe(1300)
    expect(estimateRating([])).toBeNull()
  })
})

describe('copia de seguridad', () => {
  it('exportar, borrar e importar conserva el progreso', async () => {
    const d = new JaqueDB('backup')
    const t = new Date('2026-01-01T10:00:00Z')
    await recordPuzzleAttempt({ id: 'p', rating: 1000 }, false, d, t)
    await gradeCard('opening', 'opening:x#1', 'x', Rating.Good, d, t)
    const dump = JSON.parse(JSON.stringify(await exportData(d)))
    await clearLocalData(d)
    expect(await d.cards.count()).toBe(0)
    await importData(dump, d)
    expect(await d.cards.count()).toBe(2)
    expect((await d.cards.get('opening:x#1'))!.card.due).toBeInstanceOf(Date)
    expect(await d.puzzleAttempts.count()).toBe(1)
    await expect(importData({ app: 'otra' }, d)).rejects.toThrow()
  })
})

describe('usernameProblem', () => {
  it('acepta usuarios válidos', () => {
    for (const u of ['ab', 'Carlo_Ama-91', ' hikaru ', 'x'.repeat(30)]) expect(usernameProblem(u)).toBeNull()
  })
  it('explica por qué no vale', () => {
    expect(usernameProblem('')).toBe('Escribe tu usuario.')
    expect(usernameProblem('a')).toMatch(/corto/)
    expect(usernameProblem('x'.repeat(31))).toMatch(/largo/)
    expect(usernameProblem('juan pérez')).toMatch(/espacios/)
    expect(usernameProblem('yo@correo.com')).toMatch(/correo/)
    expect(usernameProblem('peñón')).toMatch(/Solo letras/)
  })
  it('no llama a la API con un usuario inválido', async () => {
    await expect(chesscomAccount('a b')).rejects.toThrow(/espacios/)
    await expect(lichessPublicAccount('')).rejects.toThrow(/Escribe/)
  })
})
