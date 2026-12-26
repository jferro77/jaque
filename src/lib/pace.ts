import { t } from '../i18n/index.ts'
import type { ImportedGame } from './types.ts'

/** Ritmo de una partida: minutos por jugador y segundos que se suman por jugada. */
export interface Clock {
  minutes: number
  increment: number
}

/** Qué partida toca jugar: con qué reloj y si es de 960 (sin nada, una normal sin reloj). */
export interface GameSpec {
  clock?: Clock
  v960?: boolean
  /** Solo la salida de 960 (`features/play/Start960.tsx`), no la partida entera. */
  opening?: boolean
}

/** Los ritmos más jugados, a un toque. */
export const CLOCKS: Clock[] = [
  { minutes: 3, increment: 2 },
  { minutes: 5, increment: 3 },
  { minutes: 10, increment: 0 },
  { minutes: 15, increment: 10 },
  { minutes: 60, increment: 0 },
  { minutes: 90, increment: 30 },
]

export const MAX_MINUTES = 180
export const MAX_INCREMENT = 60

/** «5+3», también sin incremento («10+0»): para guardar y para la dirección. */
export const clockId = (c: Clock) => `${c.minutes}+${c.increment}`

export function readClock(id: string | null | undefined): Clock | undefined {
  const m = /^(\d{1,3})[+ ](\d{1,2})$/.exec(id ?? '')
  const c = m && { minutes: Number(m[1]), increment: Number(m[2]) }
  return c && clockOk(c) ? c : undefined
}

export const clockOk = (c: Clock) =>
  Number.isInteger(c.minutes) && Number.isInteger(c.increment) && c.minutes >= 1 && c.minutes <= MAX_MINUTES && c.increment >= 0 && c.increment <= MAX_INCREMENT

/** Como se dice: «5+3», «10 min», «1 hora». */
export const clockName = (c: Clock) => (c.increment ? clockId(c) : c.minutes === 60 ? t('1 hora') : t('{n} min', { n: c.minutes }))

/** Lo que puedes gastar en una partida de 40 jugadas, en minutos. */
export const clockMinutes = (c: Clock) => c.minutes + (40 * c.increment) / 60

/**
 * Tipo de ritmo según lo que se entrena, no según la federación: hasta 10 minutos por partida se juega de memoria y a
 * primera vista; desde 45 da tiempo a calcular de verdad y se llega a finales.
 */
export type Pace = 'blitz' | 'rapid' | 'long'
export function paceOf(c: Clock): Pace {
  const m = clockMinutes(c)
  return m < 10 ? 'blitz' : m < 45 ? 'rapid' : 'long'
}

/** El mismo tipo con los nombres que usan las partidas (`SPEED_NAMES`). */
export const speedOfClock = (c: Clock) => (clockMinutes(c) < 3 ? 'bullet' : { blitz: 'blitz', rapid: 'rapid', long: 'classical' }[paceOf(c)])

export const sameSpec = (a: GameSpec, b: GameSpec) => !!a.v960 === !!b.v960 && (a.clock ? clockId(a.clock) : '') === (b.clock ? clockId(b.clock) : '')

/** «960 · 5+3»; vacío si es una partida normal sin reloj. */
export const specName = (s: GameSpec) => [s.v960 && '960', s.clock && clockName(s.clock)].filter(Boolean).join(' · ')

export type PlayedGame = Pick<ImportedGame, 'source' | 'variant' | 'speed' | 'initialTime' | 'increment'>

/** ¿Sirve esta partida, jugada aquí o fuera, para la que pedía el plan? Misma modalidad y un ritmo parecido. */
export function fitsSpec(g: PlayedGame, s: GameSpec): boolean {
  if (s.v960 ? g.variant !== 'chess960' : g.variant) return false
  if (!s.clock) return true
  // Sin el dato exacto: una pegada a mano vale; una sin reloj o por correspondencia, no.
  if (!g.initialTime) return !['untimed', 'daily', 'correspondence'].includes(g.speed)
  const ratio = clockMinutes({ minutes: g.initialTime / 60, increment: g.increment ?? 0 }) / clockMinutes(s.clock)
  return ratio >= 0.6 && (paceOf(s.clock) !== 'blitz' || ratio <= 3)
}
