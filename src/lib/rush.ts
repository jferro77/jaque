import { t } from '../i18n/index.ts'
/**
 * Contrarreloj (Puzzle Rush) y Sin fallos (Puzzle Streak): estado puro de una partida.
 * La dificultad sube con cada puzzle; los puzzles de estos modos no cambian el rating.
 */

export type RunMode = 'rush3' | 'rush5' | 'survival' | 'streak'

export interface RunModeInfo {
  id: RunMode
  name: string
  description: string
  /** Tiempo total en ms (null = sin reloj). */
  timeMs: number | null
  /** Fallos permitidos antes de terminar. */
  lives: number
  /** Rating del primer puzzle y subida por puzzle. */
  start: number
  step: number
  /** Saltos permitidos (Sin fallos). */
  skips: number
}

export const RUN_MODES: Record<RunMode, RunModeInfo> = {
  rush3: { id: 'rush3', name: t('Contrarreloj 3 min'), description: t('Resuelve todos los que puedas en 3 minutos. Tres fallos y se acaba.'), timeMs: 180_000, lives: 3, start: 500, step: 40, skips: 0 },
  rush5: { id: 'rush5', name: t('Contrarreloj 5 min'), description: t('Cinco minutos, dificultad que sube. Tres fallos y se acaba.'), timeMs: 300_000, lives: 3, start: 500, step: 35, skips: 0 },
  survival: { id: 'survival', name: t('Supervivencia'), description: t('Sin reloj: sigue hasta tu tercer fallo.'), timeMs: null, lives: 3, start: 500, step: 45, skips: 0 },
  streak: { id: 'streak', name: t('Sin fallos'), description: t('Sin reloj y sin errores: un fallo y se acaba. Puedes saltar un puzzle.'), timeMs: null, lives: 1, start: 600, step: 50, skips: 1 },
}

export const MAX_TARGET = 2600

export interface RunState {
  mode: RunMode
  startedAt: number
  score: number
  mistakes: number
  skipsLeft: number
  /** Resultado de cada puzzle: true acierto, false fallo, null saltado. */
  results: (boolean | null)[]
  /** Terminada a mano o por fallos/tiempo. */
  endedAt?: number
}

export function startRun(mode: RunMode, now: number): RunState {
  return { mode, startedAt: now, score: 0, mistakes: 0, skipsLeft: RUN_MODES[mode].skips, results: [] }
}

/** Cuánto por debajo de tu rating de puzzles empiezan los retos (M-12): calentar sin aburrir. */
export const START_BELOW = 400

/** Rating del primer puzzle: el del modo o tu rating − 400, lo que sea mayor. */
export function startRating(mode: RunMode, rating?: number): number {
  const m = RUN_MODES[mode]
  return Math.min(MAX_TARGET, Math.max(m.start, rating ? Math.round(rating - START_BELOW) : 0))
}

/** Rating objetivo del puzzle número `index` (0 = el primero); `rating`: tu rating de puzzles. */
export function targetRating(mode: RunMode, index: number, rating?: number): number {
  const m = RUN_MODES[mode]
  return Math.min(MAX_TARGET, startRating(mode, rating) + m.step * index)
}

export function timeLeft(s: RunState, now: number): number | null {
  const t = RUN_MODES[s.mode].timeMs
  if (t === null) return null
  return Math.max(0, s.startedAt + t - now)
}

export function isOver(s: RunState, now: number): boolean {
  if (s.endedAt !== undefined) return true
  if (s.mistakes >= RUN_MODES[s.mode].lives) return true
  const left = timeLeft(s, now)
  return left !== null && left <= 0
}

/** Registra el resultado del puzzle actual. Fuera de tiempo no cuenta. */
export function answer(s: RunState, solved: boolean, now: number): RunState {
  if (isOver(s, now)) return end(s, now)
  const next: RunState = {
    ...s,
    score: s.score + (solved ? 1 : 0),
    mistakes: s.mistakes + (solved ? 0 : 1),
    results: [...s.results, solved],
  }
  return isOver(next, now) ? end(next, now) : next
}

export function skip(s: RunState, now: number): RunState {
  if (s.skipsLeft <= 0 || isOver(s, now)) return s
  return { ...s, skipsLeft: s.skipsLeft - 1, results: [...s.results, null] }
}

export function end(s: RunState, now: number): RunState {
  if (s.endedAt !== undefined) return s
  const t = RUN_MODES[s.mode].timeMs
  return { ...s, endedAt: t === null ? now : Math.min(now, s.startedAt + t) }
}

/** Índice del puzzle actual (sube con cada puzzle jugado o saltado). */
export const currentIndex = (s: RunState) => s.results.length

/** Partida terminada que se guarda (se sincroniza). */
export interface RunRecord {
  id: string
  mode: RunMode
  score: number
  mistakes: number
  at: number
  durationMs: number
}

export function bestScores(runs: RunRecord[]): Record<RunMode, number> {
  const best: Record<RunMode, number> = { rush3: 0, rush5: 0, survival: 0, streak: 0 }
  for (const r of runs) best[r.mode] = Math.max(best[r.mode] ?? 0, r.score)
  return best
}
