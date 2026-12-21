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
 * y 16 ≈ 646 (con picos de 12 s). Subir a 14 cuesta ×4,5 y la profundidad adaptativa ya afina las jugadas
 * clave, así que ni un ordenador potente pasa de 12 por defecto; la gama baja baja a 10.
 */
const DEPTH_BY_TIER: Record<DeviceTier, number> = { low: 10, mid: 12, high: 12 }

/** Profundidad por defecto del análisis de partidas: 10 en gama baja, 12 en el resto. */
export function defaultDepth(d: DeviceInfo): number {
  return DEPTH_BY_TIER[deviceTier(d)]
}

/** Profundidad con la que se repasan las jugadas candidatas a «Gran jugada»/«Brillante». */
export const DEEP_DEPTH = 16

/** Tope de tiempo por posición del repaso (la prof. 16 tiene picos de segundos; en el móvil, más). */
export const DEEP_MOVETIME_MS = 1500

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

/** Lee el dispositivo actual. */
export function currentDevice(): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { mobile?: boolean } }
  const mobile = nav.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobi/i.test(nav.userAgent)
  return { cores: nav.hardwareConcurrency || undefined, memoryGB: nav.deviceMemory, mobile }
}
