import { describe, expect, it } from 'vitest'
import {
  addMove,
  branchPoint,
  branchesAt,
  continuation,
  exportBranches,
  fromLine,
  importBranches,
  isMain,
  judgeTry,
  lineThrough,
  mainLine,
  newTree,
  pathTo,
  removeNode,
  setData,
} from './variationTree'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const sans = (tree: ReturnType<typeof fromLine>, ids: string[]) => ids.map((i) => tree.nodes[i].san)

describe('variationTree', () => {
  it('fromLine crea la línea principal y para en una jugada ilegal', () => {
    const tree = fromLine(START, ['e4', 'e5', 'Nf3', 'Ke8'])
    expect(sans(tree, mainLine(tree))).toEqual(['e4', 'e5', 'Nf3'])
    expect(tree.nodes[mainLine(tree)[2]].ply).toBe(2)
  })

  it('jugar en medio crea una rama sin borrar la partida', () => {
    const tree = fromLine(START, ['e4', 'e5', 'Nf3', 'Nc6'])
    const [e4] = mainLine(tree)
    const r = addMove(tree, e4, 'c7c5')!
    expect(sans(r.tree, mainLine(r.tree))).toEqual(['e4', 'e5', 'Nf3', 'Nc6'])
    expect(r.tree.nodes[r.id].san).toBe('c5')
    expect(isMain(r.tree, r.id)).toBe(false)
    expect(branchesAt(r.tree, e4)).toEqual([r.id])
    expect(branchPoint(r.tree, r.id)).toBe(e4)
    // El árbol original no cambia (inmutable).
    expect(tree.nodes[e4].children).toHaveLength(1)
  })

  it('repetir una jugada existente reutiliza su nodo', () => {
    const tree = fromLine(START, ['e4', 'e5'])
    const [e4, e5] = mainLine(tree)
    const r = addMove(tree, e4, 'e7e5')!
    expect(r.id).toBe(e5)
    expect(r.tree).toBe(tree)
    expect(addMove(tree, e4, 'e2e4')).toBeNull()
  })

  it('camino, continuación y línea que pasa por un nodo', () => {
    let tree = fromLine(START, ['d4', 'd5'])
    const [d4] = mainLine(tree)
    let r = addMove(tree, d4, 'g8f6')!
    const nf6 = r.id
    r = addMove(r.tree, nf6, 'c2c4')!
    tree = r.tree
    expect(sans(tree, pathTo(tree, r.id))).toEqual(['d4', 'Nf6', 'c4'])
    expect(sans(tree, continuation(tree, d4))).toEqual(['d5'])
    expect(sans(tree, lineThrough(tree, nf6))).toEqual(['d4', 'Nf6', 'c4'])
    expect(branchPoint(tree, r.id)).toBe(d4)
    expect(isMain(tree, tree.root)).toBe(true)
  })

  it('removeNode quita la rama y sus hijos', () => {
    const tree = fromLine(START, ['e4', 'e5'])
    const [e4] = mainLine(tree)
    let r = addMove(tree, e4, 'c7c5')!
    const c5 = r.id
    r = addMove(r.tree, c5, 'g1f3')!
    const cut = removeNode(r.tree, c5)
    expect(cut.nodes[c5]).toBeUndefined()
    expect(cut.nodes[r.id]).toBeUndefined()
    expect(cut.nodes[e4].children).toHaveLength(1)
    expect(removeNode(cut, cut.root)).toBe(cut)
  })

  it('exportBranches/importBranches conservan ramas, ids y datos', () => {
    const base = fromLine<{ n: number }>(START, ['e4', 'e5', 'Nf3'])
    const [e4, e5] = mainLine(base)
    let r = addMove(base, e4, 'c7c5')!
    let tree = setData(r.tree, r.id, { n: 1 })
    r = addMove(tree, r.id, 'g1f3')!
    tree = r.tree
    r = addMove(tree, e5, 'f1c4')!
    tree = r.tree
    const stored = exportBranches(tree)
    expect(stored.map((s) => s.uci)).toEqual(['c7c5', 'f1c4', 'g1f3'])
    expect(stored[0].data).toEqual({ n: 1 })
    const back = importBranches(fromLine<{ n: number }>(START, ['e4', 'e5', 'Nf3']), stored)
    expect(Object.keys(back.nodes).sort()).toEqual(Object.keys(tree.nodes).sort())
    // Los ids nuevos no chocan con los importados.
    const next = addMove(back, back.root, 'd2d4')!
    expect(tree.nodes[next.id]).toBeUndefined()
    // Ramas que ya no encajan (otra partida) se ignoran.
    const other = importBranches(fromLine(START, ['d4']), stored as never)
    expect(Object.keys(other.nodes)).toHaveLength(2)
  })

  it('newTree empieza solo con la raíz', () => {
    const tree = newTree(START)
    expect(mainLine(tree)).toEqual([])
    expect(pathTo(tree, tree.root)).toEqual([])
  })
})

describe('judgeTry', () => {
  // Tras 1.e4 e5 2.Cf3 Cc6 3.Ac4: las negras tienen varias jugadas normales.
  const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3'

  it('la mejor del motor es «Mejor»', () => {
    const before = { lines: [{ cp: -30, pv: ['g8f6', 'd2d3'] }], depth: 12 }
    const after = { lines: [{ cp: 30, pv: ['d2d3'] }], depth: 12 }
    const j = judgeTry(FEN, 'g8f6', before, after)!
    expect(j.cls).toBe('best')
    expect(j.bestUci).toBe('g8f6')
    expect(j.replyPv[0]).toBe('d2d3')
  })

  it('usa los umbrales del análisis: dejarse la dama es error grave', () => {
    const before = { lines: [{ cp: -30, pv: ['g8f6'] }], depth: 12 }
    const after = { lines: [{ cp: 600, pv: ['f3g5'] }], depth: 12 }
    const j = judgeTry(FEN, 'd8g5', before, after)!
    expect(j.cls).toBe('blunder')
    expect(j.bestUci).toBe('g8f6')
    expect(j.evalAfter.cp).toBe(600)
    expect(j.replyScore).toEqual({ cp: 600 })
  })

  it('una pérdida pequeña es «Buena»', () => {
    const before = { lines: [{ cp: -30, pv: ['g8f6'] }], depth: 12 }
    const after = { lines: [{ cp: 60, pv: ['d2d3'] }], depth: 12 }
    expect(judgeTry(FEN, 'f8c5', before, after)!.cls).toBe('good')
  })

  it('jugada ilegal → null', () => {
    expect(judgeTry(FEN, 'e2e4', { lines: [], depth: 0 }, { lines: [], depth: 0 })).toBeNull()
  })
})
