import { t } from '../i18n/index.ts'
/**
 * «Analizar todas» (petición del usuario): estimación de tiempo, formato y cuándo pausar por batería.
 * Lógica pura; la cola vive en features/review/analysisQueue.ts.
 */

/** Segundos por partida con UN motor según la profundidad (medido en un ordenador; en el móvil puede ser el doble). */
const SECONDS_BY_DEPTH: Record<number, number> = { 10: 3, 12: 5, 14: 17, 16: 37 }

/** Con varios motores a la vez (`workers`) se reparte, pero cada uno va algo más lento que solo. */
export function secondsPerGame(depth: number, workers = 1): number {
  const one = SECONDS_BY_DEPTH[depth] ?? 5 * 3 ** ((depth - 12) / 2)
  return Math.max(1, Math.round(one / (1 + (Math.max(1, workers) - 1) * EXTRA_WORKER)))
}
/** Lo que aporta cada motor añadido, frente al primero. */
const EXTRA_WORKER = 0.7

/** Tiempo estimado para `remaining` partidas; con `measured` (s/partida de esta sesión) se usa lo medido. */
export function estimateSeconds(remaining: number, depth: number, measured?: number, workers = 1): number {
  const per = measured && measured > 0 ? measured : secondsPerGame(depth, workers)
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

/** Motivo de una pausa por batería: se guarda (JQ-012) para volver a mostrarlo tras recargar la app. */
export type BatteryPause = { kind: 'saver' } | { kind: 'low'; pct: number }

/**
 * ¿Pausar el análisis por la batería? Con `saver` (opción «solo con el cargador») se pausa al desenchufar;
 * sin ella, solo con batería baja y sin cargar. Sin datos de batería (escritorio, Safari) nunca.
 */
export function batteryPause(b: BatteryInfo | null, saver: boolean): BatteryPause | null {
  if (!b || b.charging) return null
  if (saver) return { kind: 'saver' }
  if (b.level <= LOW_BATTERY) return { kind: 'low', pct: Math.round(b.level * 100) }
  return null
}

/** Texto del motivo (se traduce al mostrarlo, así sigue el idioma actual tras recargar). */
export function batteryPauseMessage(p: BatteryPause): string {
  return p.kind === 'saver'
    ? t('Pausado: el móvil no está cargando. Se reanuda al enchufarlo.')
    : t('Pausado: batería baja ({pct} %).', { pct: p.pct })
}

/** Lee el motivo guardado; null si falta o no es válido. */
export function parseBatteryPause(raw: string | null): BatteryPause | null {
  if (!raw) return null
  try {
    const p = JSON.parse(raw) as Partial<{ kind: string; pct: unknown }>
    if (p?.kind === 'saver') return { kind: 'saver' }
    if (p?.kind === 'low' && typeof p.pct === 'number' && Number.isFinite(p.pct)) return { kind: 'low', pct: p.pct }
  } catch {
    // valor antiguo o corrupto
  }
  return null
}

export function shouldPauseForBattery(b: BatteryInfo | null, saver: boolean): string | null {
  const p = batteryPause(b, saver)
  return p && batteryPauseMessage(p)
}
