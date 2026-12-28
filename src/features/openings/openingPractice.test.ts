import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import alapin from '../../content/guides/alapin.json'
import alfil from '../../content/guides/contra-alfil.json'
import danes from '../../content/guides/danes.json'
import { REPERTOIRES } from '../../content/repertoireData'
import { sanLineToUci } from '../../lib/chess'
import { Chess } from '../../lib/chessjs'
import { db } from '../../lib/db'
import type { Guide } from '../../lib/guide'
import { lineId } from '../../lib/openings'
import { learnGuideLine } from './guideStore'
import { parseRecall, recallPart, slipOfGame } from './openingPractice'
import { startRep } from './repertoireStore'

const guide = danes as unknown as Guide
const game = (moves: string, userColor: 'white' | 'black' = 'white') => ({ id: 'inventada', playedAt: 1, userColor, moves: moves.split(' ') })

beforeEach(async () => {
  await Promise.all([db.repertoire.clear(), db.cards.clear(), db.settings.clear()])
})

describe('dónde te saliste en una partida', () => {
  it('sin repertorio no hay nada que decir', async () => {
    expect(await slipOfGame(game('e4 e5 d4 exd4 c3 dxc3 h3'))).toBeNull()
  })
  it('en una guía tuya: la jugada, la que se enseña y su línea', async () => {
    await learnGuideLine(guide, guide.lines[0], new Set())
    expect(await slipOfGame(game('e4 e5 d4 exd4 c3 dxc3 h3 Nc6'))).toMatchObject({ repId: 'g:danes', slip: { ply: 6, played: 'h3', move: { ply: 6 } } })
    // Otra apertura, el otro color o seguirla bien: nada.
    expect(await slipOfGame(game('d4 d5 c4 e6'))).toBeNull()
    expect(await slipOfGame(game('e4 e5 d4 exd4 c3 dxc3 h3', 'black'))).toBeNull()
    expect(await slipOfGame(game(guide.lines[0].san))).toBeNull()
  })
  it('en la Alapin: con la guía, y con el repertorio que ya la traía', async () => {
    const g = alapin as unknown as Guide
    const slip = game('e4 c5 c3 d5 exd5 Qxd5 Nf3 Nc6')
    await startRep('n1-w-italiana')
    expect(await slipOfGame(slip)).toMatchObject({ repId: 'n1-w-italiana', slip: { ply: 6, played: 'Nf3', move: { san: 'd4' } } })
    await learnGuideLine(g, g.lines.find((l) => l.id === 'd5')!, new Set())
    expect(await slipOfGame(slip)).toMatchObject({ slip: { ply: 6, played: 'Nf3', move: { san: 'd4' } } })
    await db.repertoire.where('id').noneOf((await db.repertoire.toArray()).filter((l) => l.repId === 'g:alapin').map((l) => l.id)).delete()
    expect(await slipOfGame(slip)).toMatchObject({ repId: 'g:alapin', slip: { ply: 6, played: 'Nf3', move: { san: 'd4' } } })
  })
  it('con negras: contra la apertura del Alfil', async () => {
    const g = alfil as unknown as Guide
    await learnGuideLine(g, g.lines[0], new Set())
    expect(await slipOfGame(game('e4 e5 Bc4 Nf6 d3 h6 Nf3', 'black'))).toMatchObject({ repId: 'g:contra-alfil', slip: { ply: 5, played: 'h6', move: { san: 'Bc5' } } })
    expect(await slipOfGame(game('e4 e5 Bc4 Nf6 d3 h6 Nf3'))).toBeNull()
  })
  it('una línea que cambió: quien tenía la de antes sigue con ella', async () => {
    const line = REPERTOIRES.find((r) => r.id === 'n5-e4-berlinesa')!.lines.find((l) => l.was)!
    const uci = sanLineToUci(new Chess().fen(), line.was![0].split(' '))
    await db.repertoire.put({ id: lineId('black', uci), name: `Berlinesa — ${line.name}`, eco: 'C55', color: 'black', uci, addedAt: 7, repId: 'n5-e4-berlinesa' })
    await startRep('n5-e4-berlinesa')
    expect(await slipOfGame(game(line.was![0], 'black'))).toBeNull()
    expect(await slipOfGame(game('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 O-O', 'black'))).toMatchObject({ slip: { played: 'h6', move: { san: 'Bc5' } } })
    await db.repertoire.clear()
    await startRep('n5-e4-berlinesa')
    expect(await slipOfGame(game('e4 e5 Nf3 Nc6 Bc4 Nf6 d3 h6 O-O', 'black'))).toMatchObject({ slip: { played: 'h6', move: { san: 'Be7' } } })
  })
  it('en un repertorio del curso', async () => {
    await startRep('n1-w-italiana')
    expect(await slipOfGame(game('e4 e5 Nf3 Nc6 Bc4 Bc5 h3 Nf6'))).toMatchObject({ repId: 'n1-w-italiana', slip: { ply: 6, played: 'h3', move: { san: 'c3' } } })
  })
})

it('la parte de la dirección va y vuelve; lo que no existe no abre nada', () => {
  const l = guide.lines[0]
  expect(parseRecall(recallPart(l, 5), guide.lines)).toEqual({ line: l, from: 5 })
  expect(parseRecall(recallPart(l), guide.lines)).toEqual({ line: l, from: 0 })
  expect(parseRecall(recallPart(l, 500), guide.lines)).toEqual({ line: l, from: 0 })
  expect(parseRecall('m:nada', guide.lines)).toBeNull()
  expect(parseRecall('l:principal', guide.lines)).toBeNull()
})
