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
 * - Diversión F8: un día perdido se puede **recuperar** (`repairedDays`): cuenta como cubierto (como un congelador,
 *   sin gastarlo ni sumar). Ver `repairOffer`.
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

export function computeStreak(activeDays: Iterable<string>, today: string, bonusDays: Iterable<string> = [], repairedDays: Iterable<string> = []): StreakState {
  const days = new Set(activeDays)
  const repaired = new Set(repairedDays)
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
      if (repaired.has(d)) {
        frozenDays.push(d)
      } else if (freezes > 0) {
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

// ---------- Recuperar la racha (Diversión F8) ----------

/** Días entre una recuperación y la siguiente. */
export const REPAIR_COOLDOWN = 30
/** Racha mínima que merece recuperarse. */
export const REPAIR_MIN = 3
/** XP que da recuperar la racha (solo tras cumplir el objetivo de hoy). */
export const REPAIR_XP = 5

export const repairRef = (day: string) => `repair:${day}`
/** Días recuperados, a partir de los eventos de XP `repair` (ref `repair:<día>`). */
export const repairedDays = (events: { source: string; ref?: string }[]) =>
  events.filter((e) => e.source === 'repair' && e.ref?.startsWith('repair:')).map((e) => e.ref!.slice(7))

export interface RepairOffer {
  /** Día que se perdió (ayer). */
  day: string
  /** Racha que vuelve si se recupera (contando hoy). */
  streak: number
}

/**
 * Se ofrece recuperar la racha si se perdió **ayer** (un solo día, sin congelador), era de al menos `REPAIR_MIN`
 * días y no se ha recuperado otra en `REPAIR_COOLDOWN` días. Se cobra cumpliendo hoy el objetivo diario: perdona,
 * pero pide practicar (nunca se compra ni se regala sin hacer nada).
 */
export function repairOffer(activeDays: Iterable<string>, today: string, bonusDays: Iterable<string> = [], repaired: string[] = []): RepairOffer | null {
  const days = [...activeDays]
  const yesterday = addDays(today, -1)
  const now = computeStreak(days, today, bonusDays, repaired)
  if (!now.brokenDays.includes(yesterday)) return null
  if (repaired.some((d) => d > addDays(today, -REPAIR_COOLDOWN))) return null
  const fixed = computeStreak([...days, today], today, bonusDays, [...repaired, yesterday])
  const lost = fixed.current - 1
  if (lost < REPAIR_MIN) return null
  return { day: yesterday, streak: fixed.current }
}
