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
): Achievement[] => list.map(([goal, name, description], i) => ({ id: `${base}-${i + 1}`, icon, name, description, stat, goal }))

export const ACHIEVEMENTS: Achievement[] = [
  ...tiers('streak', '🔥', 'longestStreak', [
    [3, 'Calentando', 'Racha de 3 días.'],
    [7, 'Una semana', 'Racha de 7 días.'],
    [30, 'Un mes sin fallar', 'Racha de 30 días.'],
    [100, 'Centenario', 'Racha de 100 días.'],
    [365, 'Un año de ajedrez', 'Racha de 365 días.'],
  ]),
  ...tiers('xp', '⭐', 'totalXp', [
    [100, 'Primeros pasos', 'Gana 100 XP.'],
    [1000, 'Constante', 'Gana 1000 XP.'],
    [5000, 'Dedicado', 'Gana 5000 XP.'],
    [20000, 'Incansable', 'Gana 20 000 XP.'],
  ]),
  ...tiers('puzzles', '🧩', 'puzzlesSolved', [
    [1, 'Primer puzzle', 'Resuelve tu primer puzzle.'],
    [50, 'Ojo táctico', 'Resuelve 50 puzzles.'],
    [250, 'Cazador de combinaciones', 'Resuelve 250 puzzles.'],
    [1000, 'Máquina táctica', 'Resuelve 1000 puzzles.'],
  ]),
  ...tiers('lessons', '📘', 'lessonsCompleted', [
    [1, 'Primera lección', 'Completa una lección.'],
    [10, 'Buen alumno', 'Completa 10 lecciones.'],
    [50, 'Estudioso', 'Completa 50 lecciones.'],
    [150, 'Erudito', 'Completa 150 lecciones.'],
  ]),
  ...tiers('daily', '📅', 'dailyPuzzles', [
    [1, 'Puzzle del día', 'Resuelve un puzzle del día.'],
    [7, 'Cita diaria', 'Resuelve 7 puzzles del día.'],
    [30, 'Coleccionista', 'Resuelve 30 puzzles del día.'],
  ]),
  ...tiers('goal', '🎯', 'goalDays', [
    [1, 'Objetivo cumplido', 'Cumple tu objetivo diario.'],
    [10, 'Disciplina', 'Cumple el objetivo 10 días.'],
    [50, 'Hábito de hierro', 'Cumple el objetivo 50 días.'],
  ]),
  ...tiers('openings', '♟', 'openingLines', [
    [10, 'Teórico', 'Repasa 10 líneas de tu repertorio.'],
    [100, 'Memoria de elefante', 'Repasa 100 líneas de tu repertorio.'],
  ]),
  ...tiers('mistakes', '🔁', 'mistakesFixed', [
    [5, 'Aprender del error', 'Corrige 5 errores de tus partidas.'],
    [50, 'Sin tropezar dos veces', 'Corrige 50 errores de tus partidas.'],
  ]),
  ...tiers('rush', '⏱', 'bestRush', [
    [10, 'Contrarreloj', 'Haz 10 en una contrarreloj.'],
    [20, 'Rayo', 'Haz 20 en una contrarreloj.'],
    [30, 'Relámpago', 'Haz 30 en una contrarreloj.'],
  ]),
  ...tiers('survival', '🛡', 'bestSurvival', [
    [15, 'Superviviente', 'Haz 15 en supervivencia.'],
    [30, 'Inquebrantable', 'Haz 30 en supervivencia.'],
  ]),
  ...tiers('nofail', '💎', 'bestStreakRun', [
    [10, 'Pulso firme', 'Encadena 10 puzzles sin fallos.'],
    [25, 'Precisión', 'Encadena 25 puzzles sin fallos.'],
  ]),
  ...tiers('rating', '📈', 'puzzleRating', [
    [1200, 'Club', 'Rating de puzzles 1200.'],
    [1600, 'Fuerte', 'Rating de puzzles 1600.'],
    [2000, 'Experto', 'Rating de puzzles 2000.'],
  ]),
  ...tiers('games', '📊', 'gamesAnalyzed', [
    [1, 'Primera revisión', 'Analiza tu primera partida.'],
    [25, 'Autocrítico', 'Analiza 25 partidas tuyas.'],
    [100, 'Archivo personal', 'Analiza 100 partidas tuyas.'],
  ]),
  ...tiers('accuracy', '🎯', 'bestGameAccuracy', [
    [85, 'Juego limpio', 'Una partida con un 85 % de precisión.'],
    [92, 'Quirúrgico', 'Una partida con un 92 % de precisión.'],
    [97, 'Como un motor', 'Una partida con un 97 % de precisión.'],
  ]),
  ...tiers('brilliant', '‼️', 'brilliantsTotal', [
    [1, 'Brillante', 'Haz tu primera jugada brillante en una partida.'],
    [10, 'Artista', 'Suma 10 jugadas brillantes en tus partidas.'],
  ]),
  ...tiers('upset', '🏆', 'bestUpset', [
    [100, 'David contra Goliat', 'Gana a alguien con 100 puntos más que tú.'],
    [300, 'Matagigantes', 'Gana a alguien con 300 puntos más que tú.'],
  ]),
  { id: 'freeze-1', icon: '🧊', name: 'Salvado por el hielo', description: 'Un congelador salvó tu racha.', stat: 'freezesUsed', goal: 1 },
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
