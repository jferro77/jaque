import { t } from '../i18n/index.ts'
/**
 * «Analizar todas» (petición del usuario): estimación de tiempo, formato y cuándo pausar por batería.
 * Lógica pura; la cola vive en features/review/analysisQueue.ts.
 */

/** Segundos por partida según la profundidad (medido en un portátil; en el móvil puede ser el doble). */
const SECONDS_BY_DEPTH: Record<number, number> = { 10: 3, 12: 5, 14: 9, 16: 16 }

export function secondsPerGame(depth: number): number {
  return SECONDS_BY_DEPTH[depth] ?? 5 * 1.6 ** ((depth - 12) / 2)
}

/** Tiempo estimado para `remaining` partidas; con `measured` (s/partida de esta sesión) se usa lo medido. */
export function estimateSeconds(remaining: number, depth: number, measured?: number): number {
  const per = measured && measured > 0 ? measured : secondsPerGame(depth)
  return Math.round(Math.max(0, remaining) * per)
}

/** «~2 h 5 min», «~12 min», «menos de 1 min». */
export function formatDuration(s: number): string {
  if (s < 60) return t('menos de 1 min')
  const min = Math.round(s / 60)
  if (min < 60) return `~${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return `~${h} h${m ? ` ${m} min` : ''}`
}

/** Miles con espacio fino, también con 4 cifras («1 450»; es-ES no agrupa las de 4). */
export function formatCount(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export interface BatteryInfo {
  charging: boolean
  /** 0..1 */
  level: number
}

/** Por debajo de esto se pausa siempre (sin cargador), aunque no se haya pedido ahorrar batería. */
export const LOW_BATTERY = 0.15

/**
 * ¿Pausar el análisis por la batería? Con `saver` (opción «solo con el cargador») se pausa al desenchufar;
 * sin ella, solo con batería baja y sin cargar. Sin datos de batería (escritorio, Safari) nunca.
 */
export function shouldPauseForBattery(b: BatteryInfo | null, saver: boolean): string | null {
  if (!b || b.charging) return null
  if (saver) return t('Pausado: el móvil no está cargando. Se reanuda al enchufarlo.')
  if (b.level <= LOW_BATTERY) return t('Pausado: batería baja ({pct} %).', { pct: Math.round(b.level * 100) })
  return null
}
