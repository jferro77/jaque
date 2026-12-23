import type { IconName } from '../Icon'
import type { RichIconName } from '../RichIcon'

/**
 * Glifo de trazo → icono rico equivalente (rediseño dic. 2026). Las losas de glifo (`GlyphTile`, `PillarTile`,
 * medallas, anillos de nivel) usan el rico si existe; los controles pequeños (flechas, cerrar, descargar…) siguen
 * con `Icon`.
 */
const RICH: Partial<Record<IconName, RichIconName>> = {
  home: 'home',
  lessons: 'book',
  book: 'book',
  puzzles: 'puzzle',
  openings: 'book',
  games: 'chart',
  progress: 'chart',
  analysis: 'magnifier',
  search: 'magnifier',
  account: 'user',
  friends: 'friends',
  flame: 'flame',
  snow: 'snow',
  clock: 'clock',
  target: 'target',
  calendar: 'calendar',
  diamond: 'diamond',
  check: 'check',
  star: 'star',
  trophy: 'trophy',
  lock: 'lock',
  knight: 'knight',
  crown: 'crown',
  rook: 'rook',
  bolt: 'bolt',
  bulb: 'bulb',
  eye: 'eye',
  heart: 'heart',
  swords: 'swords',
  branches: 'brain',
  refresh: 'repeat',
}

export const richFor = (icon: IconName): RichIconName | undefined => RICH[icon]
