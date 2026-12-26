import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeEngine, createEngine, ENGINE_IDLE_MS, ENGINE_PROBE_MS, getEngine } from './engine'
import { EnginePool } from './enginePool'

/** Worker falso: responde «readyok» y «bestmove» como Stockfish. */
class FakeWorker {
  static all: FakeWorker[] = []
  terminated = false
  onmessage: ((e: { data: string }) => void) | null = null
  constructor() {
    FakeWorker.all.push(this)
  }
  postMessage(cmd: string) {
    const reply = cmd === 'isready' ? 'readyok' : cmd.startsWith('go') ? 'bestmove e2e4' : null
    if (reply) queueMicrotask(() => this.onmessage?.({ data: reply }))
  }
  terminate() {
    this.terminated = true
  }
}

describe('motor compartido (JQ-011)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    FakeWorker.all = []
    vi.stubGlobal('Worker', FakeWorker)
  })
  afterEach(() => {
    closeEngine()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('reutiliza el mismo motor y lo cierra tras un rato sin usarlo', () => {
    const a = getEngine()
    expect(getEngine()).toBe(a)
    vi.advanceTimersByTime(ENGINE_IDLE_MS - 1000)
    expect(FakeWorker.all[0].terminated).toBe(false)
    vi.advanceTimersByTime(2000)
    expect(FakeWorker.all[0].terminated).toBe(true)
    expect(getEngine()).not.toBe(a)
    expect(FakeWorker.all).toHaveLength(2)
  })

  it('cada uso aplaza el cierre', async () => {
    getEngine()
    await vi.advanceTimersByTimeAsync(ENGINE_IDLE_MS / 2)
    getEngine()
    vi.advanceTimersByTime(ENGINE_IDLE_MS * 0.75)
    expect(FakeWorker.all[0].terminated).toBe(false)
    vi.advanceTimersByTime(ENGINE_IDLE_MS)
    expect(FakeWorker.all[0].terminated).toBe(true)
  })
})

/** Worker que busca hasta que se le dice (`finish`) o recibe «stop»; `boot: false` no arranca nunca. */
class SlowWorker {
  static all: SlowWorker[] = []
  static boot = true
  sent: string[] = []
  terminated = false
  onmessage: ((e: { data: string }) => void) | null = null
  onerror: ((e: unknown) => void) | null = null
  private fen = ''
  constructor() {
    SlowWorker.all.push(this)
  }
  postMessage(cmd: string) {
    this.sent.push(cmd)
    if (cmd === 'isready' && SlowWorker.boot) queueMicrotask(() => this.onmessage?.({ data: 'readyok' }))
    if (cmd.startsWith('position fen ')) this.fen = cmd.slice(13)
    if (cmd === 'stop' || cmd === 'go depth 1') queueMicrotask(() => this.finish(1))
  }
  finish(depth = 12) {
    this.onmessage?.({ data: `info depth ${depth} multipv 1 score cp 10 pv ${this.fen}` })
    this.onmessage?.({ data: `bestmove ${this.fen}` })
  }
  get searches() {
    return this.sent.filter((c) => c.startsWith('go')).length
  }
  terminate() {
    this.terminated = true
  }
}
const tick = () => new Promise((r) => setTimeout(r, 0))

describe('cola y fallos del motor', () => {
  beforeEach(() => {
    SlowWorker.all = []
    SlowWorker.boot = true
    vi.stubGlobal('Worker', SlowWorker)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('tres búsquedas a la vez terminan todas, cada una con lo suyo', async () => {
    const e = createEngine()
    const all = Promise.all([e.lines('a', 12), e.lines('b', 12), e.lines('c', 12)])
    for (let i = 0; i < 5; i++) await tick()
    SlowWorker.all[0].finish()
    const [a, b, c] = await all
    expect([a, b, c].map((x) => x.lines[0].pv[0])).toEqual(['a', 'b', 'c'])
    // Solo la última llega entera; las otras se cortaron para dejar paso.
    expect([a.stopped, b.stopped, c.stopped]).toEqual([true, true, undefined])
    expect(c.depth).toBe(12)
    expect(e.busy).toBe(false)
  })

  it('si el worker falla, la búsqueda se rechaza y el motor queda inservible', async () => {
    const e = createEngine()
    const p = e.lines('a', 12)
    await tick()
    SlowWorker.all[0].onerror?.({})
    await expect(p).rejects.toThrow(/motor/)
    expect(e.dead).toBe(true)
    await expect(e.lines('b', 12)).rejects.toThrow(/motor/)
  })

  it('si no arranca (sin conexión), avisa en vez de esperar para siempre y el siguiente uso lo reintenta', async () => {
    vi.useFakeTimers()
    SlowWorker.boot = false
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')))
    const e = getEngine()
    const p = expect(e.lines('a', 12)).rejects.toThrow(/motor/)
    await vi.advanceTimersByTimeAsync(ENGINE_PROBE_MS + 1)
    await p
    expect(getEngine()).not.toBe(e)
    closeEngine()
  })

  it('el grupo de motores reparte las posiciones y sigue si uno falla', async () => {
    const pool = new EnginePool(2)
    const a = pool.lines('a 1 30', 12, 2, undefined, 0)
    const b = pool.lines('b 1 30', 12, 2, undefined, 1)
    for (let i = 0; i < 3; i++) await tick()
    expect(SlowWorker.all.map((w) => w.searches)).toEqual([1, 1])
    SlowWorker.all[1].onerror?.({}) // el segundo se queda sin memoria
    await tick()
    SlowWorker.all[0].finish()
    expect((await a).lines[0].pv[0]).toBe('a')
    await tick()
    SlowWorker.all[0].finish()
    // La posición del que falló se repite entera en el que queda.
    const rb = await b
    expect(rb).toMatchObject({ depth: 12 })
    expect(rb.lines[0].pv[0]).toBe('b')
    expect(pool.size).toBe(1)
    pool.terminate()
    await expect(pool.lines('c 1 30', 12, 2, undefined, 0)).rejects.toThrow()
  })

  it('con memoria vacía, topes en nodos y una sola jugada, manda las órdenes justas', async () => {
    const e = createEngine()
    const p = e.lines('a', 14, 1, { fresh: true, nodes: 5000, only: 'e2e4' })
    for (let i = 0; i < 3; i++) await tick()
    SlowWorker.all[0].finish()
    await p
    expect(SlowWorker.all[0].sent.slice(-4)).toEqual(['ucinewgame', 'setoption name MultiPV value 1', 'position fen a', 'go depth 14 nodes 5000 searchmoves e2e4'])
  })

  it('avisa al motor solo al entrar y salir de una posición de 960; las normales, como siempre', async () => {
    const e = createEngine()
    const k960 = 'rk6/8/8/8/8/8/8/RK6 w Aa - 0 1'
    for (const fen of ['a', k960, k960, 'b']) {
      const p = e.lines(fen, 10)
      for (let i = 0; i < 3; i++) await tick()
      SlowWorker.all[0].finish()
      await p
    }
    const sent = SlowWorker.all[0].sent.filter((c) => /960|^position/.test(c))
    expect(sent).toEqual(['position fen a', 'setoption name UCI_Chess960 value true', `position fen ${k960}`, `position fen ${k960}`, 'setoption name UCI_Chess960 value false', 'position fen b'])
  })
})
