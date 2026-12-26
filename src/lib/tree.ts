import type { ImportedGame } from './types.ts'

/** Árbol de tu repertorio real (idea de OpeningTree/Chessbook): jugadas, resultados y desviaciones. */
export interface TreeNode {
  san: string
  /** Media jugada de este nodo (0 = primera jugada de las blancas). */
  ply: number
  games: number
  /** Puntos del usuario (victoria 1, tablas ½). */
  points: number
  children: TreeNode[]
}

export function buildTree(games: ImportedGame[], color: 'white' | 'black', depth = 10): TreeNode {
  const root: TreeNode = { san: '', ply: -1, games: 0, points: 0, children: [] }
  for (const g of games) {
    if (g.userColor !== color || g.startFen) continue
    const p = g.result === '1/2-1/2' ? 0.5 : (g.result === '1-0') === (color === 'white') ? 1 : 0
    root.games++
    root.points += p
    let node = root
    for (let i = 0; i < Math.min(depth, g.moves.length); i++) {
      let child = node.children.find((c) => c.san === g.moves[i])
      if (!child) {
        child = { san: g.moves[i], ply: i, games: 0, points: 0, children: [] }
        node.children.push(child)
      }
      child.games++
      child.points += p
      node = child
    }
  }
  const sort = (n: TreeNode) => {
    n.children.sort((a, b) => b.games - a.games)
    n.children.forEach(sort)
  }
  sort(root)
  return root
}
