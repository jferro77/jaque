/**
 * Mediciones de rendimiento de este dispositivo (auditoría, Fase 5): arranque, motor y análisis por lotes.
 * Se guardan solo en este dispositivo (localStorage) y se ven en Cuenta → Acerca de → «Rendimiento».
 * No se envían a ningún sitio.
 */

const KEY = 'jaque:perf'

export interface PerfStats {
  /** ms desde que empieza a cargar la página hasta el primer pintado de la app (último arranque). */
  startupMs?: number
  /** ms hasta DOMContentLoaded (último arranque). */
  domReadyMs?: number
  /** ms desde que se crea el worker de Stockfish hasta «readyok» (última vez). */
  engineReadyMs?: number
  /** Últimas partidas analizadas por lotes (como mucho 20). */
  games?: GameTiming[]
  /** Pico de memoria JS del hilo principal visto durante un análisis (MB; solo Chrome). */
  heapPeakMB?: number
}

export interface GameTiming {
  /** Segundos de la partida completa (incluido el repaso). */
  seconds: number
  /** Posiciones analizadas en la primera pasada. */
  positions: number
  /** Posiciones repasadas a más profundidad. */
  deepPositions: number
  /** Segundos que se fueron en ese repaso. */
  deepSeconds: number
  depth: number
  at: number
}

/** Lee lo guardado (vacío si no hay nada o está roto). */
export function readPerf(storage: Pick<Storage, 'getItem'> = localStorage): PerfStats {
  try {
    return JSON.parse(storage.getItem(KEY) ?? '{}') as PerfStats
  } catch {
    return {}
  }
}

/** Mezcla `patch` con lo guardado. */
export function writePerf(patch: Partial<PerfStats>, storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): PerfStats {
  const next = { ...readPerf(storage), ...patch }
  try {
    storage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* almacenamiento lleno o bloqueado: no es importante */
  }
  return next
}

/** Añade una partida (se guardan las 20 últimas). */
export function addGameTiming(stats: PerfStats, t: GameTiming, keep = 20): PerfStats {
  return { ...stats, games: [...(stats.games ?? []), t].slice(-keep) }
}

export interface PerfSummary {
  games: number
  secondsPerGame: number
  /** ms por posición en la primera pasada. */
  msPerPosition: number
  /** Parte del tiempo que se va en el repaso adaptativo (0..1). */
  deepShare: number
}

/** Medias de las partidas medidas (null si no hay). */
export function summarize(games: GameTiming[] | undefined): PerfSummary | null {
  if (!games?.length) return null
  const sum = (f: (g: GameTiming) => number) => games.reduce((a, g) => a + f(g), 0)
  const secs = sum((g) => g.seconds)
  const deep = sum((g) => g.deepSeconds)
  return {
    games: games.length,
    secondsPerGame: secs / games.length,
    msPerPosition: ((secs - deep) * 1000) / Math.max(1, sum((g) => g.positions)),
    deepShare: secs > 0 ? deep / secs : 0,
  }
}

/** Segundos por partida medidos en este dispositivo a esa profundidad (con al menos `min` partidas). */
export function measuredSecondsPerGame(games: GameTiming[] | undefined, depth: number, min = 3): number | undefined {
  const same = (games ?? []).filter((g) => g.depth === depth)
  return same.length >= min ? same.reduce((a, g) => a + g.seconds, 0) / same.length : undefined
}

/** Memoria JS del hilo principal en MB (performance.memory, solo Chrome/Android). No incluye el worker. */
export function heapMB(): number | undefined {
  const m = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory
  return m ? Math.round(m.usedJSHeapSize / 1048576) : undefined
}

/** Arranque: se llama tras el primer pintado de la app. */
export function recordStartup() {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  writePerf({
    startupMs: Math.round(performance.now()),
    domReadyMs: nav ? Math.round(nav.domContentLoadedEventEnd) : undefined,
  })
}
