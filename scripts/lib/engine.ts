/**
 * Stockfish lite (el mismo paquete que la app) para los scripts, con caché en disco por profundidad y FEN.
 * `readOnly`: no escribe el fichero (varios procesos con la misma caché; las guarda quien los lanza).
 * Uso: const e = cachedEngine('.cache/eval-review/evals-mpv3.json', 3); await e.analyse(fen, 12); e.save(); e.close()
 */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { EngineLine, PositionEval } from '../../src/lib/review.ts'
import { parseInfo } from '../../src/lib/uci.ts'

type Engine = { processCommand(c: string): void; terminate(): void }

/** `lite-single`: el motor de la app (red pequeña). `single`: Stockfish completo (red grande, ~100 MB), para medir. */
export type Flavor = 'lite-single' | 'single'

export function cachedEngine(file: string, multipv: number, flavor: Flavor = 'lite-single', opts: { readOnly?: boolean } = {}) {
  mkdirSync(dirname(file), { recursive: true })
  const cache: Record<string, PositionEval> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  let engine: Engine | undefined
  let listener: (line: string) => void = () => {}
  let computed = 0
  const get = (): Engine => {
    if (!engine) {
      const require = createRequire(import.meta.url)
      engine = require('stockfish')(flavor, (line: string) => listener(line)) as Engine
      engine.processCommand('uci')
      engine.processCommand(`setoption name MultiPV value ${multipv}`)
      engine.processCommand('setoption name Hash value 64')
    }
    return engine
  }
  async function analyse(fen: string, depth: number): Promise<PositionEval> {
    const key = `${depth}|${fen}`
    if (cache[key]) return cache[key]
    const eng = get()
    const result = await new Promise<PositionEval>((resolve) => {
      const lines: EngineLine[] = []
      let reached = 0
      listener = (l) => {
        const info = parseInfo(l)
        if (info && info.pv.length) {
          lines[info.multipv - 1] = { cp: info.cp, mate: info.mate, pv: info.pv }
          reached = info.depth
        } else if (l.startsWith('bestmove')) resolve({ lines: lines.filter(Boolean), depth: reached })
      }
      eng.processCommand('ucinewgame')
      eng.processCommand(`position fen ${fen}`)
      eng.processCommand(`go depth ${depth}`)
    })
    cache[key] = result
    computed++
    if (computed % 50 === 0) save()
    return result
  }
  function save() {
    if (opts.readOnly) return
    writeFileSync(file, JSON.stringify(cache))
  }
  return {
    analyse,
    save,
    close: () => {
      save()
      engine?.terminate()
    },
    get computed() {
      return computed
    },
  }
}
