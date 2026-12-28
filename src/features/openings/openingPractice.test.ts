import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import danes from '../../content/guides/danes.json'
import { db } from '../../lib/db'
import type { Guide } from '../../lib/guide'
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
