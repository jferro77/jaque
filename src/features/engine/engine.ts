import type { EngineLine, PositionEval } from '../../lib/review'
import { parseBestMove, parseInfo, type EngineInfo } from '../../lib/uci'
import { writePerf } from '../../lib/perf'

/**
 * Stockfish 19 lite single-thread en un Web Worker (no necesita COOP/COEP).
 * Los ficheros los copia scripts/copy-engine.ts a public/engine/.
 * Un único análisis a la vez: pedir otro detiene el anterior.
 */
export class Engine {
  private worker: Worker
  private ready: Promise<void>
  private onLine: (line: string) => void = () => {}
  private current: Promise<string | null> = Promise.resolve(null)
  private searching = false

  /** Si está buscando (o esperando el arranque) no se puede cerrar por inactividad. */
  get busy(): boolean {
    return this.searching
  }

  constructor() {
    const t0 = performance.now()
    this.worker = new Worker(`${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`)
    this.worker.onmessage = (e) => this.onLine(String(e.data))
    this.ready = new Promise((resolve) => {
      this.onLine = (l) => {
        if (l === 'readyok') {
          // Medición (Cuenta → Acerca de → Rendimiento): descarga + compilación del WASM + arranque.
          writePerf({ engineReadyMs: Math.round(performance.now() - t0) })
          resolve()
        }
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

  terminate() {
    this.worker.terminate()
  }

  /** Mejores líneas de la posición (desde el bando que mueve) a la profundidad pedida (con `movetime`, como mucho ese tiempo). */
  async lines(fen: string, depth: number, multipv = 2, movetime?: number): Promise<PositionEval> {
    const lines: EngineLine[] = []
    let reached = 0
    await this.analyse(fen, { depth, multipv, movetime }, (i) => {
      lines[i.multipv - 1] = { cp: i.cp, mate: i.mate, pv: i.pv }
      reached = i.depth
    })
    return { lines: lines.filter(Boolean), depth: reached }
  }

  /** Jugada del motor con fuerza limitada (0–20) para practicar posiciones. */
  async play(fen: string, skill: number, movetime = 400): Promise<string | null> {
    await this.ready
    this.send(`setoption name Skill Level value ${Math.max(0, Math.min(20, Math.round(skill)))}`)
    const m = await this.analyse(fen, { movetime })
    this.send('setoption name Skill Level value 20')
    return m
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
      // Con los dos límites, Stockfish para en el primero que alcance.
      const limits = [opts.depth && `depth ${opts.depth}`, opts.movetime && `movetime ${opts.movetime}`].filter(Boolean)
      this.send(`go ${limits.length ? limits.join(' ') : 'depth 18'}`)
    })
    return this.current
  }
}

/** Motor aparte (p. ej. para el análisis por lotes, sin interrumpir el tablero de análisis). */
export function createEngine(): Engine {
  return new Engine()
}

/**
 * Motor compartido del tablero de análisis, entrenadores y «¿por qué está mal?» (JQ-011). Pesa ~160 MB, así
 * que se cierra solo tras `ENGINE_IDLE_MS` sin pedirlo ni buscar (p. ej. al salir de esas pantallas); la
 * siguiente llamada lo vuelve a arrancar (~1 s).
 */
export const ENGINE_IDLE_MS = 60_000
let instance: Engine | null = null
let lastUse = 0
let idleTimer: ReturnType<typeof setTimeout> | undefined

function scheduleIdleClose() {
  clearTimeout(idleTimer)
  idleTimer = setTimeout(() => {
    if (!instance) return
    const idle = Date.now() - lastUse
    if (instance.busy || idle < ENGINE_IDLE_MS) return scheduleIdleClose()
    closeEngine()
  }, ENGINE_IDLE_MS)
}

export function getEngine(): Engine {
  instance ??= new Engine()
  lastUse = Date.now()
  scheduleIdleClose()
  return instance
}

/** Cierra el motor compartido (si lo hay) y libera su memoria. */
export function closeEngine() {
  clearTimeout(idleTimer)
  instance?.terminate()
  instance = null
}
