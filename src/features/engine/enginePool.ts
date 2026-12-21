import type { PositionEval } from '../../lib/review'
import { createEngine, type Engine } from './engine'

/** Hasta qué jugada se recuerdan las evaluaciones: las aperturas se repiten entre tus partidas; lo demás, casi nunca. */
const REMEMBER_MOVES = 12
const REMEMBER_MAX = 2000

/**
 * Varios Stockfish a la vez para el análisis por lotes: cada posición de la partida se busca entera en un motor
 * (misma profundidad y mismas líneas que con uno solo), así que se gana tiempo sin perder calidad.
 * Si un motor falla (memoria del móvil), se sigue con los demás; solo se rechaza si no queda ninguno.
 */
export class EnginePool {
  private engines: Engine[]
  private closed = false
  private seen = new Map<string, PositionEval>()
  /** El resto de motores arranca cuando el primero ya está: así el WASM se descarga una vez y no una por motor. */
  private rest: Promise<void>

  constructor(size: number, make: () => Engine = createEngine) {
    const first = make()
    this.engines = [first]
    this.rest = first.start().then(
      () => {
        while (!this.closed && this.engines.length < size) this.engines.push(make())
      },
      () => {},
    )
  }

  /** Motores que siguen vivos. */
  get size(): number {
    return this.engines.filter((e) => !e.dead).length
  }

  async lines(fen: string, depth: number, multipv: number, movetime: number | undefined, lane: number): Promise<PositionEval> {
    const early = Number(fen.slice(fen.lastIndexOf(' ') + 1)) <= REMEMBER_MOVES
    const key = `${depth}|${multipv}|${fen}`
    const hit = early ? this.seen.get(key) : undefined
    if (hit) return hit
    if (lane > 0) await this.rest
    for (;;) {
      const alive = this.engines.filter((e) => !e.dead)
      // El carril propio; si su motor falló, se reparte entre los que quedan.
      const eng = this.engines[lane] && !this.engines[lane].dead ? this.engines[lane] : alive[lane % Math.max(1, alive.length)]
      try {
        // Con motores compartidos por dos carriles se espera el turno (si no, el segundo cortaría la búsqueda del primero).
        const ev = await this.exclusive(eng ?? this.engines[0], (e) => e.lines(fen, depth, multipv, movetime))
        if (early && this.seen.size < REMEMBER_MAX) this.seen.set(key, ev)
        return ev
      } catch (e) {
        if (this.closed || !this.size) throw e
      }
    }
  }

  private turns = new WeakMap<Engine, Promise<unknown>>()
  private exclusive<T>(eng: Engine, fn: (e: Engine) => Promise<T>): Promise<T> {
    const run = (this.turns.get(eng) ?? Promise.resolve()).then(() => fn(eng))
    this.turns.set(
      eng,
      run.catch(() => {}),
    )
    return run
  }

  /** Cierra todos los motores: lo que estuvieran buscando se rechaza al momento. */
  terminate() {
    this.closed = true
    this.engines.forEach((e) => e.terminate())
  }
}
