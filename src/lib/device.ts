/**
 * Capacidad del dispositivo para el análisis con Stockfish (auditoría, Fase 5).
 * Lógica pura salvo `currentDevice()`, que lee `navigator`.
 */

export interface DeviceInfo {
  /** navigator.hardwareConcurrency (núcleos lógicos). */
  cores?: number
  /** navigator.deviceMemory (GB, redondeado; Chrome lo limita a 8). No existe en Safari ni Firefox. */
  memoryGB?: number
  /** Móvil o tableta (incluida la app de Android). */
  mobile: boolean
}

export type DeviceTier = 'low' | 'mid' | 'high'

/**
 * Gama del dispositivo: «baja» con ≤ 4 núcleos o ≤ 2 GB; «alta» solo en ordenadores con ≥ 8 núcleos (y ≥ 8 GB
 * si se sabe). Un móvil nunca es «alta»: aunque tenga 8 núcleos, se calienta y gasta batería.
 */
export function deviceTier(d: DeviceInfo): DeviceTier {
  if ((d.cores !== undefined && d.cores <= 4) || (d.memoryGB !== undefined && d.memoryGB <= 2)) return 'low'
  if (!d.mobile && (d.cores ?? 0) >= 8 && (d.memoryGB === undefined || d.memoryGB >= 8)) return 'high'
  return 'mid'
}

/**
 * Medido en un ordenador de 16 núcleos (33 posiciones, MultiPV 2): prof. 10 ≈ 15 ms/posición, 12 ≈ 32, 14 ≈ 146
 * y 16 ≈ 646 (con picos de 12 s).
 *
 * Acierto frente a Chess.com (49 partidas, 3.655 jugadas; arreglo del análisis, 2026-12-21): prof. 12 → 59 %,
 * 14 → 61 %, 16 → 62,4 %, 18 → 63 %, y el Stockfish completo (red grande) a 16 → 63 %. Lo que queda es la
 * fuerza del motor, no las reglas: ningún umbral mejora a prof. 16. Por eso el ordenador analiza a 16
 * (≈ 50 s por partida larga), el móvil a 14 (≈ ×4,5 de la 12, unos 30 s en un Poco F3) y la gama baja sigue en 10.
 */
export function defaultDepth(d: DeviceInfo): number {
  const tier = deviceTier(d)
  if (tier === 'low') return 10
  return d.mobile ? 14 : 16
}

/** Profundidad con la que se repasan las jugadas candidatas a «Gran jugada»/«Brillante». */
export const DEEP_DEPTH = 16

/**
 * Cuántos Stockfish analizan a la vez una partida. Cada uno busca posiciones enteras, así que el resultado es el
 * mismo que con uno y solo cambia el tiempo. Cada motor ocupa ~160 MB: manda la memoria en el móvil y, en el
 * ordenador, se usa la mitad de los núcleos lógicos (los físicos) para que la app siga fluida.
 */
export function analysisWorkers(d: DeviceInfo): number {
  const cores = d.cores ?? 1
  const mem = d.memoryGB
  if (cores <= 2 || (mem !== undefined && mem <= 2)) return 1
  if (d.mobile) return cores >= 8 && mem !== undefined && mem >= 8 ? 3 : 2
  return Math.min(mem !== undefined && mem <= 4 ? 3 : 6, Math.max(2, Math.floor(cores / 2)))
}

/**
 * Topes por posición, en nodos: con topes de tiempo, la misma partida salía distinta según lo ocupado que estuviera el
 * aparato. Equivalen a 4 s (base) y 1,5 s (repaso) a la velocidad medida en cada gama: 550 nodos por ms y motor en el
 * ordenador, 172 en un Poco F3 y 86, supuestos, en gama baja.
 */
export const MAX_NODES: Record<'desktop' | 'mobile' | 'low', { base: number; deep: number }> = {
  desktop: { base: 2_200_000, deep: 825_000 },
  mobile: { base: 687_500, deep: 257_813 },
  low: { base: 343_750, deep: 128_906 },
}
/** Último recurso por posición, por si el aparato es mucho más lento de lo medido (ms). */
export const SAFETY_MOVETIME_MS = 15_000

/**
 * Cuánto se repasa por partida. Medido en un Poco F3 (Snapdragon 870; 49 partidas reales): prof. 12 ≈ 102 ms por
 * posición (6,8 s por partida) y el repaso ≈ 1,1 s por posición. Con 4 candidatas y las «casi Gran jugada» el
 * repaso añadía un 53 % (3,2 candidatas por partida; 26 de 49 llegaban al tope). En el móvil solo se repasan las
 * «Brillante»/«Gran jugada» (lo que importa: quitar falsos positivos), como mucho 3.
 * Desde la v4 de la revisión los sacrificios repasan también la posición de después (hasta 12 posiciones por
 * partida en el banco): en el móvil se limita a 6 en total (≈ 7 s), las candidatas a «Brillante» primero.
 */
export function deepLimits(d: DeviceInfo): { maxPlies: number; nearGreat: boolean; maxPositions?: number } {
  return d.mobile ? { maxPlies: 3, nearGreat: false, maxPositions: 6 } : { maxPlies: 4, nearGreat: true }
}

/** Profundidad del repaso de las candidatas, o undefined si la base ya llega (no hace falta repasar). */
export function deepDepthFor(base: number): number | undefined {
  return base < DEEP_DEPTH ? DEEP_DEPTH : undefined
}

/** Líneas que pide la app en cada posición. */
export const ANALYSIS_LINES = 2
/** Tabla hash de cada motor (MB). */
export const ENGINE_HASH_MB = 32

/** Todo lo que decide cómo se analiza una partida en un dispositivo. */
export interface AnalysisPlan {
  depth: number
  deepDepth?: number
  lines: number
  lanes: number
  deepLimits: ReturnType<typeof deepLimits>
  /** Topes en nodos por posición: sin tope si falta. */
  baseNodes?: number
  deepNodes: number
}

/**
 * Cómo analiza la app en el dispositivo `d`. La usan la cola de análisis y el banco de pruebas (`npm run eval:review -- --app`):
 * así el banco mide siempre lo mismo que hace la app.
 */
export function analysisPlan(d: DeviceInfo, depth = defaultDepth(d)): AnalysisPlan {
  const max = MAX_NODES[deviceTier(d) === 'low' ? 'low' : d.mobile ? 'mobile' : 'desktop']
  return {
    depth,
    deepDepth: deepDepthFor(depth),
    lines: ANALYSIS_LINES,
    lanes: analysisWorkers(d),
    deepLimits: deepLimits(d),
    baseNodes: depth >= 14 ? max.base : undefined,
    deepNodes: max.deep,
  }
}

/** Lee el dispositivo actual. */
export function currentDevice(): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { mobile?: boolean } }
  const mobile = nav.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobi/i.test(nav.userAgent)
  return { cores: nav.hardwareConcurrency || undefined, memoryGB: nav.deviceMemory, mobile }
}
