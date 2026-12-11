/**
 * Puzzle del día: el mismo para todos los usuarios ese día (determinista a partir de la fecha),
 * de dificultad media (franjas 1000–1999), sin depender de ningún servidor.
 */

export interface BandRef {
  min: number
  file: string
  count: number
}

export const DAILY_MIN = 1000
export const DAILY_MAX = 1999

/** FNV-1a de 32 bits. */
function seed(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}

export function dailyPuzzlePick(day: string, bands: BandRef[]): { file: string; index: number } | null {
  const pool = bands.filter((b) => b.min >= DAILY_MIN && b.min <= DAILY_MAX && b.count > 0).sort((a, b) => a.min - b.min)
  const use = pool.length ? pool : bands.filter((b) => b.count > 0)
  if (!use.length) return null
  const band = use[seed(`band:${day}`) % use.length]
  return { file: band.file, index: seed(`puzzle:${day}`) % band.count }
}
