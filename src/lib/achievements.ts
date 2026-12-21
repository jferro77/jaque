import { locale, t, tk } from '../i18n/index.ts'
import { themeName } from './puzzles.ts'
import { parseSeasonId } from './weekly.ts'
/** Logros: se desbloquean a partir de estadísticas derivadas del progreso (lógica pura). */

export interface GamiStats {
  totalXp: number
  longestStreak: number
  puzzlesSolved: number
  lessonsCompleted: number
  dailyPuzzles: number
  goalDays: number
  openingLines: number
  mistakesFixed: number
  bestRush: number
  bestSurvival: number
  bestStreakRun: number
  puzzleRating: number
  freezesUsed: number
  /** De tus partidas reales (Lichess/Chess.com) analizadas. */
  gamesAnalyzed: number
  bestGameAccuracy: number
  brilliantsTotal: number
  /** Mayor diferencia de rating en una victoria contra alguien más fuerte (0 si ninguna). */
  bestUpset: number
}

export interface Achievement {
  id: string
  icon: string
  name: string
  description: string
  /** Estadística y umbral: progreso = stats[stat] / goal. */
  stat: keyof GamiStats
  goal: number
}

const tiers = (
  base: string,
  icon: string,
  stat: keyof GamiStats,
  list: [number, string, string][],
): Achievement[] => list.map(([goal, name, description], i) => ({ id: `${base}-${i + 1}`, icon, name: t(name), description: t(description), stat, goal }))

export const ACHIEVEMENTS: Achievement[] = [
  ...tiers('streak', '🔥', 'longestStreak', [
    [3, tk('Calentando'), tk('Racha de 3 días.')],
    [7, tk('Una semana'), tk('Racha de 7 días.')],
    [30, tk('Un mes sin fallar'), tk('Racha de 30 días.')],
    [100, tk('Centenario'), tk('Racha de 100 días.')],
    [365, tk('Un año de ajedrez'), tk('Racha de 365 días.')],
  ]),
  ...tiers('xp', '⭐', 'totalXp', [
    [100, tk('Primeros pasos'), tk('Gana 100 XP.')],
    [1000, tk('Constante'), tk('Gana 1000 XP.')],
    [5000, tk('Dedicado'), tk('Gana 5000 XP.')],
    [20000, tk('Incansable'), tk('Gana 20 000 XP.')],
  ]),
  ...tiers('puzzles', '🧩', 'puzzlesSolved', [
    [1, tk('Primer puzzle'), tk('Resuelve tu primer puzzle.')],
    [50, tk('Ojo táctico'), tk('Resuelve 50 puzzles.')],
    [250, tk('Cazador de combinaciones'), tk('Resuelve 250 puzzles.')],
    [1000, tk('Máquina táctica'), tk('Resuelve 1000 puzzles.')],
  ]),
  ...tiers('lessons', '📘', 'lessonsCompleted', [
    [1, tk('Primera lección'), tk('Completa una lección.')],
    [10, tk('Buen alumno'), tk('Completa 10 lecciones.')],
    [50, tk('Estudioso'), tk('Completa 50 lecciones.')],
    [150, tk('Erudito'), tk('Completa 150 lecciones.')],
  ]),
  ...tiers('daily', '📅', 'dailyPuzzles', [
    [1, tk('Puzzle del día'), tk('Resuelve un puzzle del día.')],
    [7, tk('Cita diaria'), tk('Resuelve 7 puzzles del día.')],
    [30, tk('Coleccionista'), tk('Resuelve 30 puzzles del día.')],
  ]),
  ...tiers('goal', '🎯', 'goalDays', [
    [1, tk('Objetivo cumplido'), tk('Cumple tu objetivo diario.')],
    [10, tk('Disciplina'), tk('Cumple el objetivo 10 días.')],
    [50, tk('Hábito de hierro'), tk('Cumple el objetivo 50 días.')],
  ]),
  ...tiers('openings', '♟', 'openingLines', [
    [10, tk('Teórico'), tk('Repasa 10 líneas de tu repertorio.')],
    [100, tk('Memoria de elefante'), tk('Repasa 100 líneas de tu repertorio.')],
  ]),
  ...tiers('mistakes', '🔁', 'mistakesFixed', [
    [5, tk('Aprender del error'), tk('Corrige 5 errores de tus partidas.')],
    [50, tk('Sin tropezar dos veces'), tk('Corrige 50 errores de tus partidas.')],
  ]),
  ...tiers('rush', '⏱', 'bestRush', [
    [10, tk('Contrarreloj'), tk('Haz 10 en una contrarreloj.')],
    [20, tk('Rayo'), tk('Haz 20 en una contrarreloj.')],
    [30, tk('Relámpago'), tk('Haz 30 en una contrarreloj.')],
  ]),
  ...tiers('survival', '🛡', 'bestSurvival', [
    [15, tk('Superviviente'), tk('Haz 15 en supervivencia.')],
    [30, tk('Inquebrantable'), tk('Haz 30 en supervivencia.')],
  ]),
  ...tiers('nofail', '💎', 'bestStreakRun', [
    [10, tk('Pulso firme'), tk('Encadena 10 puzzles sin fallos.')],
    [25, tk('Precisión'), tk('Encadena 25 puzzles sin fallos.')],
  ]),
  ...tiers('rating', '📈', 'puzzleRating', [
    [1200, tk('Club'), tk('Rating de puzzles 1200.')],
    [1600, tk('Fuerte'), tk('Rating de puzzles 1600.')],
    [2000, tk('Experto'), tk('Rating de puzzles 2000.')],
  ]),
  ...tiers('games', '📊', 'gamesAnalyzed', [
    [1, tk('Primera revisión'), tk('Analiza tu primera partida.')],
    [25, tk('Autocrítico'), tk('Analiza 25 partidas tuyas.')],
    [100, tk('Archivo personal'), tk('Analiza 100 partidas tuyas.')],
  ]),
  ...tiers('accuracy', '🎯', 'bestGameAccuracy', [
    [85, tk('Juego limpio'), tk('Una partida con un 85 % de precisión.')],
    [92, tk('Quirúrgico'), tk('Una partida con un 92 % de precisión.')],
    [97, tk('Como un motor'), tk('Una partida con un 97 % de precisión.')],
  ]),
  ...tiers('brilliant', '‼️', 'brilliantsTotal', [
    [1, tk('Brillante'), tk('Haz tu primera jugada brillante en una partida.')],
    [10, tk('Artista'), tk('Suma 10 jugadas brillantes en tus partidas.')],
  ]),
  ...tiers('upset', '🏆', 'bestUpset', [
    [100, tk('David contra Goliat'), tk('Gana a alguien con 100 puntos más que tú.')],
    [300, tk('Matagigantes'), tk('Gana a alguien con 300 puntos más que tú.')],
  ]),
  { id: 'freeze-1', icon: '🧊', name: t('Salvado por el hielo'), description: t('Un congelador salvó tu racha.'), stat: 'freezesUsed', goal: 1 },
]

export function unlocked(stats: GamiStats): Set<string> {
  return new Set(ACHIEVEMENTS.filter((a) => stats[a.stat] >= a.goal).map((a) => a.id))
}

/** Logros que se cumplen ahora y aún no estaban guardados. */
export function newlyUnlocked(stats: GamiStats, saved: Iterable<string>): Achievement[] {
  const have = new Set(saved)
  return ACHIEVEMENTS.filter((a) => !have.has(a.id) && stats[a.stat] >= a.goal)
}

export function progress(a: Achievement, stats: GamiStats): number {
  return Math.min(1, stats[a.stat] / a.goal)
}

/**
 * Diversión F7 · «Casi lo tienes»: los logros sin conseguir más avanzados (al menos `min`), de más a menos.
 * Solo cuenta lo que se ha empezado de verdad (progreso > 0).
 */
export function almostThere(stats: GamiStats, saved: Iterable<string>, min = 0.5): Achievement[] {
  const have = new Set(saved)
  return ACHIEVEMENTS.filter((a) => !have.has(a.id) && progress(a, stats) >= min && progress(a, stats) < 1).sort(
    (a, b) => progress(b, stats) - progress(a, stats),
  )
}

/**
 * NEW-013: medallas de temporada (una por reto semanal completado). No salen de estadísticas: se guardan al completar
 * el reto con id `season:<lunes>:<tema>` (ver `lib/weekly.ts`) en la misma tabla de logros, que se sincroniza.
 */
export const SEASON_FAMILY = 'season'
export function seasonAchievement(id: string): Achievement | null {
  const s = parseSeasonId(id)
  if (!s) return null
  const date = new Date(`${s.week}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  // `stat`/`goal` no se usan (no está en ACHIEVEMENTS); se rellenan para cumplir el tipo.
  return { id, icon: '🏅', name: themeName(s.theme), description: t('Reto semanal del {date}', { date }), stat: 'totalXp', goal: 0 }
}
