import { FSRS6_DEFAULT_DECAY } from 'ts-fsrs'
import type { SrsCard } from './srs.ts'

/**
 * Diversión F6 · «Salud» de lo aprendido (lógica pura). A partir de las tarjetas FSRS calcula cuánto recuerdas de
 * cada área (lecciones, aperturas y tus errores), qué está «a punto de olvidarse» (bonus de rescate) y cómo se
 * ordena una tanda de repaso. La pantalla lo enseña como un medidor de memoria y áreas que pierden color.
 */

const DAY = 86_400_000
const DECAY = FSRS6_DEFAULT_DECAY
/** Factor de la curva de olvido de FSRS-6: R(S) = 0,9 por definición de estabilidad. */
const FACTOR = Math.pow(0.9, -1 / DECAY) - 1

/** Probabilidad (0–1) de recordar la tarjeta ahora, con la curva de olvido de FSRS-6. */
export function retrievability(c: Pick<SrsCard, 'card' | 'due'>, now = Date.now()): number {
  const s = c.card.stability
  const last = c.card.last_review ? new Date(c.card.last_review).getTime() : NaN
  // Sin repasos (no debería pasar: las tarjetas nacen ya repasadas), se toma «al día» o «a medias».
  if (!(s > 0) || !Number.isFinite(last)) return c.due <= now ? 0.5 : 1
  const days = Math.max(0, now - last) / DAY
  return Math.pow(1 + (FACTOR * days) / s, -DECAY)
}

/** Recuerdo con el que FSRS programa el repaso (lo pedido al planificador en `srs.ts`). */
export const TARGET_R = 0.9
/** Por debajo de esto la salud de una tarjeta es 0 (se considera olvidada). */
export const FORGOTTEN_R = 0.7

/**
 * Salud de una tarjeta 0–1: 1 mientras esté al día (R ≥ 0,9) y baja hasta 0 a R = 0,7. Así el medidor se mueve de
 * verdad cuando se acumulan repasos atrasados (la curva de FSRS es muy plana: R apenas baja de 0,8).
 */
export function cardHealth(c: Pick<SrsCard, 'card' | 'due'>, now = Date.now()): number {
  if (c.due > now) return 1
  const r = retrievability(c, now)
  return Math.min(1, Math.max(0, (r - FORGOTTEN_R) / (TARGET_R - FORGOTTEN_R)))
}

export type MemoryArea = 'lessons' | 'openings' | 'errors'
export const MEMORY_AREAS: MemoryArea[] = ['lessons', 'openings', 'errors']

/** Área de cada tipo de tarjeta: los puzzles fallados, los errores de partidas y las ventajas por rematar son «errores». */
export function areaOf(kind: SrsCard['kind']): MemoryArea {
  return kind === 'lesson' ? 'lessons' : kind === 'opening' ? 'openings' : 'errors'
}

/** Aspecto según la salud: al día, perdiendo color o agrietada. */
export type HealthTone = 'fresh' | 'fading' | 'cracked'
export const healthTone = (h: number): HealthTone => (h >= 0.85 ? 'fresh' : h >= 0.6 ? 'fading' : 'cracked')

export interface AreaHealth {
  area: MemoryArea
  /** Salud media 0–1. */
  health: number
  cards: number
  /** Vencidas ahora (sin el tope diario). */
  due: number
  /** Vencidas con el recuerdo por debajo del umbral de rescate. */
  rescue: number
}

export interface MemoryReport {
  /** Salud global 0–1 (media de todas las tarjetas); `null` sin tarjetas. */
  health: number | null
  cards: number
  due: number
  rescue: number
  /** Solo las áreas con alguna tarjeta, en el orden de `MEMORY_AREAS`. */
  areas: AreaHealth[]
}

/** Medidor de memoria: salud global y por área. */
export function memoryReport(cards: Pick<SrsCard, 'kind' | 'card' | 'due'>[], now = Date.now()): MemoryReport {
  const acc = new Map<MemoryArea, { sum: number; cards: number; due: number; rescue: number }>()
  let sum = 0
  let due = 0
  let rescue = 0
  for (const c of cards) {
    const a = areaOf(c.kind)
    const m = acc.get(a) ?? { sum: 0, cards: 0, due: 0, rescue: 0 }
    const h = cardHealth(c, now)
    const r = isRescue(c, now)
    m.sum += h
    m.cards++
    sum += h
    if (c.due <= now) {
      m.due++
      due++
    }
    if (r) {
      m.rescue++
      rescue++
    }
    acc.set(a, m)
  }
  const areas = MEMORY_AREAS.filter((a) => acc.has(a)).map((area) => {
    const m = acc.get(area)!
    return { area, health: m.sum / m.cards, cards: m.cards, due: m.due, rescue: m.rescue }
  })
  return { health: cards.length ? sum / cards.length : null, cards: cards.length, due, rescue, areas }
}

/** Porcentaje entero para enseñar (0–100). */
export const healthPct = (h: number) => Math.round(Math.min(1, Math.max(0, h)) * 100)

// ── Tanda de repaso ────────────────────────────────────────────────────────────────────────────────────────────

/** Recuerdo por debajo del cual una tarjeta vencida está «a punto de olvidarse» (≈ el doble de su intervalo). */
export const RESCUE_R = 0.85
/** XP extra por cada rescate acertado a la primera. */
export const RESCUE_XP = 5
/** Tope del bonus de rescate de una tanda. */
export const RESCUE_MAX = 30

/** ¿Repasarla ahora es un rescate? (vencida y con el recuerdo ya bajo). */
export const isRescue = (c: Pick<SrsCard, 'card' | 'due'>, now = Date.now()) => c.due <= now && retrievability(c, now) < RESCUE_R

/** Bonus de rescate de una tanda (solo cuentan los rescates acertados a la primera). */
export const rescueBonus = (rescues: number) => Math.min(RESCUE_MAX, Math.max(0, rescues) * RESCUE_XP)

/** Referencia del evento de XP del rescate de una sesión. */
export const rescueRef = (sessionId: string) => `rescue:${sessionId}`

/** Ejercicios por tanda: cortas, entre 5 y 10 (o menos si no hay tantos pendientes). */
export const TANDA_MIN = 5
export const TANDA_MAX = 10
export const TANDA_DEFAULT = 8
export const tandaSize = (due: number, pref = TANDA_DEFAULT) => Math.max(0, Math.min(due, Math.min(TANDA_MAX, Math.max(TANDA_MIN, pref))))

/** Orden de la tanda: lo que antes se olvida va primero (y, a igualdad, lo más atrasado). */
export function recallOrder<T extends Pick<SrsCard, 'id' | 'card' | 'due'>>(cards: T[], now = Date.now()): T[] {
  const r = new Map(cards.map((c) => [c.id, retrievability(c, now)]))
  return [...cards].sort((a, b) => r.get(a.id)! - r.get(b.id)! || a.due - b.due || a.id.localeCompare(b.id))
}
