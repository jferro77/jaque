import { locale, t, tk } from '../i18n/index.ts'
import { themeName } from './puzzles.ts'
import { parseSeasonId } from './weekly.ts'
import type { GameFeats } from './gameFeats.ts'
import type { StudyFeats } from './studyFeats.ts'

/** Logros: se desbloquean a partir de estadísticas derivadas del progreso (lógica pura). */

export interface GamiStats extends GameFeats, StudyFeats {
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

/** Dificultad, pensada para alguien de unos 1500 que juega a menudo: de días, a meses, a un año o una hazaña rara. */
export type Difficulty = 'easy' | 'medium' | 'hard' | 'epic'
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard', 'epic']

export type AchievementArea = 'games' | 'puzzles' | 'openings' | 'endgames' | 'lessons' | 'review' | 'tournaments' | 'habit'
export const ACHIEVEMENT_AREAS: readonly AchievementArea[] = ['games', 'puzzles', 'openings', 'endgames', 'lessons', 'review', 'tournaments', 'habit']

export interface Achievement {
  id: string
  icon: string
  name: string
  description: string
  /** Estadística y umbral: progreso = stats[stat] / goal. */
  stat: keyof GamiStats
  goal: number
  difficulty: Difficulty
  area: AchievementArea
  /** Hazaña de una sola vez: se consigue o no, sin porcentaje. */
  feat?: true
}

const tiers = (
  base: string,
  icon: string,
  stat: keyof GamiStats,
  area: AchievementArea,
  list: [number, string, string, Difficulty][],
  feat?: true,
  /** Primer número del id (al añadir escalones a una familia que ya existía). */
  from = 1,
): Achievement[] =>
  list.map(([goal, name, description, difficulty], i) => ({ id: `${base}-${from + i}`, icon, name: t(name), description: t(description), stat, goal, difficulty, area, ...(feat ? { feat } : {}) }))

export const ACHIEVEMENTS: Achievement[] = [
  ...tiers('streak', '🔥', 'longestStreak', 'habit', [
    [3, tk('Calentando'), tk('Racha de 3 días.'), 'easy'],
    [7, tk('Una semana'), tk('Racha de 7 días.'), 'easy'],
    [30, tk('Un mes sin fallar'), tk('Racha de 30 días.'), 'medium'],
    [100, tk('Centenario'), tk('Racha de 100 días.'), 'hard'],
    [365, tk('Un año de ajedrez'), tk('Racha de 365 días.'), 'epic'],
  ]),
  ...tiers('xp', '⭐', 'totalXp', 'habit', [
    [100, tk('Primeros pasos'), tk('Gana 100 XP.'), 'easy'],
    [1000, tk('Constante'), tk('Gana 1000 XP.'), 'easy'],
    [5000, tk('Dedicado'), tk('Gana 5000 XP.'), 'medium'],
    [20000, tk('Incansable'), tk('Gana 20 000 XP.'), 'hard'],
  ]),
  ...tiers('puzzles', '🧩', 'puzzlesSolved', 'puzzles', [
    [1, tk('Primer puzzle'), tk('Resuelve tu primer puzzle.'), 'easy'],
    [50, tk('Ojo táctico'), tk('Resuelve 50 puzzles.'), 'easy'],
    [250, tk('Cazador de combinaciones'), tk('Resuelve 250 puzzles.'), 'medium'],
    [1000, tk('Máquina táctica'), tk('Resuelve 1000 puzzles.'), 'hard'],
  ]),
  ...tiers('lessons', '📘', 'lessonsCompleted', 'lessons', [
    [1, tk('Primera lección'), tk('Completa una lección.'), 'easy'],
    [10, tk('Buen alumno'), tk('Completa 10 lecciones.'), 'easy'],
    [50, tk('Estudioso'), tk('Completa 50 lecciones.'), 'medium'],
    [150, tk('Erudito'), tk('Completa 150 lecciones.'), 'hard'],
  ]),
  ...tiers('daily', '📅', 'dailyPuzzles', 'puzzles', [
    [1, tk('Puzzle del día'), tk('Resuelve un puzzle del día.'), 'easy'],
    [7, tk('Cita diaria'), tk('Resuelve 7 puzzles del día.'), 'easy'],
    [30, tk('Coleccionista'), tk('Resuelve 30 puzzles del día.'), 'medium'],
  ]),
  ...tiers('goal', '🎯', 'goalDays', 'habit', [
    [1, tk('Objetivo cumplido'), tk('Cumple tu objetivo diario.'), 'easy'],
    [10, tk('Disciplina'), tk('Cumple el objetivo 10 días.'), 'easy'],
    [50, tk('Hábito de hierro'), tk('Cumple el objetivo 50 días.'), 'medium'],
  ]),
  ...tiers('openings', '♟', 'openingLines', 'openings', [
    [10, tk('Teórico'), tk('Repasa 10 líneas de tu repertorio.'), 'easy'],
    [100, tk('Memoria de elefante'), tk('Repasa 100 líneas de tu repertorio.'), 'medium'],
  ]),
  ...tiers('mistakes', '🔁', 'mistakesFixed', 'review', [
    [5, tk('Aprender del error'), tk('Corrige 5 errores de tus partidas.'), 'easy'],
    [50, tk('Sin tropezar dos veces'), tk('Corrige 50 errores de tus partidas.'), 'medium'],
  ]),
  ...tiers('rush', '⏱', 'bestRush', 'puzzles', [
    [10, tk('Contrarreloj'), tk('Haz 10 en una contrarreloj.'), 'easy'],
    [20, tk('Rayo'), tk('Haz 20 en una contrarreloj.'), 'medium'],
    [30, tk('Relámpago'), tk('Haz 30 en una contrarreloj.'), 'hard'],
  ]),
  ...tiers('survival', '🛡', 'bestSurvival', 'puzzles', [
    [15, tk('Superviviente'), tk('Haz 15 en supervivencia.'), 'medium'],
    [30, tk('Inquebrantable'), tk('Haz 30 en supervivencia.'), 'hard'],
  ]),
  ...tiers('nofail', '💎', 'bestStreakRun', 'puzzles', [
    [10, tk('Pulso firme'), tk('Encadena 10 puzzles sin fallos.'), 'medium'],
    [25, tk('Precisión'), tk('Encadena 25 puzzles sin fallos.'), 'hard'],
  ]),
  ...tiers('rating', '📈', 'puzzleRating', 'puzzles', [
    [1200, tk('Club'), tk('Rating de puzzles 1200.'), 'easy'],
    [1600, tk('Fuerte'), tk('Rating de puzzles 1600.'), 'medium'],
    [2000, tk('Experto'), tk('Rating de puzzles 2000.'), 'hard'],
  ]),
  ...tiers('games', '📊', 'gamesAnalyzed', 'games', [
    [1, tk('Primera revisión'), tk('Analiza tu primera partida.'), 'easy'],
    [25, tk('Autocrítico'), tk('Analiza 25 partidas tuyas.'), 'easy'],
    [100, tk('Archivo personal'), tk('Analiza 100 partidas tuyas.'), 'medium'],
  ]),
  ...tiers('accuracy', '🎯', 'bestGameAccuracy', 'games', [
    [85, tk('Juego limpio'), tk('Una partida con un 85 % de precisión.'), 'easy'],
    [92, tk('Quirúrgico'), tk('Una partida con un 92 % de precisión.'), 'medium'],
    [97, tk('Como un motor'), tk('Una partida con un 97 % de precisión.'), 'hard'],
  ], true),
  ...tiers('brilliant', '‼️', 'brilliantsTotal', 'games', [
    [1, tk('Brillante'), tk('Haz tu primera jugada brillante en una partida.'), 'easy'],
    [10, tk('Artista'), tk('Suma 10 jugadas brillantes en tus partidas.'), 'medium'],
  ]),
  ...tiers('upset', '🏆', 'bestUpset', 'games', [
    [100, tk('David contra Goliat'), tk('Gana a alguien con 100 puntos más que tú.'), 'easy'],
    [300, tk('Matagigantes'), tk('Gana a alguien con 300 puntos más que tú.'), 'medium'],
  ], true),
  { id: 'freeze-1', icon: '🧊', name: t('Salvado por el hielo'), description: t('Un congelador salvó tu racha.'), stat: 'freezesUsed', goal: 1, difficulty: 'easy', area: 'habit' },
  // Logros nuevos (2026-12-25): de media a muy alta. Partidas
  ...tiers('sac', '🏅', 'sacrificeWins', 'games', [
    [10, tk('Todo por el rey'), tk('Gana 10 partidas con un sacrificio brillante.'), 'medium'],
    [50, tk('Romántico'), tk('Gana 50 partidas con un sacrificio brillante.'), 'hard'],
  ]),
  ...tiers('duo', '🏅', 'brilliantsInWin', 'games', [
    [2, tk('Doblete brillante'), tk('Gana una partida con 2 jugadas brillantes.'), 'hard'],
  ], true),
  ...tiers('clean', '🏅', 'cleanWins', 'games', [
    [10, tk('Mano firme'), tk('Gana 10 partidas sin errores (20 jugadas o más).'), 'medium'],
    [30, tk('Muro de piedra'), tk('Gana 30 partidas sin errores (20 jugadas o más).'), 'hard'],
  ]),
  ...tiers('perfect', '🏅', 'perfectWins', 'games', [
    [1, tk('Partida perfecta'), tk('Gana con 30 jugadas tuyas o más y ni una imprecisión.'), 'epic'],
  ], true),
  ...tiers('comeback', '🏅', 'comebackWins', 'games', [
    [10, tk('Nunca me rindo'), tk('Gana 10 partidas que tenías casi perdidas.'), 'medium'],
    [40, tk('Ave fénix'), tk('Gana 40 partidas que tenías casi perdidas.'), 'hard'],
  ]),
  ...tiers('giants', '🏅', 'giantsBeaten', 'games', [
    [10, tk('Cazagigantes'), tk('Gana 10 veces a rivales con 100 puntos más que tú.'), 'medium'],
    [50, tk('Terror de gigantes'), tk('Gana 50 veces a rivales con 100 puntos más que tú.'), 'epic'],
  ]),
  ...tiers('wins', '🏅', 'bestWinStreak', 'games', [
    [6, tk('En racha'), tk('Gana 6 partidas seguidas.'), 'medium'],
    [10, tk('Imparable'), tk('Gana 10 partidas seguidas.'), 'epic'],
  ]),
  ...tiers('mates', '🏅', 'matePieces', 'games', [
    [5, tk('Los cinco verdugos'), tk('Da mate con cada pieza: peón, caballo, alfil, torre y dama.'), 'hard'],
  ]),
  ...tiers('smother', '🏅', 'smotheredMates', 'games', [
    [1, tk('Mate de la coz'), tk('Da mate con el caballo a un rey encerrado por sus piezas.'), 'epic'],
  ], true),
  ...tiers('long', '🏅', 'longestWin', 'games', [
    [70, tk('Maratón'), tk('Gana una partida de 70 jugadas o más.'), 'medium'],
  ], true),
  ...tiers('coach', '🏅', 'bestCoachLevel', 'games', [
    [3, tk('Alumno aventajado'), tk('Da mate al entrenador de nivel 3, sin ayudas.'), 'medium'],
    [4, tk('De igual a igual'), tk('Da mate al entrenador de nivel 4, sin ayudas.'), 'hard'],
    [5, tk('Superar al maestro'), tk('Da mate al entrenador de nivel 5, sin ayudas.'), 'epic'],
  ], true),
  // Aperturas
  ...tiers('theory', '🏅', 'theoryWins', 'openings', [
    [5, tk('Bien preparado'), tk('Gana 5 partidas con 6 jugadas tuyas de teoría.'), 'hard'],
  ]),
  ...tiers('lines', '🏅', 'solidLines', 'openings', [
    [5, tk('De memoria'), tk('Aprende 5 líneas para recordarlas más de un mes.'), 'medium'],
    [20, tk('Repertorio blindado'), tk('Aprende 20 líneas para recordarlas más de un mes.'), 'hard'],
  ]),
  // Finales
  ...tiers('endwin', '🏅', 'endgameWins', 'endgames', [
    [5, tk('Buen final'), tk('Gana 5 finales que empezaron igualados.'), 'medium'],
    [25, tk('Técnica de hierro'), tk('Gana 25 finales que empezaron igualados.'), 'hard'],
  ]),
  ...tiers('endclean', '🏅', 'cleanEndgameWins', 'endgames', [
    [3, tk('Manos de Capablanca'), tk('Gana 3 finales igualados sin un solo error.'), 'epic'],
  ]),
  ...tiers('finals', '🏅', 'finalsWon', 'endgames', [
    [10, tk('Rematador'), tk('Supera a la primera 10 finales contra el entrenador.'), 'medium'],
    [25, tk('Rey de los finales'), tk('Supera a la primera 25 finales contra el entrenador.'), 'epic'],
  ]),
  ...tiers('hardfinals', '🏅', 'hardFinalsWon', 'endgames', [
    [6, tk('Hueso duro'), tk('Supera a la primera 6 finales de nivel 3 contra el entrenador.'), 'hard'],
  ]),
  // Puzzles
  ...tiers('hard', '🏅', 'hardPuzzles', 'puzzles', [
    [25, tk('Caza mayor'), tk('Resuelve 25 puzzles de 1800 o más.'), 'hard'],
    [100, tk('Domador de fieras'), tk('Resuelve 100 puzzles de 1800 o más.'), 'epic'],
  ]),
  ...tiers('run', '🏅', 'bestPuzzleRun', 'puzzles', [
    [15, tk('Ojo de halcón'), tk('Acierta 15 puzzles seguidos de tu nivel.'), 'hard'],
  ]),
  ...tiers('tools', '🏅', 'tacticTools', 'puzzles', [
    [10, tk('Caja de herramientas'), tk('Resuelve 5 puzzles de 10 temas tácticos distintos.'), 'medium'],
    [16, tk('Navaja suiza'), tk('Resuelve 5 puzzles de los 16 temas tácticos.'), 'hard'],
  ]),
  ...tiers('daily', '🏅', 'dailyPuzzles', 'puzzles', [
    [100, tk('Cien amaneceres'), tk('Resuelve 100 puzzles del día.'), 'hard'],
  ], undefined, 4),
  ...tiers('rating', '🏅', 'puzzleRating', 'puzzles', [
    [2200, tk('Maestro táctico'), tk('Rating de puzzles 2200.'), 'epic'],
  ], undefined, 4),
  ...tiers('blind', '🏅', 'deepBlind', 'puzzles', [
    [5, tk('Con los ojos cerrados'), tk('Acierta 5 tácticas a ciegas de profundidad 3.'), 'hard'],
    [50, tk('Vidente'), tk('Acierta 50 tácticas a ciegas de profundidad 3.'), 'epic'],
  ]),
  // Lecciones
  ...tiers('stars', '🏅', 'perfectLessons', 'lessons', [
    [40, tk('Matrícula de honor'), tk('Consigue 3 estrellas en 40 lecciones.'), 'medium'],
    [120, tk('Cielo estrellado'), tk('Consigue 3 estrellas en 120 lecciones.'), 'hard'],
  ]),
  ...tiers('boss', '🏅', 'perfectBosses', 'lessons', [
    [5, tk('Cazajefes'), tk('Vence a 5 jefes con 3 estrellas.'), 'medium'],
    [20, tk('Azote de jefes'), tk('Vence a 20 jefes con 3 estrellas.'), 'hard'],
  ]),
  ...tiers('masters', '🏅', 'mastersPoints', 'lessons', [
    [900, tk('Pensar como un maestro'), tk('Suma 900 puntos entre tus récords de partidas de maestros.'), 'hard'],
  ]),
  // Repaso
  ...tiers('memory', '🏅', 'solidCards', 'review', [
    [50, tk('Memoria firme'), tk('Que 50 ejercicios se te queden para más de dos meses.'), 'medium'],
    [250, tk('Memoria de piedra'), tk('Que 250 ejercicios se te queden para más de dos meses.'), 'hard'],
    [1000, tk('Palacio de la memoria'), tk('Que 1000 ejercicios se te queden para más de dos meses.'), 'epic'],
  ]),
  ...tiers('fixed', '🏅', 'solidMistakes', 'review', [
    [40, tk('Lección aprendida'), tk('Repasa 40 errores tuyos hasta recordarlos más de un mes.'), 'hard'],
  ]),
  // Torneos
  ...tiers('prep', '🏅', 'prepDays', 'tournaments', [
    [10, tk('Campo base'), tk('Completa 10 días de preparación de torneos.'), 'medium'],
  ]),
  ...tiers('cup', '🏅', 'cupsPrepared', 'tournaments', [
    [1, tk('Listo para competir'), tk('Llega a un torneo con el 70 % de la preparación hecha (7 días o más).'), 'hard'],
    [4, tk('Veterano'), tk('Llega así de preparado a 4 torneos.'), 'epic'],
  ]),
  // Constancia
  ...tiers('weekly', '🏅', 'weeklies', 'habit', [
    [4, tk('Retador'), tk('Completa 4 retos semanales.'), 'medium'],
    [12, tk('Temporada redonda'), tk('Completa 12 retos semanales.'), 'hard'],
    [40, tk('Leyenda semanal'), tk('Completa 40 retos semanales.'), 'epic'],
  ]),
  ...tiers('days', '🏅', 'activeDays', 'habit', [
    [100, tk('Cien días de tablero'), tk('Practica 100 días, aunque no sean seguidos.'), 'hard'],
    [365, tk('Un año entre piezas'), tk('Practica 365 días, aunque no sean seguidos.'), 'epic'],
  ]),
  ...tiers('mix', '🏅', 'variedDays', 'habit', [
    [10, tk('Ajedrecista completo'), tk('Practica 5 cosas distintas en un mismo día, 10 días.'), 'hard'],
  ]),
]

/** El más difícil de una lista (para enseñar uno en nombre de todos). */
export const hardest = (list: Achievement[]): Achievement =>
  list.reduce((a, b) => (DIFFICULTIES.indexOf(b.difficulty) > DIFFICULTIES.indexOf(a.difficulty) ? b : a))

export function unlocked(stats: GamiStats): Set<string> {
  return new Set(ACHIEVEMENTS.filter((a) => stats[a.stat] >= a.goal).map((a) => a.id))
}

/** Logros que se cumplen ahora y aún no estaban guardados. */
export function newlyUnlocked(stats: GamiStats, saved: Iterable<string>): Achievement[] {
  const have = new Set(saved)
  return ACHIEVEMENTS.filter((a) => !have.has(a.id) && stats[a.stat] >= a.goal)
}

/** Progreso 0–1. Una hazaña sin conseguir es 0: no hay «medio mate». */
export function progress(a: Achievement, stats: GamiStats): number {
  if (a.feat && stats[a.stat] < a.goal) return 0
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
  return { id, icon: '🏅', name: themeName(s.theme), description: t('Reto semanal del {date}', { date }), stat: 'totalXp', goal: 0, difficulty: 'hard', area: 'habit' }
}
