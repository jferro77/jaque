import { useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from '../../lib/chessjs'
import { db } from '../../lib/db'
import type { PositionEval } from '../../lib/review'
import {
  addMove,
  exportBranches,
  fromLine,
  importBranches,
  isMain,
  judgeTry,
  mainLine,
  removeNode,
  setData,
  type TryJudge,
  type VariationTree,
} from '../../lib/variationTree'
import { getEngine } from '../engine/engine'

const START = new Chess().fen()
/** Evaluación corta (MultiPV 1): la que se alcance antes, profundidad o tiempo. */
const DEPTH = 14
const MOVETIME = 900

/**
 * Variantes «¿Y si…?» de una partida (NEW-020): árbol con la partida como línea principal, ramas guardadas en
 * Dexie y valoración de cada jugada probada con el motor (corta y cancelable: mover otra vez la cancela).
 */
export function useVariations(gameId: string, moves: string[] | undefined, startFen = START) {
  const base = useMemo(() => fromLine<TryJudge>(startFen, moves ?? []), [moves, startFen])
  const [tree, setTree] = useState<VariationTree<TryJudge>>(base)
  /** Nodo de la variante en el que se está (null: en la partida). */
  const [cur, setCur] = useState<string | null>(null)
  /** El motor está eligiendo la respuesta del rival. */
  const [replying, setReplying] = useState(false)
  const loaded = useRef(false)
  const cache = useRef(new Map<string, PositionEval>())
  const token = useRef(0)
  const used = useRef(false)
  const latest = useRef(tree)
  useEffect(() => {
    latest.current = tree
  })

  // Ramas guardadas.
  useEffect(() => {
    loaded.current = false
    let live = true
    db.variations.get(gameId).then(
      (rec) => {
        if (!live) return
        setTree(rec ? importBranches(base, rec.moves) : base)
        loaded.current = true
      },
      (e) => {
        // Sin las ramas guardadas se puede seguir: la partida está, y lo nuevo se guardará encima.
        console.warn('[jaque] variantes', e)
        if (live) loaded.current = true
      },
    )
    return () => {
      live = false
    }
  }, [gameId, base])

  useEffect(() => {
    if (!loaded.current) return
    const stored = exportBranches(tree)
    const save: Promise<unknown> = stored.length ? db.variations.put({ gameId, moves: stored, updatedAt: Date.now() }) : db.variations.delete(gameId)
    save.catch((e: unknown) => console.warn('[jaque] guardar variantes', e))
  }, [tree, gameId])

  const main = useMemo(() => mainLine(tree), [tree])

  async function evaluate(fen: string): Promise<PositionEval> {
    const hit = cache.current.get(fen)
    if (hit) return hit
    used.current = true
    const ev = new Chess(fen).isGameOver() ? { lines: [], depth: 0 } : await getEngine().lines(fen, DEPTH, 1, MOVETIME)
    // Una búsqueda cortada (moviste otra vez) no vale para la próxima: valoraría mal la jugada.
    if (!('stopped' in ev)) cache.current.set(fen, ev)
    return ev
  }

  // Valora la jugada actual de la variante si aún no lo está.
  const node = cur ? tree.nodes[cur] : undefined
  const pending = !!node && node.data === undefined
  const nodeFen = node?.fen
  const parentFen = node?.parent ? tree.nodes[node.parent]?.fen : undefined
  const nodeUci = node?.uci
  useEffect(() => {
    if (!cur || !pending || !nodeFen || !parentFen || !nodeUci) return
    let live = true
    ;(async () => {
      const before = await evaluate(parentFen)
      if (!live) return
      const after = await evaluate(nodeFen)
      if (!live) return
      const j = judgeTry(parentFen, nodeUci, before, after)
      if (j) setTree((t) => (t.nodes[cur] ? setData(t, cur, j) : t))
    })().catch((e: unknown) => console.warn('[jaque] valorar variante', e)) // sin motor, la jugada se queda sin valorar
    return () => {
      live = false
    }
  }, [cur, pending, nodeFen, parentFen, nodeUci])

  // Al salir de la revisión se corta la búsqueda en marcha.
  // (Solo si se usó: pedir el motor lo arrancaría.)
  useEffect(() => () => void (used.current && getEngine().stop()), [])

  /** Juega `uci` desde `from`. Devuelve el nodo y si es de la partida (null si es ilegal). */
  function play(from: string, uci: string): { id: string; main: boolean } | null {
    token.current++
    const r = addMove(tree, from, uci)
    if (!r) return null
    if (r.tree !== tree) setTree(r.tree)
    const main = isMain(r.tree, r.id)
    setCur(main ? null : r.id)
    return { id: r.id, main }
  }

  /** El motor juega la mejor jugada del bando que mueve en la posición actual de la variante. */
  async function engineReply() {
    if (!cur) return
    const at = cur
    const my = ++token.current
    setReplying(true)
    const ev = await evaluate(latest.current.nodes[at].fen).catch(() => null)
    setReplying(false)
    if (!ev || my !== token.current) return
    const uci = ev.lines[0]?.pv[0]
    if (!uci) return
    const r = addMove(latest.current, at, uci)
    if (!r) return
    setTree(r.tree)
    setCur(r.id)
  }

  function remove(id: string) {
    const parent = tree.nodes[id]?.parent
    setTree(removeNode(tree, id))
    setCur(parent && !isMain(tree, parent) ? parent : null)
  }

  const thinking = pending || replying
  return { tree, main, cur, setCur, thinking, play, engineReply, remove }
}
