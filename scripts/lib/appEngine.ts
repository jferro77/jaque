/**
 * Los motores de la app (`EnginePool`), imitados en Node: uno por carril, sin vaciar la tabla hash entre posiciones, con
 * las mismas líneas y la misma memoria. Los topes van en nodos (ver `evalBank.ts`).
 *
 * En la app, qué carril ayuda a otro al final depende de cuál acaba antes. Aquí cada carril lleva un reloj en nodos y los
 * resultados se entregan en ese orden, así que analizar dos veces da siempre lo mismo.
 */
import { createRequire } from 'node:module'
import type { Analyser } from '../../src/lib/analyzeGame.ts'
import { ENGINE_HASH_MB } from '../../src/lib/device.ts'
import type { EngineLine, PositionEval } from '../../src/lib/review.ts'
import { parseInfo } from '../../src/lib/uci.ts'
import type { AppPlan } from './evalBank.ts'

const require = createRequire(import.meta.url)
const ENGINE = require.resolve('stockfish/bin/stockfish-19-lite-single.js')

interface Raw {
  processCommand(c: string): void
  terminate(): void
  listener: (line: string) => void
}

function startEngine() {
  // El módulo guarda un único motor: hay que volver a cargarlo para tener otro.
  delete require.cache[ENGINE]
  const raw = require(ENGINE)() as Raw
  raw.processCommand('uci')
  raw.processCommand(`setoption name Hash value ${ENGINE_HASH_MB}`)
  return {
    search(fen: string, depth: number, lines: number, maxNodes?: number): Promise<{ ev: PositionEval; nodes: number }> {
      return new Promise((resolve) => {
        const out: EngineLine[] = []
        let reached = 0
        let nodes = 0
        raw.listener = (l) => {
          const info = parseInfo(l)
          if (info) {
            out[info.multipv - 1] = { cp: info.cp, mate: info.mate, pv: info.pv }
            reached = info.depth
            nodes = Number(/ nodes (\d+)/.exec(l)?.[1] ?? nodes)
          } else if (l.startsWith('bestmove')) resolve({ ev: { lines: out.filter(Boolean), depth: reached }, nodes })
        }
        raw.processCommand(`setoption name MultiPV value ${lines}`)
        raw.processCommand(`position fen ${fen}`)
        raw.processCommand(`go depth ${depth}${maxNodes ? ` nodes ${maxNodes}` : ''}`)
      })
    },
    close: () => raw.terminate(),
  }
}

export function appEngines(plan: AppPlan) {
  const engines = Array.from({ length: plan.lanes }, startEngine)
  const clock = engines.map(() => 0)
  const running = new Map<number, { search: Promise<{ ev: PositionEval; nodes: number }>; done: (e: PositionEval) => void }>()
  let looping = false

  async function loop() {
    looping = true
    while (running.size) {
      const all = await Promise.all([...running].map(async ([lane, r]) => ({ lane, ...(await r.search) })))
      const next = all.reduce((a, b) => {
        const d = clock[b.lane] + b.nodes - (clock[a.lane] + a.nodes)
        return d < 0 || (d === 0 && b.lane < a.lane) ? b : a
      })
      clock[next.lane] += next.nodes
      const { done } = running.get(next.lane)!
      running.delete(next.lane)
      done(next.ev)
      // Deja que ese carril pida su siguiente posición antes de decidir quién va después.
      await new Promise((r) => setImmediate(r))
    }
    looping = false
  }

  const analyse: Analyser = (fen, depth, lane) =>
    new Promise((done) => {
      running.set(lane, { search: engines[lane].search(fen, depth, plan.lines, depth === plan.depth ? plan.baseNodes : plan.deepNodes), done })
      if (!looping) setImmediate(() => !looping && void loop())
    })
  return { analyse, close: () => engines.forEach((e) => e.close()) }
}
