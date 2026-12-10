import { parseBestMove, parseInfo, type EngineInfo } from '../../lib/uci'

/**
 * Stockfish 19 lite single-thread en un Web Worker (no necesita COOP/COEP).
 * Los ficheros los copia scripts/copy-engine.ts a public/engine/.
 * Un único análisis a la vez: pedir otro detiene el anterior.
 */
class Engine {
  private worker: Worker
  private ready: Promise<void>
  private onLine: (line: string) => void = () => {}
  private current: Promise<string | null> = Promise.resolve(null)
  private searching = false

  constructor() {
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)
    this.worker.onmessage = (e) => this.onLine(String(e.data))
    this.ready = new Promise((resolve) => {
      this.onLine = (l) => {
        if (l === 'readyok') resolve()
      }
      this.send('uci')
      this.send('setoption name Hash value 32')
      this.send('isready')
    })
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd)
  }

  stop() {
    if (this.searching) this.send('stop')
  }

  /** Analiza `fen`; llama a onInfo con cada línea "info" y resuelve con la mejor jugada. */
  async analyse(
    fen: string,
    opts: { depth?: number; multipv?: number; movetime?: number } = {},
    onInfo?: (info: EngineInfo) => void,
  ): Promise<string | null> {
    await this.ready
    this.stop()
    await this.current
    this.current = new Promise((resolve) => {
      this.searching = true
      this.onLine = (l) => {
        const info = parseInfo(l)
        if (info) onInfo?.(info)
        else if (l.startsWith('bestmove')) {
          this.searching = false
          resolve(parseBestMove(l))
        }
      }
      this.send(`setoption name MultiPV value ${opts.multipv ?? 1}`)
      this.send(`position fen ${fen}`)
      this.send(opts.movetime ? `go movetime ${opts.movetime}` : `go depth ${opts.depth ?? 18}`)
    })
    return this.current
  }
}

let instance: Engine | null = null
export function getEngine(): Engine {
  instance ??= new Engine()
  return instance
}
