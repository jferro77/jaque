import { t } from '../i18n/index.ts'
/**
 * Puzzle del día: el mismo ese día para todos los usuarios de la misma franja (determinista a partir de la
 * fecha), sin depender de ningún servidor. M-12: tres franjas según el nivel, para que un Iniciación no reciba
 * uno de 1900 ni un Avanzado uno trivial.
 */

export interface BandRef {
  min: number
  file: string
  count: number
}

export const DAILY_MIN = 1000
export const DAILY_MAX = 1999

export type DailyTier = 'easy' | 'medium' | 'hard'
/** Franjas de rating de puzzle por tramo (los de Lichess van ~200 por encima del rating de partida). */
export const DAILY_TIERS: Record<DailyTier, { min: number; max: number; name: string }> = {
  easy: { min: 600, max: 1199, name: t('Asequible') },
  medium: { min: 1200, max: 1799, name: t('Medio') },
  hard: { min: 1800, max: 2399, name: t('Exigente') },
}
/** Niveles 1–2 → asequible, 3 → medio, 4–5 → exigente. */
export const tierForLevel = (level: number): DailyTier => (level <= 2 ? 'easy' : level === 3 ? 'medium' : 'hard')

/** FNV-1a de 32 bits. */
function seed(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return h >>> 0
}

export function dailyPuzzlePick(day: string, bands: BandRef[], tier?: DailyTier): { file: string; index: number } | null {
  const { min, max } = tier ? DAILY_TIERS[tier] : { min: DAILY_MIN, max: DAILY_MAX }
  const pool = bands.filter((b) => b.min >= min && b.min <= max && b.count > 0).sort((a, b) => a.min - b.min)
  const use = pool.length ? pool : bands.filter((b) => b.count > 0)
  if (!use.length) return null
  const band = use[seed(`band:${day}`) % use.length]
  return { file: band.file, index: seed(`puzzle:${day}`) % band.count }
}
