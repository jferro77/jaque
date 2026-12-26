import { Chess } from './chessjs.ts'
import { playUci } from './chess.ts'
import { buildReview, type MoveClass, type PositionEval, type Score } from './review.ts'

/**
 * Árbol de variantes (NEW-020): una línea principal (la partida o lo que se jugó primero) y ramas que salen de
 * cualquier posición. Puro e inmutable: cada cambio devuelve un árbol nuevo. El primer hijo de un nodo es su
 * continuación principal; los demás son variantes. Añadir una jugada nunca borra lo que había.
 */

export interface TreeMove<D = unknown> {
  id: string
  /** `null` solo en la raíz. */
  parent: string | null
  /** Jugada que lleva a este nodo (vacía en la raíz). */
  uci: string
  san: string
  /** Posición tras la jugada (en la raíz, la posición inicial). */
  fen: string
  /** Media jugada de esta jugada contando desde el inicio del árbol (la raíz es -1). */
  ply: number
  children: string[]
  /** Datos de la jugada (p. ej. su valoración); se guardan con ella. */
  data?: D
}

export interface VariationTree<D = unknown> {
  root: string
  nodes: Record<string, TreeMove<D>>
  /** Siguiente número para los identificadores nuevos. */
  seq: number
}

export const ROOT = 'r'

export function newTree<D = unknown>(fen: string): VariationTree<D> {
  return { root: ROOT, nodes: { [ROOT]: { id: ROOT, parent: null, uci: '', san: '', fen, ply: -1, children: [] } }, seq: 1 }
}

function insert<D>(tree: VariationTree<D>, parentId: string, uci: string, id?: string, data?: D): { tree: VariationTree<D>; id: string } | null {
  const parent = tree.nodes[parentId]
  if (!parent) return null
  const chess = new Chess(parent.fen)
  const m = playUci(chess, uci)
  if (!m) return null
  const normal = m.from + m.to + (m.promotion ?? '')
  const existing = parent.children.find((c) => tree.nodes[c].uci === normal)
  if (existing) return { tree, id: existing }
  const newId = id ?? `n${tree.seq}`
  if (tree.nodes[newId]) return null
  const num = Number(newId.slice(1))
  const node: TreeMove<D> = { id: newId, parent: parentId, uci: normal, san: m.san, fen: chess.fen(), ply: parent.ply + 1, children: [] }
  if (data !== undefined) node.data = data
  return {
    id: newId,
    tree: {
      root: tree.root,
      seq: Math.max(tree.seq, Number.isFinite(num) ? num + 1 : tree.seq),
      nodes: { ...tree.nodes, [parentId]: { ...parent, children: [...parent.children, newId] }, [newId]: node },
    },
  }
}

/**
 * Juega `uci` desde el nodo `parentId`. Si esa jugada ya estaba (en la línea principal o en una rama), devuelve
 * su nodo sin tocar el árbol; si es nueva, crea una rama. `null` si la jugada es ilegal.
 */
export function addMove<D>(tree: VariationTree<D>, parentId: string, uci: string): { tree: VariationTree<D>; id: string } | null {
  return insert(tree, parentId, uci)
}

/** Árbol con una sola línea (SAN o UCI) desde `fen`; se para en la primera jugada ilegal. */
export function fromLine<D = unknown>(fen: string, moves: string[]): VariationTree<D> {
  let tree = newTree<D>(fen)
  let at = tree.root
  for (const mv of moves) {
    const chess = new Chess(tree.nodes[at].fen)
    let uci: string
    try {
      const m = chess.move(mv)
      uci = m.from + m.to + (m.promotion ?? '')
    } catch {
      const m = playUci(chess, mv)
      if (!m) break
      uci = m.from + m.to + (m.promotion ?? '')
    }
    const r = insert(tree, at, uci)
    if (!r) break
    tree = r.tree
    at = r.id
  }
  return tree
}

/** Nodos desde la raíz (excluida) hasta `id` (incluido). */
export function pathTo<D>(tree: VariationTree<D>, id: string): string[] {
  const out: string[] = []
  for (let n = tree.nodes[id]; n && n.parent !== null; n = tree.nodes[n.parent]) out.push(n.id)
  return out.reverse()
}

/** Continuación principal desde `id` (sin incluirlo): primer hijo, su primer hijo… */
export function continuation<D>(tree: VariationTree<D>, id: string): string[] {
  const out: string[] = []
  for (let n = tree.nodes[id]; n?.children.length; n = tree.nodes[n.children[0]]) out.push(n.children[0])
  return out
}

/** Línea principal desde la raíz. */
export const mainLine = <D>(tree: VariationTree<D>): string[] => continuation(tree, tree.root)

/** Línea que pasa por `id`: el camino hasta él y su continuación principal. */
export const lineThrough = <D>(tree: VariationTree<D>, id: string): string[] => [...pathTo(tree, id), ...continuation(tree, id)]

/** ¿Está en la línea principal? (todos sus antepasados son primeros hijos) */
export function isMain<D>(tree: VariationTree<D>, id: string): boolean {
  for (let n = tree.nodes[id]; n && n.parent !== null; n = tree.nodes[n.parent]) {
    if (tree.nodes[n.parent].children[0] !== n.id) return false
  }
  return !!tree.nodes[id]
}

/** Último nodo de la línea principal en el camino hasta `id` (de donde sale la variante). */
export function branchPoint<D>(tree: VariationTree<D>, id: string): string {
  let n = tree.nodes[id]
  while (n && !isMain(tree, n.id)) n = tree.nodes[n.parent!]
  return n?.id ?? tree.root
}

/** Variantes que salen de `id`: sus hijos que no son la continuación principal. */
export const branchesAt = <D>(tree: VariationTree<D>, id: string): string[] => tree.nodes[id]?.children.slice(1) ?? []

/** Quita `id` y todo lo que cuelga de él (la raíz no se puede quitar). */
export function removeNode<D>(tree: VariationTree<D>, id: string): VariationTree<D> {
  const node = tree.nodes[id]
  if (!node || node.parent === null) return tree
  const nodes = { ...tree.nodes }
  const drop = (n: string) => {
    for (const c of nodes[n].children) drop(c)
    delete nodes[n]
  }
  drop(id)
  const parent = nodes[node.parent]
  nodes[node.parent] = { ...parent, children: parent.children.filter((c) => c !== id) }
  return { ...tree, nodes }
}

/** Guarda los datos de un nodo. */
export function setData<D>(tree: VariationTree<D>, id: string, data: D): VariationTree<D> {
  const node = tree.nodes[id]
  if (!node) return tree
  return { ...tree, nodes: { ...tree.nodes, [id]: { ...node, data } } }
}

// ---------- Guardado de las ramas ----------

export interface StoredMove<D = unknown> {
  id: string
  parent: string
  /** Posición del padre (sin contadores): si el árbol cambió, la rama no se cuelga donde no toca. */
  at: string
  uci: string
  data?: D
}

const key = (fen: string) => fen.split(' ').slice(0, 4).join(' ')

/** Ramas (lo que no es línea principal) en orden de padres a hijos, para guardarlas. */
export function exportBranches<D>(tree: VariationTree<D>): StoredMove<D>[] {
  const out: StoredMove<D>[] = []
  const queue = [tree.root]
  while (queue.length) {
    const n = tree.nodes[queue.shift()!]
    for (const c of n.children) {
      if (!isMain(tree, c)) {
        const node = tree.nodes[c]
        const stored: StoredMove<D> = { id: c, parent: n.id, at: key(n.fen), uci: node.uci }
        if (node.data !== undefined) stored.data = node.data
        out.push(stored)
      }
      queue.push(c)
    }
  }
  return out
}

/** Vuelve a colgar ramas guardadas; las que ya no encajan (jugada ilegal o padre ausente) se ignoran. */
export function importBranches<D>(tree: VariationTree<D>, moves: StoredMove<D>[]): VariationTree<D> {
  let out = tree
  for (const m of moves) {
    const parent = out.nodes[m.parent]
    if (out.nodes[m.id] || !parent || key(parent.fen) !== m.at) continue
    const r = insert(out, m.parent, m.uci, m.id, m.data)
    if (r) out = r.tree
  }
  return out
}

// ---------- Valoración de una jugada probada ----------

/** Valoración de una jugada de la variante, con las mismas reglas que el análisis de partidas. */
export interface TryJudge {
  cls: MoveClass
  /** Mejor jugada que tenía el bando que movió, y su línea. */
  bestUci: string | null
  bestPv: string[]
  /** Evaluación tras la jugada, desde las blancas. */
  evalAfter: Score
  /** Mejor línea del bando que mueve después (la respuesta) y su puntuación desde ese bando. */
  replyPv: string[]
  replyScore?: Score
}

/** Clases que llevan siempre flecha con la mejor jugada: «buena» o peor. */
export const NEEDS_BEST: MoveClass[] = ['good', 'inaccuracy', 'mistake', 'miss', 'blunder']

/**
 * Clasifica `uci` jugada desde `fenBefore` con las evaluaciones de antes y después (MultiPV 1 basta), usando
 * `buildReview` como el análisis de partidas: mismos umbrales de pérdida, «Brillante», mate en contra…
 */
export function judgeTry(fenBefore: string, uci: string, before: PositionEval, after: PositionEval): TryJudge | null {
  const chess = new Chess(fenBefore)
  const m = playUci(chess, uci)
  if (!m) return null
  const r = buildReview({ gameId: '', startFen: fenBefore, moves: [m.san], evals: [before, after], bookPlies: 0 }).moves[0]
  if (!r) return null
  const reply = after.lines[0]
  return {
    cls: r.cls,
    bestUci: r.bestUci,
    bestPv: r.bestPv.slice(0, 6),
    evalAfter: r.evalAfter,
    replyPv: r.replyPv.slice(0, 6),
    ...(reply ? { replyScore: reply.mate !== undefined ? { mate: reply.mate } : { cp: reply.cp } } : {}),
  }
}
