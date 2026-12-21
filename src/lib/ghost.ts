import { t } from '../i18n/index.ts'
import { addDays, type XpEvent } from './xp.ts'

/**
 * Diversión F7 · Competición (a): **tu semana pasada como fantasma** (lógica pura). Se compara lo que llevas esta
 * semana (lunes → hoy) con lo que llevabas la semana pasada **a estas alturas** (lunes → el mismo día de la semana),
 * para que el martes no pierdas contra una semana entera. El fantasma eres tú: datos reales, nada simulado.
 */

/** Lunes (AAAA-MM-DD) de la semana de `day`. */
export function weekStart(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7 // 0 = lunes
  return addDays(day, -dow)
}

export interface WeekTally {
  xp: number
  /** Días con algo de XP. */
  days: number
  /** Puzzles resueltos (de entrenar, del día y de los retos no se cuentan aquí: solo eventos `puzzle` con premio de acierto). */
  puzzles: number
  lessons: number
}

const empty = (): WeekTally => ({ xp: 0, days: 0, puzzles: 0, lessons: 0 })

/** Suma de los días `from`…`to` (incluidos). */
export function tally(events: XpEvent[], from: string, to: string): WeekTally {
  const out = empty()
  const days = new Set<string>()
  for (const e of events) {
    if (e.day < from || e.day > to) continue
    out.xp += e.amount
    if (e.amount > 0) days.add(e.day)
    if (e.source === 'puzzle' && e.amount >= 8) out.puzzles++
    if (e.source === 'lesson') out.lessons++
  }
  out.days = days.size
  return out
}

export interface GhostRace {
  /** Esta semana hasta hoy. */
  you: WeekTally
  /** La semana pasada hasta el mismo día de la semana. */
  ghost: WeekTally
  /** La semana pasada entera (la meta del fantasma). */
  ghostWeek: WeekTally
  /** Días de esta semana que quedan después de hoy (0 el domingo). */
  daysLeft: number
  /** XP que te faltan para alcanzar al fantasma a estas alturas (0 si vas por delante). */
  behind: number
  /** XP que le sacas (0 si vas por detrás). */
  ahead: number
  /** ¿Ya superas la semana pasada entera? */
  beatWeek: boolean
  /** La semana pasada no tuvo nada (no hay fantasma con el que correr). */
  noGhost: boolean
}

export function ghostRace(events: XpEvent[], today: string): GhostRace {
  const start = weekStart(today)
  const lastStart = addDays(start, -7)
  const dayIdx = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 86_400_000)
  const you = tally(events, start, today)
  const ghost = tally(events, lastStart, addDays(lastStart, dayIdx))
  const ghostWeek = tally(events, lastStart, addDays(start, -1))
  return {
    you,
    ghost,
    ghostWeek,
    daysLeft: 6 - dayIdx,
    behind: Math.max(0, ghost.xp - you.xp),
    ahead: Math.max(0, you.xp - ghost.xp),
    beatWeek: ghostWeek.xp > 0 && you.xp > ghostWeek.xp,
    noGhost: ghostWeek.xp === 0,
  }
}

/** Diversión F8 · Resumen de tu semana para compartir (texto plano, sin datos personales). */
export function weekShareText(you: WeekTally, streak: number, level: number): string {
  const parts = [
    `⚡ ${t('{n} XP', { n: you.xp })}`,
    `📅 ${you.days === 1 ? t('1 día entrenando') : t('{n} días entrenando', { n: you.days })}`,
    `🧩 ${you.puzzles === 1 ? t('1 puzzle') : t('{n} puzzles', { n: you.puzzles })}`,
    `📘 ${you.lessons === 1 ? t('1 lección') : t('{n} lecciones', { n: you.lessons })}`,
  ]
  if (streak > 0) parts.push(`🔥 ${streak === 1 ? t('racha de 1 día') : t('racha de {n} días', { n: streak })}`)
  return `${t('Mi semana en Jaque · nivel {n}', { n: level })}\n${parts.join('\n')}`
}
