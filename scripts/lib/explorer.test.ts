import { describe, expect, it } from 'vitest'
import { addLine, countGame, gameLevels, newNode, nodeTotal, parseMovetext, pickMoves } from './explorer.ts'

describe('explorer (NEW-015)', () => {
  it('parsea el texto de jugadas de Lichess con relojes', () => {
    const txt = '1. e4 { [%clk 0:10:00] } 1... e5 { [%clk 0:10:00] } 2. Qh5 2... Nc6 3. Bc4 Nf6?? 4. Qxf7# 1-0'
    expect(parseMovetext(txt, 10)).toEqual(['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7'])
    expect(parseMovetext(txt, 3)).toEqual(['e4', 'e5', 'Qh5'])
    // Cortado a medio comentario o a media jugada.
    expect(parseMovetext('1. e4 { [%clk 0:10:00] } 1... e5 { [%cl', 10, true)).toEqual(['e4', 'e5'])
    expect(parseMovetext('1. e4 { [%clk 0:10:00] } 1... Nf', 10, true)).toEqual(['e4'])
  })

  it('franjas por ritmo y media de rating', () => {
    expect(gameLevels('Rated Bullet game', 1400, 1400)).toEqual([])
    expect(gameLevels('Rated Blitz game', 1400, 1400)).toEqual([2, 3])
    expect(gameLevels('Rated Rapid tournament https://x', 2000, 2200)).toEqual([5])
    expect(gameLevels('Rated Classical game', 0, 1500)).toEqual([])
  })

  it('cuenta por el repertorio y un nivel más', () => {
    const root = newNode(true)
    addLine(root, ['e4', 'e5', 'Nf3'])
    countGame(root, ['e4', 'e5', 'Nf3', 'Nc6'], 1)
    countGame(root, ['e4', 'c5', 'Nf3', 'd6'], 0)
    countGame(root, ['e4', 'c5', 'Nc3'], 0.5)
    countGame(root, ['d4', 'd5'], 1)
    expect(nodeTotal(root)).toBe(4)
    const afterE4 = root.moves.get('e4')!.child!
    expect(pickMoves(afterE4, 6, 1)).toEqual([
      ['c5', 2, 0, 1],
      ['e5', 1, 1, 0],
    ])
    // Fuera del repertorio (1…c5) se apunta solo la jugada siguiente.
    const sicilian = afterE4.moves.get('c5')!.child!
    expect(sicilian.rep).toBe(false)
    expect(nodeTotal(sicilian)).toBe(2)
    expect(sicilian.moves.get('Nf3')!.child).toBeUndefined()
    // 1.d4 está fuera desde la raíz: cuenta en la raíz y su respuesta, nada más.
    expect(root.moves.get('d4')!.child!.moves.get('d5')!.n).toBe(1)
  })

  it('guarda siempre la jugada del repertorio aunque sea rara', () => {
    const root = newNode(true)
    addLine(root, ['a3'])
    for (let i = 0; i < 300; i++) countGame(root, ['e4'], 1)
    for (let i = 0; i < 3; i++) countGame(root, ['a3'], 0)
    expect(pickMoves(root).map((m: [string, number, number, number]) => m[0])).toEqual(['e4', 'a3'])
  })
})
