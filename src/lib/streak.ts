import { addDays } from './xp.ts'

/**
 * Racha diaria con congeladores, calculada de forma determinista a partir de los días con actividad.
 * Como solo depende de los eventos de XP (sincronizados), todos los dispositivos ven la misma racha.
 *
 * Reglas:
 * - Un día cuenta si se ganó algo de XP.
 * - Cada 7 días seguidos de racha se gana un congelador (máximo `MAX_FREEZES` guardados).
 * - Si se falta un día y hay congelador, se gasta solo y la racha se conserva (no suma).
 * - Hoy aún no cuenta como fallo: si no hay actividad, la racha está "en riesgo".
 * - Diversión F5: un cofre de sesión puede dar un congelador extra (`bonusDays`: día en que se ganó; mismo tope).
 */

export const MAX_FREEZES = 2
export const FREEZE_EVERY = 7

export interface StreakState {
  current: number
  longest: number
  freezes: number
  activeToday: boolean
  /** Hay racha y hoy aún no hay actividad (si no se practica, gastará un congelador o se perderá). */
  atRisk: boolean
  /** Días cubiertos por un congelador. */
  frozenDays: string[]
  /** Días que rompieron una racha (sin congelador). */
  brokenDays: string[]
}

export function computeStreak(activeDays: Iterable<string>, today: string, bonusDays: Iterable<string> = []): StreakState {
  const days = new Set(activeDays)
  const bonus = new Map<string, number>()
  for (const d of bonusDays) bonus.set(d, (bonus.get(d) ?? 0) + 1)
  const gift = (d: string, f: number) => Math.min(MAX_FREEZES, f + (bonus.get(d) ?? 0))
  const sorted = [...days].filter((d) => d <= today).sort()
  const empty: StreakState = { current: 0, longest: 0, freezes: 0, activeToday: false, atRisk: false, frozenDays: [], brokenDays: [] }
  if (!sorted.length) return empty

  let current = 0
  let longest = 0
  let freezes = 0
  const frozenDays: string[] = []
  const brokenDays: string[] = []
  for (let d = sorted[0]; d < today; d = addDays(d, 1)) {
    if (days.has(d)) {
      current++
      if (current % FREEZE_EVERY === 0 && freezes < MAX_FREEZES) freezes++
      freezes = gift(d, freezes)
    } else if (current > 0) {
      if (freezes > 0) {
        freezes--
        frozenDays.push(d)
      } else {
        current = 0
        brokenDays.push(d)
      }
    }
    longest = Math.max(longest, current)
  }
  const activeToday = days.has(today)
  if (activeToday) {
    current++
    if (current % FREEZE_EVERY === 0 && freezes < MAX_FREEZES) freezes++
    freezes = gift(today, freezes)
    longest = Math.max(longest, current)
  }
  return { current, longest, freezes, activeToday, atRisk: !activeToday && current > 0, frozenDays, brokenDays }
}
