import type { PositionEval } from '../../lib/review'
import { is960Fen, lineCollector, parseBestMove, parseInfo, type EngineInfo } from '../../lib/uci'
import { ENGINE_HASH_MB } from '../../lib/device'
import { writePerf } from '../../lib/perf'
import { t } from '../../i18n'

/** Si el motor no contesta en este tiempo (sin conexión y sin guardar, o el WASM no carga), se da por fallido. */
export const ENGINE_START_MS = 60_000
/** Si a estas alturas no ha arrancado, se mira si el WASM se puede descargar (el worker no avisa cuando no puede). */
export const ENGINE_PROBE_MS = 4000
const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single`

export interface SearchLimits {
  depth?: number
  multipv?: number
  /** Tope en nodos: a diferencia del tiempo, da siempre el mismo resultado. */
  nodes?: number
  /** Tope de tiempo (ms). */
  movetime?: number
  /** Vaciar antes la memoria del motor. */
  fresh?: boolean
  /** Buscar solo esta jugada (UCI). */
  only?: string
}

/**
 * Stockfish 19 lite single-thread en un Web Worker (no necesita COOP/COEP).
 * Los ficheros los copia scripts/copy-engine.ts a public/engine/.
 * Un único análisis a la vez: pedir otro detiene el anterior (que acaba con lo que llevara, marcado `stopped`).
 * Si el worker falla, las promesas se rechazan (antes se quedaban esperando para siempre) y el motor queda `dead`.
 */
export class Engine {
  private worker: Worker
  private ready: Promise<void>
  private onLine: (line: string) => void = () => {}
  /** Cola de búsquedas: cada una espera a que acabe la anterior. */
  private tail: Promise<unknown> = Promise.resolve()
  private searching = false
  /** El motor está en modo 960 (el enroque se escribe del rey a la torre). */
  private in960 = false
  /** Búsquedas pedidas y sin terminar (la que corre y las que esperan). */
  private waiting = 0
  /** Sube con cada búsqueda o `stop()`: la que no tenga el último número debe parar. */
  private seq = 0
  private rejectAll: (e: Error) => void = () => {}
  /** Se rechaza cuando el worker falla o se cierra. */
  private failed: Promise<never>
  dead = false

  /** Si está buscando (o esperando el arranque) no se puede cerrar por inactividad. */
  get busy(): boolean {
    return this.waiting > 0
  }

  constructor() {
    const t0 = performance.now()
    this.worker = new Worker(`${ENGINE_URL}.js`)
    this.worker.onmessage = (e) => this.onLine(String(e.data))
    this.failed = new Promise<never>((_, reject) => (this.rejectAll = reject))
    this.failed.catch(() => {}) // quien esté esperando recibe el error por su lado
    this.worker.onerror = (e) => {
      e.preventDefault?.()
      this.fail()
    }
    const timer = setTimeout(() => this.fail(), ENGINE_START_MS)
    const probe = setTimeout(() => {
      // Por el mismo camino que el worker: si está guardado para usar sin conexión, responde la caché.
      fetch(`${ENGINE_URL}.wasm`).then(
        (r) => void (r.ok ? r.body?.cancel() : this.fail()),
        () => this.fail(),
      )
    }, ENGINE_PROBE_MS)
    const started = new Promise<void>((resolve) => {
      this.onLine = (l) => {
        if (l === 'readyok') {
          // Medición (Cuenta → Acerca de → Rendimiento): descarga + compilación del WASM + arranque.
          clearTimeout(timer)
          clearTimeout(probe)
          writePerf({ engineReadyMs: Math.round(performance.now() - t0) })
          resolve()
        }
      }
      this.send('uci')
      this.send(`setoption name Hash value ${ENGINE_HASH_MB}`)
      this.send('isready')
    })
    this.failed.catch(() => {
      clearTimeout(timer)
      clearTimeout(probe)
    })
    this.ready = Promise.race([started, this.failed])
    this.ready.catch(() => {})
  }

  private fail(message = t('No se pudo cargar el motor de análisis. Comprueba la conexión e inténtalo de nuevo.')) {
    if (this.dead) return
    this.dead = true
    this.worker.terminate()
    this.rejectAll(new Error(message))
  }

  /** Resuelve cuando el motor está listo; se rechaza si no arranca. */
  start(): Promise<void> {
    return this.ready
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd)
  }

  stop() {
    this.seq++
    if (this.searching) this.send('stop')
  }

  terminate() {
    this.fail(t('El motor de análisis se ha cerrado.'))
  }

  /** Mejores líneas de la posición (desde el bando que mueve) a la profundidad pedida, o a la que lleguen los topes (un número: ms). */
  async lines(fen: string, depth: number, multipv = 2, limits: number | Omit<SearchLimits, 'depth' | 'multipv'> = {}): Promise<PositionEval & { stopped?: boolean }> {
    const out = lineCollector()
    const mine = this.seq + 1
    await this.analyse(fen, { ...(typeof limits === 'number' ? { movetime: limits } : limits), depth, multipv }, out.add)
    return { ...out.result(), ...(this.seq !== mine && { stopped: true }) }
  }

  /** Analiza `fen`; llama a onInfo con cada línea "info" y resuelve con la mejor jugada. */
  analyse(
    fen: string,
    opts: SearchLimits = {},
    onInfo?: (info: EngineInfo) => void,
  ): Promise<string | null> {
    // Detiene la que esté en marcha y se pone a la cola. Dos peticiones a la vez no se pisan: antes, las dos
    // empezaban al acabar la anterior y la primera no terminaba nunca.
    this.stop()
    const mine = this.seq
    this.waiting++
    const run = this.tail
      .then(() => Promise.race([this.ready.then(() => this.search(fen, opts, mine, onInfo)), this.failed]))
      .finally(() => this.waiting--)
    this.tail = run.catch(() => {})
    return run
  }

  private search(
    fen: string,
    opts: SearchLimits,
    mine: number,
    onInfo?: (info: EngineInfo) => void,
  ): Promise<string | null> {
    return new Promise((resolve) => {
      this.searching = true
      this.onLine = (l) => {
        const info = parseInfo(l)
        if (info) onInfo?.(info)
        else if (l.startsWith('bestmove')) {
          this.searching = false
          resolve(parseBestMove(l))
        }
      }
      if (opts.fresh) this.send('ucinewgame')
      this.send(`setoption name MultiPV value ${opts.multipv ?? 1}`)
      if (is960Fen(fen) !== this.in960) {
        this.in960 = !this.in960
        this.send(`setoption name UCI_Chess960 value ${this.in960}`)
      }
      this.send(`position fen ${fen}`)
      // Con varios límites, Stockfish para en el primero que alcance.
      const limits = [opts.depth && `depth ${opts.depth}`, opts.nodes && `nodes ${opts.nodes}`, opts.movetime && `movetime ${opts.movetime}`].filter(Boolean)
      // Si mientras esperaba se pidió otra (o se paró), lo mínimo para tener una jugada y dejar paso.
      this.send(`go ${this.seq !== mine ? 'depth 1' : limits.length ? limits.join(' ') : 'depth 18'}${opts.only ? ` searchmoves ${opts.only}` : ''}`)
    })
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
  // Uno que falló (p. ej. sin conexión la primera vez) no se reutiliza: la siguiente petición lo intenta de nuevo.
  if (!instance || instance.dead) instance = new Engine()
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
