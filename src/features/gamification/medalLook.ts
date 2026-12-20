import type { Achievement } from '../../lib/achievements'
import type { IconName } from '../../ui/Icon'
import { parseSeasonId, pillarOfTheme } from '../../lib/weekly'
import { PILLAR_LOOK } from '../lessons/look'

/** El congelador va con la racha: solo tendría una medalla suelta. */
export const familyOf = (a: Achievement) => (a.id.startsWith('freeze') ? 'streak' : a.id.startsWith('season:') ? 'season' : a.id.replace(/-\d+$/, ''))
/** Las medallas de temporada (NEW-013) son de oro. */
export const tierOf = (a: Achievement) => (a.id.startsWith('season:') ? 2 : Number(a.id.match(/-(\d+)$/)?.[1] ?? 1) - 1)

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
}

export function medalIcon(a: Achievement): IconName {
  if (a.id.startsWith('freeze')) return 'snow'
  const season = parseSeasonId(a.id)
  if (season) return themeLook(season.theme).icon
  return FAMILY_LOOK[familyOf(a)]?.icon ?? 'trophy'
}

/** Bronce, plata, oro, platino y diamante según el escalón del logro. */
export const MEDAL_METAL = [
  'from-[#e7a36a] to-[#9c5a2b]',
  'from-[#eef1f6] to-[#9aa3b5]',
  'from-[#ffe17a] to-[#d99a12]',
  'from-[#b9f3ff] to-[#4fa8c9]',
  'from-[#e6c8ff] to-[#8a4fe0]',
]
