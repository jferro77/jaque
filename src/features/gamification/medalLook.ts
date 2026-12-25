import type { Achievement, AchievementArea, Difficulty } from '../../lib/achievements'
import { tk } from '../../i18n'
import type { IconName } from '../../ui/Icon'
import { parseSeasonId, pillarOfTheme } from '../../lib/weekly'
import { PILLAR_LOOK } from '../lessons/look'

/** El congelador va con la racha: solo tendría una medalla suelta. */
export const familyOf = (a: Achievement) => (a.id.startsWith('freeze') ? 'streak' : a.id.startsWith('season:') ? 'season' : a.id.replace(/-\d+$/, ''))

/** Dificultad: nombre (pasar por `t()`), barras encendidas (de 4) y metal de la medalla. */
export const DIFFICULTY_LOOK: Record<Difficulty, { name: string; bars: number; metal: number }> = {
  easy: { name: tk('Fácil'), bars: 1, metal: 0 },
  medium: { name: tk('Media'), bars: 2, metal: 1 },
  hard: { name: tk('Difícil'), bars: 3, metal: 2 },
  epic: { name: tk('Épica'), bars: 4, metal: 4 },
}

export const AREA_LOOK: Record<AchievementArea, { name: string; icon: IconName; color: string }> = {
  games: { name: tk('Partidas'), icon: 'swords', color: 'var(--color-calc)' },
  puzzles: { name: tk('Puzzles'), icon: 'puzzles', color: 'var(--color-tactics)' },
  openings: { name: tk('Aperturas'), icon: 'branches', color: 'var(--color-openings)' },
  endgames: { name: tk('Finales'), icon: 'rook', color: 'var(--color-endgames)' },
  lessons: { name: tk('Lecciones'), icon: 'lessons', color: 'var(--color-strategy)' },
  review: { name: tk('Repaso'), icon: 'refresh', color: 'var(--color-middlegame)' },
  tournaments: { name: tk('Torneos'), icon: 'trophy', color: 'var(--color-gold)' },
  habit: { name: tk('Constancia'), icon: 'flame', color: 'var(--color-flame)' },
}

/** NEW-013: glifo de cada tema de los retos semanales (los demás, el de su pilar). */
const THEME_GLYPH: Record<string, IconName> = {
  fork: 'swords',
  pin: 'link',
  hangingPiece: 'target',
  skewer: 'arrow',
  discoveredAttack: 'eye',
  mateIn2: 'crown',
  backRankMate: 'rook',
  sacrifice: 'diamond',
  deflection: 'branches',
  pawnEndgame: 'knight',
  rookEndgame: 'rook',
  promotion: 'star',
  kingsideAttack: 'flame',
  attackingF2F7: 'bolt',
  exposedKing: 'crown',
  defensiveMove: 'heart',
  trappedPiece: 'lock',
  quietMove: 'bulb',
}
/** Glifo y color de un tema de la semana. */
export function themeLook(theme: string): { icon: IconName; color: string } {
  const p = PILLAR_LOOK[pillarOfTheme(theme)]
  return { icon: THEME_GLYPH[theme] ?? p.icon, color: p.color }
}

/** Glifo y color «Nocturno» de cada familia de logros (en vez del emoji de los datos). */
export const FAMILY_LOOK: Record<string, { icon: IconName; color: string }> = {
  streak: { icon: 'flame', color: 'var(--color-flame)' },
  xp: { icon: 'star', color: 'var(--color-brand)' },
  puzzles: { icon: 'puzzles', color: 'var(--color-tactics)' },
  lessons: { icon: 'lessons', color: 'var(--color-endgames)' },
  daily: { icon: 'calendar', color: 'var(--color-strategy)' },
  goal: { icon: 'target', color: 'var(--color-middlegame)' },
  openings: { icon: 'branches', color: 'var(--color-openings)' },
  mistakes: { icon: 'refresh', color: 'var(--color-calc)' },
  rush: { icon: 'clock', color: 'var(--color-tactics)' },
  survival: { icon: 'heart', color: 'var(--color-coral)' },
  nofail: { icon: 'check', color: 'var(--color-ok)' },
  rating: { icon: 'progress', color: 'var(--color-analysis)' },
  games: { icon: 'games', color: 'var(--color-analysis)' },
  accuracy: { icon: 'eye', color: 'var(--color-endgames)' },
  brilliant: { icon: 'diamond', color: 'var(--color-calc)' },
  upset: { icon: 'crown', color: 'var(--color-strategy)' },
  season: { icon: 'calendar', color: 'var(--color-flame)' },
  sac: { icon: 'diamond', color: 'var(--color-calc)' },
  duo: { icon: 'diamond', color: 'var(--color-calc)' },
  clean: { icon: 'check', color: 'var(--color-ok)' },
  perfect: { icon: 'star', color: 'var(--color-gold)' },
  comeback: { icon: 'heart', color: 'var(--color-coral)' },
  giants: { icon: 'crown', color: 'var(--color-strategy)' },
  wins: { icon: 'flame', color: 'var(--color-flame)' },
  mates: { icon: 'target', color: 'var(--color-tactics)' },
  smother: { icon: 'knight', color: 'var(--color-tactics)' },
  long: { icon: 'clock', color: 'var(--color-analysis)' },
  coach: { icon: 'swords', color: 'var(--color-calc)' },
  theory: { icon: 'book', color: 'var(--color-openings)' },
  lines: { icon: 'branches', color: 'var(--color-openings)' },
  endwin: { icon: 'rook', color: 'var(--color-endgames)' },
  endclean: { icon: 'crown', color: 'var(--color-endgames)' },
  finals: { icon: 'swords', color: 'var(--color-endgames)' },
  hardfinals: { icon: 'diamond', color: 'var(--color-endgames)' },
  hard: { icon: 'bolt', color: 'var(--color-tactics)' },
  run: { icon: 'target', color: 'var(--color-tactics)' },
  tools: { icon: 'puzzles', color: 'var(--color-tactics)' },
  blind: { icon: 'eye', color: 'var(--color-calc)' },
  stars: { icon: 'star', color: 'var(--color-gold)' },
  boss: { icon: 'swords', color: 'var(--color-strategy)' },
  masters: { icon: 'crown', color: 'var(--color-strategy)' },
  memory: { icon: 'branches', color: 'var(--color-middlegame)' },
  fixed: { icon: 'refresh', color: 'var(--color-calc)' },
  prep: { icon: 'calendar', color: 'var(--color-gold)' },
  cup: { icon: 'trophy', color: 'var(--color-gold)' },
  weekly: { icon: 'trophy', color: 'var(--color-flame)' },
  days: { icon: 'calendar', color: 'var(--color-flame)' },
  mix: { icon: 'star', color: 'var(--color-flame)' },
}

export function medalIcon(a: Achievement): IconName {
  if (a.id.startsWith('freeze')) return 'snow'
  const season = parseSeasonId(a.id)
  if (season) return themeLook(season.theme).icon
  return FAMILY_LOOK[familyOf(a)]?.icon ?? 'trophy'
}

/** Bronce, plata, oro, platino y diamante. En los logros, el metal dice la dificultad (`DIFFICULTY_LOOK`). */
export const MEDAL_METAL = [
  'from-[#e7a36a] to-[#9c5a2b]',
  'from-[#eef1f6] to-[#9aa3b5]',
  'from-[#ffe17a] to-[#d99a12]',
  'from-[#b9f3ff] to-[#4fa8c9]',
  'from-[#e6c8ff] to-[#8a4fe0]',
]
