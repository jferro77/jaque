/**
 * Los motores de la app (`EnginePool`), imitados en Node: uno por carril, con las mismas líneas, topes y memoria.
 *
 * Cada tramo empieza con la memoria vacía, así que una búsqueda solo depende de las anteriores de su tramo: se guarda con
 * esa cadena como clave y sirve para cualquier perfil o variante que pida lo mismo. Cada carril lleva un reloj en nodos y
 * los resultados se entregan en ese orden: así se estima cuánto tardaría, también con todo en la caché.
 */
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import type { Analyser, SearchOptions } from '../../src/lib/analyzeGame.ts'
import { ENGINE_HASH_MB } from '../../src/lib/device.ts'
import type { PositionEval } from '../../src/lib/review.ts'
import { lineCollector, parseInfo } from '../../src/lib/uci.ts'
import type { AppPlan } from './evalBank.ts'

const require = createRequire(import.meta.url)
const ENGINE = require.resolve('stockfish/bin/stockfish-19-lite-single.js')

interface Raw {
  processCommand(c: string): void
  terminate(): void
  listener: (line: string) => void
}
export interface Search {
  ev: PositionEval
  nodes: number
}
export type SearchCache = Record<string, Search>
/** Órdenes de una búsqueda (sin vaciar la memoria). */
type Commands = [lines: string, position: string, go: string]

function startEngine() {
  // El módulo guarda un único motor: hay que volver a cargarlo para tener otro.
  delete require.cache[ENGINE]
  const raw = require(ENGINE)() as Raw
  raw.processCommand('uci')
  raw.processCommand(`setoption name Hash value ${ENGINE_HASH_MB}`)
  return {
    clear: () => raw.processCommand('ucinewgame'),
    search: (commands: Commands) =>
      new Promise<Search>((resolve) => {
        const out = lineCollector()
        let nodes = 0
        raw.listener = (l) => {
          const info = parseInfo(l)
          if (info) {
            out.add(info)
            nodes = Number(/ nodes (\d+)/.exec(l)?.[1] ?? nodes)
          } else if (l.startsWith('bestmove')) resolve({ ev: out.result(), nodes })
        }
        commands.forEach((c) => raw.processCommand(c))
      }),
    close: () => raw.terminate(),
  }
}

/** Un motor de la app. El de verdad solo arranca si falta algo en la caché; entonces repite antes lo que llevaba el tramo. */
function lane(cache: SearchCache, onNew: () => void) {
  let engine: ReturnType<typeof startEngine> | undefined
  let chain: Commands[] = []
  let key = ''
  /** Cuántas búsquedas del tramo ha hecho ya el motor de verdad (-1: tiene otro tramo). */
  let synced = -1
  return {
    async search(commands: Commands, fresh: boolean): Promise<Search> {
      if (fresh) {
        chain = []
        key = ''
        synced = -1
      }
      key = createHash('sha1').update([key, ...commands].join('\n')).digest('base64url').slice(0, 16)
      chain.push(commands)
      if (cache[key]) return cache[key]
      engine ??= startEngine()
      if (synced < 0) {
        engine.clear()
        synced = 0
      }
      while (synced < chain.length - 1) await engine.search(chain[synced++])
      synced++
      onNew()
      return (cache[key] = await engine.search(commands))
    },
    close: () => engine?.close(),
  }
}

export function appEngines(plan: AppPlan, cache: SearchCache) {
  let computed = 0
  const lanes = Array.from({ length: plan.lanes }, () => lane(cache, () => computed++))
  const clock = lanes.map(() => 0)
  const running = new Map<number, { search: Promise<Search>; done: (e: PositionEval) => void }>()
  let looping = false

  async function loop() {
    looping = true
    while (running.size) {
      const all = await Promise.all([...running].map(async ([i, r]) => ({ i, ...(await r.search) })))
      const next = all.reduce((a, b) => {
        const d = clock[b.i] + b.nodes - (clock[a.i] + a.nodes)
        return d < 0 || (d === 0 && b.i < a.i) ? b : a
      })
      clock[next.i] += next.nodes
      const { done } = running.get(next.i)!
      running.delete(next.i)
      done(next.ev)
      // Deja que ese carril pida su siguiente posición antes de decidir quién va después.
      await new Promise((r) => setImmediate(r))
    }
    looping = false
  }

  const commands = (fen: string, depth: number, o: SearchOptions): Commands => {
    const nodes = o.deep ? plan.deepNodes : plan.baseNodes
    return [`setoption name MultiPV value ${o.only ? 1 : plan.lines}`, `position fen ${fen}`, `go depth ${depth}${nodes ? ` nodes ${nodes}` : ''}${o.only ? ` searchmoves ${o.only}` : ''}`]
  }
  const analyse: Analyser = (fen, depth, i, opts = {}) =>
    new Promise((done) => {
      running.set(i, { search: lanes[i].search(commands(fen, depth, opts), !!opts.fresh), done })
      if (!looping) setImmediate(() => !looping && void loop())
    })
  return {
    analyse,
    /** `elapsed`: nodos del carril que más trabajó (tiempo); `total`: los de todos (batería). */
    cost: () => ({ elapsed: Math.max(...clock), total: clock.reduce((a, b) => a + b, 0) }),
    computed: () => computed,
    close: () => lanes.forEach((e) => e.close()),
  }
}
