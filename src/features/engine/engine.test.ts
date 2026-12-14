import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeEngine, ENGINE_IDLE_MS, getEngine } from './engine'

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

  it('cada uso aplaza el cierre', () => {
    getEngine()
    vi.advanceTimersByTime(ENGINE_IDLE_MS / 2)
    getEngine()
    vi.advanceTimersByTime(ENGINE_IDLE_MS * 0.75)
    expect(FakeWorker.all[0].terminated).toBe(false)
    vi.advanceTimersByTime(ENGINE_IDLE_MS)
    expect(FakeWorker.all[0].terminated).toBe(true)
  })
})
